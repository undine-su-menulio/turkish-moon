"""Run from any directory: python tools/import_words.py [source.xlsx]."""
import hashlib
import json
import sys
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / 'B2_1 Лексика.xlsx'
workbook = openpyxl.load_workbook(source, read_only=True, data_only=True)
words = []
for tr, pos, ru, *_ in workbook['Лексика'].iter_rows(min_row=2, values_only=True):
    if not all(isinstance(s, str) and s.strip() for s in [tr, pos, ru]):
        raise ValueError(f'Incomplete row: {tr!r}')
    tr, pos, ru = (s.strip() for s in (tr, pos, ru))
    words.append(dict(id='w' + hashlib.sha256(tr.encode('utf-8')).hexdigest()[:16], tr=tr, pos=pos, ru=ru))
assert len({w['id'] for w in words}) == len(words)
assert len({w['tr'] for w in words}) == len(words)
(ROOT / 'words.js').write_text('window.MOON_WORDS = ' + json.dumps(words, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
(ROOT / 'words.json').write_text(json.dumps(words, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Imported {len(words)} unique words.')
