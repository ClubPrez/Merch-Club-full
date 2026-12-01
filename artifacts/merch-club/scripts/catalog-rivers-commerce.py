"""Import public decoration price breaks for the Merch Club estimator."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import sys
import time
from urllib.parse import quote, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".catalog-media/rivers-commerce"
CACHE.mkdir(parents=True, exist_ok=True)
PRODUCTS = {p["sku"]: p["id"] for p in json.loads((ROOT / "src/catalog/products.json").read_text())
            if "Apparel & Accessories" not in p["departments"]}


def parse(html, sku):
    match = re.search(r'id="__NUXT_DATA__">([\s\S]*?)</script>', html)
    if not match:
        raise ValueError("Missing product data")
    rows = json.loads(match[1])
    def value(i):
        return rows[i] if type(i) is int and 0 <= i < len(rows) else None
    def get(obj, key):
        return value(obj.get(key)) if isinstance(obj, dict) else None
    def records(obj, key):
        return [entry for i in get(obj, key) or [] if isinstance(entry := value(i), dict)]
    product = next((r for r in rows if isinstance(r, dict) and "printingWays" in r
                    and str(get(r, "code")) == sku), None)
    if not product:
        raise ValueError("Requested product missing")
    configurations = []
    for method in records(product, "printingWays"):
        for option in records(method, "productPrintingWayPrices"):
            setup = get(option, "publishFee")
            if setup is None:
                continue
            tiers = []
            for tier in records(option, "productPrintingWayPriceSteps"):
                quantity, price = get(tier, "num"), get(tier, "price")
                if type(quantity) is int and quantity > 0 and price is not None and float(price) > 0:
                    tiers.append({"quantity": quantity, "price": float(price)})
            if not tiers:
                continue
            configurations.append({
                "id": str(get(option, "id")),
                "method": get(method, "printingWayNameEn"),
                "option": get(option, "pricingMethod"),
                "locations": get(option, "printingPositionNum"),
                "setup": float(setup),
                "tiers": sorted(tiers, key=lambda tier: tier["quantity"]),
            })
    return {"checkedAt": datetime.now(timezone.utc).isoformat(),
            "freeShipping": get(product, "calcFreight") == 1,
            "configurations": configurations}


def write_display_pricing(commerce):
    # The public catalog and the quote configurator must open on the same attainable price.
    # Keep the large set of alternate decoration prices in the existing server API.
    products = json.loads((ROOT / "src/catalog/products.json").read_text())
    overrides = {}
    for product in products:
        choices = commerce.get(product["id"], {}).get("configurations", [])
        if not choices:
            continue
        selected = min(choices, key=lambda item: min(tier["price"] for tier in item["tiers"]))
        entry = {}
        if selected["tiers"] != product["tiers"]:
            entry["tiers"] = selected["tiers"]
        if selected["id"] != choices[0]["id"]:
            entry["configurationId"] = selected["id"]
        if entry:
            overrides[product["id"]] = entry
    (ROOT / "src/catalog/display-pricing.json").write_text(json.dumps(overrides, indent=2) + "\n")


def main():
    snapshot = Path(sys.argv[1])
    routes = {r[1]: r[3] for r in map(json.loads, snapshot.read_text().splitlines()) if r[1] in PRODUCTS}
    def stage(sku):
        path = CACHE / (PRODUCTS[sku] + ".json")
        if path.exists():
            return sku, "cached"
        url = "https://www.riverspromo.com" + quote(routes[sku], safe="/()_-.,!~*'%")
        for attempt in range(2):
            try:
                with urlopen(Request(url, headers={"User-Agent": "MerchClubCatalog/1.0"}), timeout=20) as res:
                    if urlsplit(res.url).hostname != "www.riverspromo.com":
                        raise ValueError("Unexpected supplier redirect")
                    html = res.read(1_000_000).decode()
                data = parse(html, sku)
                path.write_text(json.dumps(data, separators=(",", ":")) + "\n")
                return sku, "staged"
            except Exception as error:
                if getattr(error, "code", None) in (403, 429):
                    raise
                if attempt:
                    return sku, str(error) if isinstance(error, ValueError) else type(error).__name__
                time.sleep(1)
    selected = sys.argv[2:] or list(routes)
    with ThreadPoolExecutor(max_workers=4) as workers:
        for i, (sku, result) in enumerate(workers.map(stage, selected), 1):
            if len(selected) < 15 or i % 50 == 0 or result not in ("staged", "cached"):
                print(i, "/", len(selected), sku, result, flush=True)
    data = {path.stem: json.loads(path.read_text()) for path in CACHE.glob("*.json")}
    missing = set(PRODUCTS.values()) - data.keys()
    if missing and not sys.argv[2:]:
        raise ValueError("Products not imported: " + ", ".join(sorted(missing)))
    destination = ROOT / "src/catalog/supplier-commerce.json"
    if sys.argv[2:] and destination.exists():
        data = {**json.loads(destination.read_text()), **data}
    destination.write_text(
        "{\n" + ",\n".join("  " + json.dumps(k) + ": " + json.dumps(v, separators=(",", ":"))
                          for k, v in sorted(data.items())) + "\n}\n")
    write_display_pricing(data)
    print("Imported commerce data for", len(data), "products.", flush=True)


if __name__ == "__main__":
    main()
