"""Read-only acceptance checks for the full dictionary-linked corpus."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(name):
    return json.loads((ROOT / name).read_text(encoding='utf-8'))


def main():
    words = load('words.json')
    sentences = load('sentences.json')
    listening = load('listening.json')
    pilot = load('corpus/pilot-sentences.json')
    pilot_listening = load('corpus/pilot-listening.json')
    ids = {w['id'] for w in words}
    vocabulary = {w['tr'] for w in words}
    by_id = {s['id']: s for s in sentences}
    options = {s['id']: s for s in listening}
    assert len(words) == len(sentences) == len(listening) == len(ids) == 2463
    assert set(by_id) == set(options) == ids
    assert len({s['tr'] for s in sentences}) == len(sentences)
    for sentence in sentences:
        assert all(sentence[k] for k in ['tr', 'ru', 'target', 'note', 'grammar'])
        assert sentence['target'] in {t['lemma'] for t in sentence['tokens']}
        assert all(t['lemma'] in vocabulary for t in sentence['tokens'])
        assert ' '.join(t['text'] for t in sentence['tokens']) == sentence['tr']
        distractors = options[sentence['id']]['distractors']
        assert len(distractors) == 3 and len(set([sentence['ru'], *distractors])) == 4
        assert all(isinstance(text, str) and text.strip() for text in distractors)
    assert all(by_id[s['id']] == s for s in pilot)
    assert all(options[s['id']] == s for s in pilot_listening)
    for js_name, variable, expected in [
        ('sentences.js', 'MOON_SENTENCES', sentences),
        ('listening-data.js', 'MOON_LISTENING', listening),
    ]:
        text = (ROOT / js_name).read_text(encoding='utf-8')
        assert text.startswith('window.' + variable + ' = ')
        assert json.loads(text.split(' = ', 1)[1].rstrip('\n;')) == expected
    print('Full corpus verified: 2463 unique pairs, 7389 distractors, no missing targets or unknown declared lemmas; all 50 pilot pairs unchanged.')


if __name__ == '__main__':
    main()
