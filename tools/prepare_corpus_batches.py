"""Prepare disjoint authoring assignments without touching the published corpus."""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'corpus'


def main():
    words = json.loads((ROOT / 'words.json').read_text(encoding='utf-8'))
    existing = json.loads((ROOT / 'sentences.json').read_text(encoding='utf-8'))
    listening = json.loads((ROOT / 'listening.json').read_text(encoding='utf-8'))
    OUT.mkdir(exist_ok=True)
    for name, data in [('pilot-sentences.json', existing), ('pilot-listening.json', listening)]:
        path = OUT / name
        if not path.exists():
            path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    done = {s['id'] for s in existing}
    remaining = [w for w in words if w['id'] not in done]
    size = math.ceil(len(remaining) / 18)
    for i, offset in enumerate(range(0, len(remaining), size), 1):
        path = OUT / f'batch-{i:02}.input.json'
        if not path.exists():
            path.write_text(json.dumps(remaining[offset:offset + size], ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (OUT / 'vocabulary.tsv').write_text('\n'.join(f"{w['tr']}\t{w['pos']}\t{w['ru']}" for w in words) + '\n', encoding='utf-8')
    print(f'{len(remaining)} words split into {math.ceil(len(remaining)/size)} batches (up to {size} words).')


if __name__ == '__main__':
    main()
