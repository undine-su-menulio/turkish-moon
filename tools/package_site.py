"""Create an upload-ready archive, without the original teaching materials."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
destination = root.parent / 'Турецкий словарик — сайт.zip'
files = [p for p in root.rglob('*') if p.is_file() and '__pycache__' not in p.parts]
with ZipFile(destination, 'w', ZIP_DEFLATED) as archive:
    for path in files:
        archive.write(path, path.relative_to(root))
print(f'Packaged {len(files)} files; {destination.stat().st_size} bytes.')
