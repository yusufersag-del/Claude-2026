"""Wikimedia Commons'tan serbest lisanslı bir görsel bulur ve indirir.

Kullanım:  python3 -I araclar/gorsel.py "<İngilizce arama>" img/<haber-id>.jpg
Başarılıysa news.json'daki "image" alanına konacak JSON'u yazdırır:
  {"src": "img/<id>.jpg", "alt": "...", "credit": "Foto: ... · CC BY-SA 4.0 · Wikimedia Commons", "page": "https://..."}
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
    sys.exit(main(sys.argv[1], sys.argv[2]))
