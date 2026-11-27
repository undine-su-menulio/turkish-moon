"""Combine reviewed authoring batches with the unchanged 50-example pilot.

Publication is all-or-nothing for coverage: no partial batch can replace site data.
"""
import collections
import json
from pathlib import Path

from check_corpus_batch import read_batch

ROOT = Path(__file__).resolve().parents[1]
CORPUS = ROOT / 'corpus'


def main():
    vocabulary = json.loads((ROOT / 'words.json').read_text(encoding='utf-8'))
    expected = {w['id'] for w in vocabulary}
    sentences = json.loads((CORPUS / 'pilot-sentences.json').read_text(encoding='utf-8'))
    listening = json.loads((CORPUS / 'pilot-listening.json').read_text(encoding='utf-8'))
    assert len(sentences) == len(listening) == 50
    errors = []
    for number in range(1, 19):
        path = CORPUS / f'batch-{number:02}.tsv'
        if not path.exists():
            errors.append(f'Missing batch: {path.name}')
            continue
        pairs, options, problems = read_batch(path)
        sentences.extend(pairs)
        listening.extend(options)
        errors.extend(problems)
    for name, records in [('sentences', sentences), ('listening', listening)]:
        ids = [record['id'] for record in records]
        if set(ids) != expected or len(ids) != len(expected):
            errors.append(f'{name}: expected {len(expected)} unique entries, got {len(ids)} ({len(set(ids))} unique)')
    duplicate_text = [text for text, count in collections.Counter(s['tr'] for s in sentences).items() if count > 1]
    if duplicate_text:
        errors.append(f'Duplicate Turkish sentences: {duplicate_text}')
    if errors:
        raise ValueError('\n'.join(errors))
    order = {w['id']: i for i, w in enumerate(vocabulary)}
    sentences.sort(key=lambda s: order[s['id']])
    listening.sort(key=lambda s: order[s['id']])
    for name, variable, data in [('sentences', 'MOON_SENTENCES', sentences), ('listening', 'MOON_LISTENING', listening)]:
        js_name = 'sentences.js' if name == 'sentences' else 'listening-data.js'
        for filename, content in [
            (name + '.json', json.dumps(data, ensure_ascii=False, indent=2) + '\n'),
            (js_name, 'window.' + variable + ' = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'),
        ]:
            temporary = ROOT / (filename + '.tmp')
            temporary.write_text(content, encoding='utf-8')
            temporary.replace(ROOT / filename)
    report = {
        'words': len(vocabulary), 'sentences': len(sentences), 'listening': len(listening),
        'missing_targets': 0, 'duplicate_sentences': 0,
        'grammar_labels': dict(collections.Counter(s['grammar'] for s in sentences)),
        'method': 'Authored by AI agents, structural and declared-lemma checks; not certified by a native-speaking teacher.',
    }
    (CORPUS / 'coverage-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Published {len(sentences)} sentence pairs and {len(listening)} listening tasks. Pilot retained unchanged.')


if __name__ == '__main__':
    main()
