"""Stage product facts and asset links from Rivers Promo's public product pages."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from html import unescape
import json
from pathlib import Path
import re
import sys
import tempfile
from threading import Event
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen


SITE = Path(__file__).resolve().parents[1]
ORIGIN = "https://www.riverspromo.com"
ASSET_HOST = "weiwo-erp.oss-accelerate.aliyuncs.com"
NUXT = re.compile(r'<script[^>]* id="__NUXT_DATA__"[^>]*>(.*?)</script>', re.S)
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
TEMPLATE_EXTENSIONS = {".pdf", ".ai", ".eps", ".psd", ".svg"}
STOP = Event()


def clean(value):
    return " ".join(unescape(re.sub(r"<[^>]*>", " ", value or "")).split()) if isinstance(value, str) else ""


def asset(value, extensions):
    parts = urlsplit(clean(value))
    if (parts.scheme != "https" or parts.netloc != ASSET_HOST or
            not parts.path.startswith("/erp/") or Path(parts.path).suffix.lower() not in extensions):
        return ""
    return urlunsplit((parts.scheme, parts.netloc, parts.path, "", ""))


def source_summary(value):
    words = clean(value).split()
    for end in range(min(len(words), 23), 5, -1):
        if words[end - 1].endswith((".", "!", "?")):
            return " ".join(words[:end])
    return " ".join(words[:23]) + ("…" if len(words) > 23 else "")


def dimensions(parts, unit):
    if unit not in {"IN", "CM", "MM"} or not all(type(value) in (int, float) and value > 0 for value in parts):
        return ""
    return " × ".join(f"{value:g}" for value in parts) + " " + unit.lower()


def parse_product(html, sku):
    payload = NUXT.search(html)
    if not payload:
        raise ValueError("No public product data in response")
    data = json.loads(payload[1])

    def value(index):
        return data[index] if type(index) is int and 0 <= index < len(data) else None

    def get(record, key):
        return value(record.get(key)) if isinstance(record, dict) else None

    def records(record, key):
        return [entry for index in get(record, key) or [] if isinstance(entry := value(index), dict)]

    row = next((entry for entry in data if isinstance(entry, dict) and "productSpecs" in entry
                and str(get(entry, "code")) == sku), None)
    if row is None:
        raise ValueError("Page did not contain the requested SKU")

    specs = records(row, "productSpecs")
    photos = {}

    def add_photo(url, label, color=""):
        src = asset(url, IMAGE_EXTENSIONS)
        if src:
            photos.setdefault(src, {"src": src, "label": label, "color": color})

    add_photo(get(row, "imgMainUrl"), "Primary")
    for entry in records(row, "files"):
        add_photo(get(get(entry, "file"), "path"), "Product photo")
    colors = []
    sizes = []
    variant_fields = [field.strip().casefold() for field in clean(get(row, "specsType")).split(",")]
    for spec in specs:
        color = next((clean(get(spec, f"specsValue{index}")) for index, field
                      in enumerate(variant_fields, 1) if field == "color"), "")
        if color and color not in colors:
            colors.append(color)
        add_photo(get(spec, "imageUrl"), "Color", color)
        unit = get(spec, "sizeUnit")
        # Rivers uses the same field names across both unit systems; the variant's unit is authoritative.
        size = dimensions([get(spec, "product" + axis + "Cm") for axis in ("Length", "Width", "Height")], unit)
        if size and size not in sizes:
            sizes.append(size)

    locations = []
    for surface in records(row, "printingSurfaces"):
        label = clean(get(surface, "printingPositionNameEn"))
        if label:
            locations.append(label)
    imprint_sizes = []
    for spec in specs:
        size = dimensions([get(spec, "printLength"), get(spec, "printWidth")], get(spec, "printUnit"))
        if size and size not in imprint_sizes:
            imprint_sizes.append(size)

    methods = {}
    for method in records(row, "printingWays"):
        name = clean(get(method, "printingWayNameEn"))
        if name:
            options = clean(get(method, "pricingMethod"))
            methods.setdefault(name, [])
            for option in filter(None, (part.strip() for part in options.split(","))):
                if option not in methods[name]:
                    methods[name].append(option)

    templates = {}
    for entry in records(row, "knifeFiles"):
        file = get(entry, "file")
        url = asset(get(file, "path"), TEMPLATE_EXTENSIONS)
        if url:
            templates[url] = {
                "url": url, "name": clean(get(file, "name")) or "Artwork template",
            }

    return {
        "schemaVersion": 2,
        "description": source_summary(get(row, "descriptionEn")),
        "material": clean(get(row, "material")),
        "dimensions": sizes,
        "colors": colors,
        "imprintLocations": list(dict.fromkeys(locations)),
        "imprintSizes": imprint_sizes,
        "decoration": [{"name": name, "options": options} for name, options in methods.items()],
        "templates": list(templates.values()),
        "photos": list(photos.values()),
        "ocean": get(row, "transportType") == 2,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path, help="Rivers category and pricing snapshot JSONL.")
    parser.add_argument("skus", nargs="*", help="Optional SKUs to stage first.")
    parser.add_argument("--workers", type=int, default=4, choices=range(1, 7))
    parser.add_argument("--cache", type=Path, default=SITE / ".catalog-media/rivers-public")
    parser.add_argument("--export", action="store_true", help="Export staged records to standard output.")
    parser.add_argument("--refresh", action="store_true", help="Refresh SKUs already staged.")
    args = parser.parse_args()
    catalog = {}
    for line in args.snapshot.read_text(encoding="utf-8").splitlines():
        department, sku, title, url, *_ = json.loads(line)
        if department != "Apparel & Accessories":
            catalog.setdefault(sku, (title, url))
    unknown = set(args.skus) - catalog.keys()
    if unknown:
        parser.error("Unknown active SKU(s): " + ", ".join(sorted(unknown)))
    chosen = args.skus or sorted(catalog, key=lambda sku: not re.search(r"\bocean\b", catalog[sku][0], re.I))
    args.cache.mkdir(parents=True, exist_ok=True)

    def record_path(sku):
        return args.cache / (re.sub(r"[^a-z0-9]+", "-", sku.lower()) + ".json")

    if args.export:
        export = {}
        for sku in chosen:
            path = record_path(sku)
            if not path.exists():
                continue
            details = json.loads(path.read_text(encoding="utf-8"))
            if details.pop("schemaVersion", None) != 2:
                details["dimensions"] = []
            export[path.stem] = details
        print(json.dumps(export, ensure_ascii=False, separators=(",", ":"), sort_keys=True))
        return

    def stage(sku):
        path = record_path(sku)
        if path.exists() and not args.refresh:
            return sku, "cached"
        if STOP.is_set():
            return sku, "paused"
        route = catalog[sku][1]
        if not route.startswith("/product/"):
            return sku, "unexpected product link"
        url = ORIGIN + quote(route, safe="/()_-.,!~*'%")
        try:
            request = Request(url, headers={"User-Agent": "MerchClubCatalog/1.0"})
            with urlopen(request, timeout=15) as response:
                if urlsplit(response.url).hostname != "www.riverspromo.com":
                    return sku, "unexpected redirect"
                html = response.read(1_000_001)
            if len(html) > 1_000_000:
                return sku, "product page exceeded size limit"
            details = parse_product(html.decode("utf-8"), sku)
            with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as file:
                json.dump(details, file, ensure_ascii=False)
                file.write("\n")
            Path(file.name).replace(path)
            return sku, "staged"
        except HTTPError as error:
            if error.code in (403, 429):
                STOP.set()
            return sku, f"HTTP {error.code}"
        except ValueError as error:
            return sku, str(error)
        except (URLError, TimeoutError) as error:
            return sku, type(error).__name__

    with ThreadPoolExecutor(max_workers=args.workers) as executor:
        for index, (sku, status) in enumerate(executor.map(stage, chosen), 1):
            if args.skus or status not in {"staged", "cached", "paused"} or index % 25 == 0:
                print(f"{index}/{len(chosen)} {sku}: {status}", flush=True)
    total = sum(1 for _ in args.cache.glob("*.json"))
    print(f"{total} product detail records staged in {args.cache}", flush=True)
    if STOP.is_set():
        sys.exit("Supplier limited access. The completed records remain available.")


if __name__ == "__main__":
    main()
