"""Check example coverage and verify that the original three columns survived."""
import json
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[1]
source = ROOT.parent / 'B2_1 Лексика.xlsx'
backups = sorted(ROOT.parent.glob('B2_1 Лексика — до предложений *.xlsx'))
if not backups:
    raise FileNotFoundError('Missing original backup')
workbook = openpyxl.load_workbook(source, read_only=True, data_only=True)
backup = openpyxl.load_workbook(backups[0], read_only=True, data_only=True)
old = list(backup['Лексика'].values)
new = list(workbook['Лексика'].values)
assert len(new) == len(old) == 2464
assert all(tuple(n[:3]) == tuple(o[:3]) for n, o in zip(new, old))
examples = json.loads((ROOT / 'sentences.json').read_text(encoding='utf-8'))
by_word = {row[0]: row for row in new[1:]}
assert sum(bool(row[3]) for row in new[1:]) == len(examples) == 2463
for example in examples:
    row = by_word[example['target']]
    assert row[3:7] == tuple(example[key] for key in ['tr', 'ru', 'grammar', 'note'])
workbook.close()
backup.close()
print('XLSX verified: 2463 words; original columns intact; 2463 bilingual examples; no empty example rows.')
