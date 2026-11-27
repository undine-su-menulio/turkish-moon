"""Structural/vocabulary audit for authored TSVs. Does not certify language quality."""
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def lower(text):
    return text.replace('İ', 'i').replace('I', 'ı').lower()


def parse_annotated(text, vocabulary):
    tokens = []
    for item in text.split():
        surface, sep, lemma = item.partition('=')
        if sep:
            punctuation = ''
            while lemma and lemma[-1] in '.,!?;:…':
                punctuation = lemma[-1] + punctuation
                lemma = lemma[:-1]
            surface += punctuation
        else:
            lemma = lower(surface.strip('.,!?;:…«»“”"()'))
        if lemma not in vocabulary:
            raise ValueError(f'Unknown source lemma: {lemma!r} in {item!r}')
        if not surface or not re.search('[a-zA-ZçğıöşüÇĞİÖŞÜâîûÂÎÛ]', surface):
            raise ValueError(f'Invalid surface: {surface!r}')
        tokens.append({'text': surface, 'lemma': lemma})
    if not tokens:
        raise ValueError('Empty sentence')
    return tokens


def read_batch(path):
    path = Path(path)
    assignment = json.loads(path.with_suffix('.input.json').read_text(encoding='utf-8'))
    vocabulary = {w['tr']: w for w in json.loads((ROOT / 'words.json').read_text(encoding='utf-8'))}
    expected = {w['tr'] for w in assignment}
    seen, examples, options, errors = set(), [], [], []
    with path.open(encoding='utf-8-sig', newline='') as stream:
        for line, cells in enumerate(csv.reader(stream, delimiter='\t', quoting=csv.QUOTE_NONE), 1):
            if not cells or not any(cells):
                continue
            try:
                if len(cells) != 8:
                    raise ValueError(f'Expected 8 columns, found {len(cells)}')
                target, annotated, ru, grammar, note, *wrong = [c.strip() for c in cells]
                if target not in expected or target in seen:
                    raise ValueError(f'Unexpected/duplicate target: {target}')
                seen.add(target)
                if not all([annotated, ru, grammar, note, *wrong]):
                    raise ValueError('Empty field')
                if len(set([ru, *wrong])) != 4:
                    raise ValueError('Duplicate answer meanings')
                tokens = parse_annotated(annotated, vocabulary)
                if target not in {t['lemma'] for t in tokens}:
                    raise ValueError(f'Target {target!r} not used')
                example = dict(id=vocabulary[target]['id'], target=target, tr=' '.join(t['text'] for t in tokens), ru=ru, grammar=grammar, note=note, tokens=tokens)
                examples.append(example)
                options.append(dict(id=example['id'], distractors=wrong))
            except (ValueError, KeyError) as error:
                errors.append(f'{path.name}:{line}: {error}')
    missing = expected - seen
    if missing:
        errors.append(f'{path.name}: missing targets ({len(missing)}): {", ".join(sorted(missing))}')
    return examples, options, errors


if __name__ == '__main__':
    _, _, errors = read_batch(sys.argv[1])
    if errors:
        print('\n'.join(errors))
        sys.exit(1)
    print(f'{Path(sys.argv[1]).name}: coverage and vocabulary annotations OK')
