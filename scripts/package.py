"""Build the distributable Chromium + Firefox ZIP from the checked-out source."""
from pathlib import Path
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
VARIANTS = {"chromium": "Chromium", "firefox": "Firefox"}
versions = {
    json.loads((ROOT / folder / "manifest.json").read_text(encoding="utf-8-sig"))["version"]
    for folder in VARIANTS
}
if len(versions) != 1:
    raise SystemExit("Chromium and Firefox manifest versions must match.")
version = versions.pop()
destination = ROOT / "downloads" / f"DonerMetre-v{version}.zip"
destination.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(destination, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for folder, title in VARIANTS.items():
        source = ROOT / folder
        for file in sorted(source.rglob("*")):
            if not file.is_file() or any(part.startswith(".") for part in file.relative_to(source).parts):
                continue
            entry = zipfile.ZipInfo(f"{title}/{file.relative_to(source).as_posix()}", date_time=(2020, 1, 1, 0, 0, 0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, file.read_bytes(), compresslevel=9)
with zipfile.ZipFile(destination) as archive:
    if archive.testzip() is not None:
        raise SystemExit("Archive integrity verification failed.")
print(destination)
