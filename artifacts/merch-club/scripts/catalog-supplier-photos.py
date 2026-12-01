"""Stage Rivers Promo image listings for the Merch Club catalog."""

import argparse
import json
import os
from pathlib import Path
import sys
import tempfile
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from xml.etree import ElementTree as ET


SITE = Path(__file__).resolve().parents[1]
ENDPOINT = "https://api.dc-onesource.com/xml/RIVERSPROMOINC/MED/1.1.0/soap"
SOAP = "{http://schemas.xmlsoap.org/soap/envelope/}"
MEDIA = "{http://www.promostandards.org/WSDL/MediaService/1.0.0/}"
SHARED = "{http://www.promostandards.org/WSDL/MediaService/1.0.0/SharedObjects/}"
MAX_RESPONSE = 2_000_000


class RejectRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request_body(product_id, key_id, key_password):
    envelope = ET.Element(SOAP + "Envelope")
    body = ET.SubElement(envelope, SOAP + "Body")
    request = ET.SubElement(body, MEDIA + "GetMediaContentRequest")
    for name, value in (
        ("wsVersion", "1.1.0"), ("id", key_id), ("password", key_password),
        ("cultureName", "en-US"), ("mediaType", "Image"), ("productId", product_id),
    ):
        ET.SubElement(request, SHARED + name).text = value
    return ET.tostring(envelope, encoding="utf-8", xml_declaration=True)


def parse_photos(payload, product_id):
    # The Media Content schemas have no DTD or entities.
    if b"\x00" in payload or b"<!DOCTYPE" in payload.upper() or b"<!ENTITY" in payload.upper():
        raise ValueError("Unexpected XML declaration in the media response.")
    root = ET.fromstring(payload)
    response = root.find(f"./{SOAP}Body/{MEDIA}GetMediaContentResponse")
    if response is None:
        raise ValueError("OneSource returned a SOAP fault or an unrecognized media response.")
    errors = response.findall(SHARED + "errorMessage")
    codes = [error.findtext(SHARED + "code", default="").strip() for error in errors]
    codes = [code for code in codes if code != "0"]
    if codes:
        if set(codes) <= {"130", "160", "200"}:
            return []
        raise ValueError("OneSource media error code(s): " + ", ".join(
            code if code.isascii() and code.isdecimal() else "unknown" for code in codes
        ))

    photos = []
    for item in response.findall(f"./{MEDIA}MediaContentArray/{SHARED}MediaContent"):
        if item.findtext(SHARED + "productId", default="").strip() != product_id:
            raise ValueError("OneSource returned media for a different product ID.")
        if item.findtext(SHARED + "mediaType", default="").strip().casefold() != "image":
            continue
        src = item.findtext(SHARED + "url", default="").strip()
        url = urlsplit(src)
        if url.scheme != "https" or not url.hostname or url.username or url.password:
            continue
        types = item.findall(f"./{SHARED}ClassTypeArray/{MEDIA}ClassType")
        class_ids = {node.findtext(MEDIA + "classTypeId") for node in types}
        classes = [node.findtext(MEDIA + "classTypeName", default="").strip() for node in types]
        if "1004" in class_ids or any("size chart" in name.casefold() for name in classes):
            continue
        color = item.findtext(SHARED + "color", default="").strip()
        label = next((name for name in classes if name), "Product photo")
        photos.append(("1006" not in class_ids, {
            "src": src, "label": label, "color": color,
        }))

    photos.sort(key=lambda photo: photo[0])
    deduplicated = {}
    for _, photo in photos:
        deduplicated.setdefault(photo["src"], photo)
    return list(deduplicated.values())


def stage_photos(args):
    products = json.loads((SITE / "src/catalog/products.json").read_text(encoding="utf-8"))
    sku_by_id = {
        product["id"]: product["sku"] for product in products
        if "Apparel & Accessories" not in product["departments"]
    }
    ids = list(sku_by_id) if args.all else list(dict.fromkeys(args.ids))
    unknown = sorted(set(ids) - sku_by_id.keys())
    if unknown:
        raise ValueError("Unknown catalog product ID(s): " + ", ".join(unknown))
    key_id = os.environ.get("ONESOURCE_API_KEY_ID")
    password = os.environ.get("ONESOURCE_API_KEY_PASSWORD")
    if not key_id or not password:
        raise ValueError("Set ONESOURCE_API_KEY_ID and ONESOURCE_API_KEY_PASSWORD in the job environment.")
    published = SITE / "src/catalog/supplier-media.json"
    if args.output.resolve() == published.resolve():
        raise ValueError("Stage the photos and review the manifest before publishing it.")
    source = args.output if args.output.exists() else published
    manifest = json.loads(source.read_text(encoding="utf-8"))
    pending = [product for product in ids if args.refresh or product not in manifest]
    opener = build_opener(RejectRedirects())
    args.output.parent.mkdir(parents=True, exist_ok=True)

    missing = []
    for index, product in enumerate(pending):
        if index:
            time.sleep(1)
        request = Request(ENDPOINT, data=request_body(sku_by_id[product], key_id, password), headers={
            "Content-Type": "text/xml; charset=utf-8", "SOAPAction": '"getMediaContent"',
        })
        try:
            with opener.open(request, timeout=25) as response:
                payload = response.read(MAX_RESPONSE + 1)
        except HTTPError as error:
            raise ValueError(f"OneSource returned HTTP {error.code} for catalog ID {product}.") from None
        except (URLError, TimeoutError):
            raise ValueError(f"Could not reach OneSource for catalog ID {product}.") from None
        if len(payload) > MAX_RESPONSE:
            raise ValueError(f"Media response exceeded the size limit for catalog ID {product}.")
        photos = parse_photos(payload, sku_by_id[product])
        if not photos:
            missing.append(product)
            continue
        manifest[product] = photos
        with tempfile.NamedTemporaryFile(
            mode="w", encoding="utf-8", dir=args.output.parent, delete=False,
        ) as file:
            json.dump(manifest, file, indent=2, sort_keys=True)
            file.write("\n")
        Path(file.name).replace(args.output)
        print(f"{product}: {len(photos)} photos staged.", flush=True)
    print(f"Catalog products with staged photos: {len(manifest)}.")
    if missing:
        print("No matching photos: " + ", ".join(missing))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="Catalog product IDs, such as 331859.")
    parser.add_argument("--all", action="store_true", help="Stage all catalog products.")
    parser.add_argument("--refresh", action="store_true", help="Recheck products already in the manifest.")
    parser.add_argument("--output", type=Path, default=SITE / ".catalog-media/supplier-media.json")
    args = parser.parse_args()
    if bool(args.ids) == args.all:
        parser.error("Choose catalog product IDs or --all.")
    try:
        stage_photos(args)
    except (ValueError, ET.ParseError) as error:
        sys.exit(str(error))
