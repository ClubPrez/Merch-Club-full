"""Import Rivers' public storefront category memberships and shipping flags."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
import tempfile
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".catalog-media/rivers-categories"
CACHE.mkdir(parents=True, exist_ok=True)
ACTIVE = {p["sku"]: p["id"] for p in json.loads((ROOT / "src/catalog/products.json").read_text())
          if "Apparel & Accessories" not in p["departments"]}


def load(route):
    path = CACHE / (re.sub(r"[^a-zA-Z0-9]+", "-", route) + ".json")
    if path.exists():
        return json.loads(path.read_text())
    url = "https://www.riverspromo.com" + quote(route, safe="/_&?=()%,")
    with urlopen(Request(url, headers={"User-Agent": "MerchClubCatalog/1.0"}), timeout=25) as response:
        html = response.read(2_000_000).decode()
    match = re.search(r'id="__NUXT_DATA__">([\s\S]*?)</script>', html)
    if not match:
        raise ValueError("Missing category data for " + route)
    data = json.loads(match[1])
    path.write_text(json.dumps(data))
    return data


def readers(data):
    def value(i):
        return data[i] if type(i) is int and 0 <= i < len(data) else None
    def get(obj, key):
        return value(obj.get(key)) if isinstance(obj, dict) else None
    return value, get


def main():
    data = load("/category/Tote_Bags")
    value, get = readers(data)
    groups = []
    for row in data:
        if not isinstance(row, dict) or not str(get(row, "link") or "").startswith("/category/"):
            continue
        children = get(row, "children")
        if not children or get(row, "nameEn") == "Apparel & Accessories":
            continue
        group = {"name": get(row, "nameEn"), "children": []}
        for index in children:
            child = value(index)
            group["children"].append({
                "name": get(child, "nameEn"), "sourcePath": get(child, "link"), "productIds": [],
            })
        if group not in groups:
            groups.append(group)
    if len(groups) != 8:
        raise ValueError("Unexpected storefront department count")

    def category(child):
        members = set()
        shipping = {}
        page = 1
        while True:
            route = child["sourcePath"] + (f"?page={page}" if page > 1 else "")
            rows = load(route)
            val, g = readers(rows)
            listing = next((r for r in rows if isinstance(r, dict) and
                            {"records", "total", "pages", "current"} <= r.keys()), None)
            if listing is None or g(listing, "current") != page:
                raise ValueError("Invalid category page for " + route)
            for index in g(listing, "records") or []:
                product = val(index)
                sku = str(g(product, "code"))
                if sku in ACTIVE:
                    members.add(ACTIVE[sku])
                    shipping[ACTIVE[sku]] = g(product, "calcFreight") == 1
            if page >= (g(listing, "pages") or 1):
                break
            page += 1
        return child, sorted(members), shipping

    leaves = [child for group in groups for child in group["children"]]
    shipping = {}
    with ThreadPoolExecutor(max_workers=4) as workers:
        for child, members, flags in workers.map(category, leaves):
            child["productIds"] = members
            shipping.update(flags)
            print(child["name"], len(members), flush=True)
    grouped = {p for group in groups for c in group["children"] for p in c["productIds"]}
    missing = set(ACTIVE.values()) - grouped
    if missing:
        raise ValueError("Products missing a subcategory: " + ", ".join(sorted(missing)))
    output = {"groups": groups, "freeShipping": sorted(p for p, free in shipping.items() if free)}
    target = ROOT / "src/catalog/supplier-categories.json"
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=target.parent, delete=False) as file:
        json.dump(output, file, ensure_ascii=False, indent=2)
        file.write("\n")
    Path(file.name).replace(target)
    print(f"Imported {len(leaves)} subcategories and {len(grouped)} product memberships.", flush=True)


if __name__ == "__main__":
    main()
