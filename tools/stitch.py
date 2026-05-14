from PIL import Image
import os, re

VW, VH = 1024, 1600

PAGES = [
    {"num": 1, "name": "1-introduction",           "height": 1798, "title": "Introduction"},
    {"num": 2, "name": "2-gaze-op-images",         "height": 8552, "title": "Gaze & OP Images"},
    {"num": 3, "name": "3-harm-consent",           "height": 4919, "title": "Harm & Consent"},
    {"num": 4, "name": "4-failure-responsibility", "height": 6135, "title": "Failure & Responsibility"},
    {"num": 5, "name": "5-resources",              "height": 1344, "title": "Resources"},
]

os.makedirs("pages", exist_ok=True)

for p in PAGES:
    canvas = Image.new("RGB", (VW, p["height"]), (0, 0, 0))
    pat = re.compile(rf"^p{p['num']}-i(\d+)-y(\d+)\.png$")
    files = []
    for f in sorted(os.listdir("chunks")):
        m = pat.match(f)
        if m:
            files.append((int(m.group(1)), int(m.group(2)), f))
    if not files:
        print(f"!! no chunks for page {p['num']}")
        continue
    for _idx, offset_y, f in files:
        chunk = Image.open(os.path.join("chunks", f))
        # Calculate how much of this chunk fits
        h_available = min(VH, p["height"] - offset_y)
        if h_available <= 0:
            continue
        crop = chunk.crop((0, 0, VW, h_available))
        canvas.paste(crop, (0, offset_y))

    jpg = f"pages/{p['name']}.jpg"
    canvas.save(jpg, "JPEG", quality=90, optimize=True, progressive=True)
    print(f"{p['name']}: {canvas.size} -> {jpg} ({os.path.getsize(jpg)/1024:.1f} KB)")
