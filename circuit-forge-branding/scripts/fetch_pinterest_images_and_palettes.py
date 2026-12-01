import json
import re
import subprocess
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path("circuit-forge-branding")
ORIG = ROOT / "referencias" / "pinterest" / "originales"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}

PINS = [
    ("REF-02", "1092263715899564173", "https://pin.it/7ztE26td6"),
    ("REF-03", "1087197166329661532", "https://pin.it/1Owl4Goj4"),
]

for tag, pid, short_url in PINS:
    url = f"https://www.pinterest.com/pin/{pid}/"
    req = urllib.request.Request(url, headers=UA)
    html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
    og_m = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html)
    if not og_m:
        og_m = re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image["\']', html)
    if not og_m:
        print(f"{tag}: OG_IMAGE_NOT_FOUND")
        continue
    img_url = og_m.group(1)
    orig_url = re.sub(r"https://i\.pinimg\.com/\d+x/", "https://i.pinimg.com/originals/", img_url)
    data = None
    used_url = orig_url
    try:
        data = urllib.request.urlopen(urllib.request.Request(orig_url, headers=UA), timeout=20).read()
    except Exception:
        used_url = img_url
        data = urllib.request.urlopen(urllib.request.Request(img_url, headers=UA), timeout=20).read()

    ext = used_url.rsplit(".", 1)[-1].split("?")[0]
    # Clean up any prior mismatched file
    for old in ORIG.glob(f"{tag}-{pid}.*"):
        if old.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
            old.unlink()
    out_img = ORIG / f"{tag}-{pid}.{ext}"
    out_img.write_bytes(data)
    title_m = re.search(r"<title>(.*?)</title>", html, re.S)
    meta = {
        "tag": tag,
        "pin_id": pid,
        "short_url": short_url,
        "canonical_url": url,
        "image_url": used_url,
        "title": title_m.group(1).strip() if title_m else "",
        "file": str(out_img),
        "bytes": len(data),
    }
    (ORIG / f"{tag}-{pid}.meta.json").write_text(
        json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(f"{tag}: OK -> {out_img} ({len(data)} bytes, {used_url})")


def extract_palette(path: Path, top_n: int = 8):
    proc = subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-i",
            str(path),
            "-vf",
            "scale=64:64",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-",
        ],
        capture_output=True,
        check=True,
    )
    raw = proc.stdout
    counts = Counter()
    for i in range(0, len(raw) - 2, 3):
        # Quantize to 16-step buckets to group near-identical shades
        r = (raw[i] // 16) * 16 + 8
        g = (raw[i + 1] // 16) * 16 + 8
        b = (raw[i + 2] // 16) * 16 + 8
        r = min(255, r)
        g = min(255, g)
        b = min(255, b)
        counts[(r, g, b)] += 1
    total = sum(counts.values()) or 1
    return [
        {"hex": f"#{r:02X}{g:02X}{b:02X}", "pct": round(c * 100 / total, 1)}
        for (r, g, b), c in counts.most_common(top_n)
    ]


targets = [
    ("REF-01-thumb", ORIG / "REF-01-1125407394443045108.jpg"),
    ("REF-01-frame-005", ROOT / "referencias" / "pinterest" / "frames" / "REF-01-frame-005.png"),
    ("REF-01-frame-018", ROOT / "referencias" / "pinterest" / "frames" / "REF-01-frame-018.png"),
    ("REF-01-frame-036", ROOT / "referencias" / "pinterest" / "frames" / "REF-01-frame-036.png"),
]
for p in sorted(ORIG.glob("REF-02-*.*")):
    if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
        targets.append(("REF-02", p))
for p in sorted(ORIG.glob("REF-03-*.*")):
    if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
        targets.append(("REF-03", p))

palettes = {}
for name, path in targets:
    if path.exists():
        palettes[name] = extract_palette(path)

(ROOT / "analisis" / "paletas_dominantes.json").write_text(
    json.dumps(palettes, indent=2, ensure_ascii=False), encoding="utf-8"
)
print("PALETTES: OK ->", list(palettes.keys()))
