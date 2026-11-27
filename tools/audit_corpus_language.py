"""Optional independent morphology flags, not an automatic Turkish proofreader.

Runs locally with zeyrek; produces a review queue, never edits authored material.
"""
import collections
import argparse
import json
import logging
import re
from pathlib import Path

import zeyrek

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'corpus'


def normalize(text):
    return text.replace('İ', 'i').replace('I', 'ı').lower().translate(str.maketrans('âîû', 'aiu'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('batches', nargs='*', help='Optional completed TSV batches to audit instead of site data')
    parser.add_argument('--report-prefix', default='', help='Prefix for review reports, leaving earlier review queues intact')
    args = parser.parse_args()
    logging.disable(logging.CRITICAL)
    if args.batches:
        from check_corpus_batch import read_batch
        sentences = []
        for filename in args.batches:
            examples, _, errors = read_batch(filename)
            if errors:
                raise ValueError('\n'.join(errors))
            sentences.extend(examples)
    else:
        sentences = json.loads((ROOT / 'sentences.json').read_text(encoding='utf-8'))
    analyzer = zeyrek.MorphAnalyzer()
    cache_path = OUT / 'morphology-cache.json'
    cache = json.loads(cache_path.read_text(encoding='utf-8')) if cache_path.exists() else {}
    flags = []
    for sentence in sentences:
        for token in sentence['tokens']:
            surface = re.sub(r'[^a-zçğıöşüâîû]', '', token['text'].replace('İ', 'i').replace('I', 'ı').lower())
            declared = normalize(token['lemma'])
            if normalize(surface) == declared:
                continue
            if surface not in cache:
                parses = analyzer._parse(surface)
                cache[surface] = sorted({p.dict_item.lemma for p in parses})
            lemmas = cache[surface]
            if not any(normalize(lemma) == declared for lemma in lemmas):
                flags.append({'target': sentence['target'], 'surface': surface, 'declared': token['lemma'], 'analyzer_lemmas': lemmas, 'tr': sentence['tr'], 'ru': sentence['ru']})
    cache_path.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (OUT / f'{args.report_prefix}morphology-review.json').write_text(json.dumps(flags, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    starts = collections.Counter(' '.join(s['tr'].split()[:3]) for s in sentences)
    (OUT / f'{args.report_prefix}repeated-openings.json').write_text(json.dumps(starts.most_common(40), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Morphology audit: {len(cache)} surfaces, {len(flags)} flagged occurrences. Flags require human/context review, not automatic rejection.')


if __name__ == '__main__':
    main()
