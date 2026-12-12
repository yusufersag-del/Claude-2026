"""Wikimedia Commons'tan serbest lisanslı bir görsel bulur ve indirir.

Kullanım (otomatik baskı bunu kullanır; görsel veritabanına gider):
  python3 -I gorsel.py --db "<İngilizce arama>" <haber-id> <klasör>
  -> <klasör>/gorsel-<haber-id>.json yazar: {"mime": "image/jpeg", "b64": "...", "credit": "...", "page": "..."}
     (en çok ~170 KB görsel; bu dosya ArtifactData/db ile `gorsel/<haber-id>` belgesine AYNEN yazılır)
  ve haberin "image" alanına konacak JSON'u yazdırır: {"src": "db:<haber-id>", "alt": "...", "credit": "...", "page": "..."}

Eski kullanım (dosya olarak): python3 -I gorsel.py "<İngilizce arama>" img/<haber-id>.jpg
Bulamazsa hiçbir şey yazdırmaz ve 1 ile çıkar.
"""
import json, os, re, sys, time, urllib.parse, urllib.request

UA = {"User-Agent": "personal-news-brief/1.0 (non-commercial)"}
OK_LIC = re.compile(r"^(CC0|CC BY|Public domain|PD)", re.I)


def get(url, tries=5):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and i < tries - 1:
                time.sleep(4 * (i + 1))
                continue
            raise


MAX_DB = 170_000


def shrink(data):
    """Görseli en çok MAX_DB bayta indirir (Pillow varsa JPEG'e çevirerek). Olmazsa None."""
    if len(data) <= MAX_DB:
        return data, None
    try:
        import io
        from PIL import Image
        im = Image.open(io.BytesIO(data)).convert("RGB")
        if im.width > 800:
            im = im.resize((800, round(im.height * 800 / im.width)))
        for q in (78, 68, 58, 48):
            b = io.BytesIO()
            im.save(b, "JPEG", quality=q, optimize=True)
            if b.tell() <= MAX_DB:
                return b.getvalue(), "image/jpeg"
    except Exception:
        pass
    return None, None


def main_db(q, item_id, folder):
    import base64
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search",
        "gsrsearch": q + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 10,
        "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": 800})
    pages = json.loads(get(api)).get("query", {}).get("pages", {})
    mimes = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}
    for p in sorted(pages.values(), key=lambda p: p.get("index", 0)):
        ii = p["imageinfo"][0]
        m = ii.get("extmetadata", {})
        lic = m.get("LicenseShortName", {}).get("value", "")
        w, h = ii.get("width", 0), ii.get("height", 0)
        if not OK_LIC.match(lic) or w < 600 or h == 0 or w / h < 1.1:
            continue
        thumb = ii.get("thumburl") or ii.get("url")
        ext = os.path.splitext(urllib.parse.urlparse(thumb).path)[1].lower()
        if ext not in mimes:
            continue
        data, mime = shrink(get(thumb))
        if data is None:
            continue
        mime = mime or mimes[ext]
        artist = re.sub(r"<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()[:60] or "Bilinmiyor"
        desc = re.sub(r"<[^>]+>", "", m.get("ImageDescription", {}).get("value", "")).strip()[:140]
        title = p["title"].removeprefix("File:").rsplit(".", 1)[0]
        credit = f"Foto: {artist} · {lic} · Wikimedia Commons"
        os.makedirs(folder, exist_ok=True)
        with open(os.path.join(folder, f"gorsel-{item_id}.json"), "w") as f:
            json.dump({"mime": mime, "b64": base64.b64encode(data).decode(), "credit": credit,
                       "page": ii.get("descriptionurl")}, f)
        print(json.dumps({"src": "db:" + item_id, "alt": desc or title, "credit": credit,
                          "page": ii.get("descriptionurl")}, ensure_ascii=False))
        return 0
    return 1


def main(q, out):
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search",
        "gsrsearch": q + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 10,
        "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": 960})
    pages = json.loads(get(api)).get("query", {}).get("pages", {})
    for p in sorted(pages.values(), key=lambda p: p.get("index", 0)):
        ii = p["imageinfo"][0]
        m = ii.get("extmetadata", {})
        lic = m.get("LicenseShortName", {}).get("value", "")
        w, h = ii.get("width", 0), ii.get("height", 0)
        if not OK_LIC.match(lic) or w < 600 or h == 0 or w / h < 1.1:
            continue
        thumb = ii.get("thumburl") or ii.get("url")
        ext = os.path.splitext(urllib.parse.urlparse(thumb).path)[1].lower()
        if ext not in (".jpg", ".jpeg", ".png", ".webp"):
            continue
        out = os.path.splitext(out)[0] + (".jpg" if ext == ".jpeg" else ext)
        data = get(thumb)
        if len(data) > 900_000:
            continue
        os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
        open(out, "wb").write(data)
        artist = re.sub(r"<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()[:60] or "Bilinmiyor"
        desc = re.sub(r"<[^>]+>", "", m.get("ImageDescription", {}).get("value", "")).strip()[:140]
        title = p["title"].removeprefix("File:").rsplit(".", 1)[0]
        print(json.dumps({"src": out.replace(os.sep, "/").split("haber-ozeti/")[-1],
                          "alt": desc or title,
                          "credit": f"Foto: {artist} · {lic} · Wikimedia Commons",
                          "page": ii.get("descriptionurl")}, ensure_ascii=False))
        return 0
    return 1


if __name__ == "__main__":
    if sys.argv[1] == "--db":
        if not re.fullmatch(r"[\w.-]+", sys.argv[3]):
            sys.exit("haber-id yalnızca harf, rakam, - . _ içerebilir")
        sys.exit(main_db(sys.argv[2], sys.argv[3], sys.argv[4]))
    sys.exit(main(sys.argv[1], sys.argv[2]))
