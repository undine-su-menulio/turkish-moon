# Corpus authoring contract

Work only on your assigned `batch-NN.tsv`. Do not edit shared scripts, app code, XLSX, other batches, or the 50 pilot examples. Do not spawn further agents. Use the patch tool to write the file.

For EVERY assigned target word, author one natural, specific Turkish sentence and its idiomatic, faithful Russian translation. It must actually USE the target's meaning in context, not quote/name/define the word, and not insert a random word into a generic template. No placeholders or repeated generic sentence frames for dozens of entries. Aim 6–14 Turkish tokens, with occasional shorter/longer examples where natural. No proper names or vocabulary absent from `vocabulary.tsv`.

Target words and existing meanings: `batch-NN.input.json`. Full allowed vocabulary: `vocabulary.tsv` (UTF-8), also `../words.json`. Use Python for membership queries when unsure. Inflection, finite/nonfinite grammar and voice derivations of dictionary verbs are permitted. Do NOT introduce unrelated lexical derivatives and relabel them as a dictionary lemma. Every word, including function words, must come from the vocabulary. If a required helper word is absent, rewrite the sentence naturally.

Across the batch use a healthy variety of grammar, especially:
- dolaylı anlatım: -DIğInI/-AcAğInI söyledi, nominal olduğunu, -mAsInI istedi/söyledi, questions with -Ip -mAdIğInI or question words. Respect pronoun/reference agreement.
- dönüşlü çatı (e.g. yıkanmak/hazırlanmak, derivations of giymek), edilgen çatı with natural transitive predicates. Do not label every lexical -n/-l verb as reflexive/passive.
- sıfat-fiil -r/-Ar/-Ir, -(y)AsI, -mAz, and -mIş as ATTRIBUTIVE participle (not just reported past).
- zarf-fiil -(y)AnA kadar, -(y)IncAyA kadar, -mAksIzIn, -(y)IncA, -DIkçA, -Ar … -mAz.
- zaman bildiren yapılar: boyunca, süresince, -DIğI sürece/zaman/sırada, -AcAğI zaman/sırada; hikâye/rivayet where natural.
Do not force all grammar into every example. Use meaningful B1/B2 sentences, not needlessly convoluted puzzles. Include all priority categories somewhere if they fit your targets; reflexives may be in another clause. Use correct suffix harmony, case and possessive agreement.

For each sentence also author THREE distinct plausible WRONG Russian meanings for listening comprehension. Prefer minimal contrasts in time, subject/object, passive/reflexive, before/after, negation. Never give another acceptable translation, a sentence logically equivalent to the correct one, or invented trivia unrelated to the question. Avoid ambiguous distractors (e.g. «дверь открылась» vs «дверь открыли» for açıldı; omitted-subject ambiguity). The correct answer will be the provided Russian translation. Distractors need no Turkish counterpart.

Output is UTF-8 TSV, no header, exactly 8 columns per line:
`target<TAB>annotated Turkish sentence<TAB>Russian translation<TAB>grammar label<TAB>brief Russian grammatical explanation<TAB>wrong Russian 1<TAB>wrong Russian 2<TAB>wrong Russian 3`

Each whitespace-delimited Turkish token is `surface=lemma` if inflected, otherwise just `surface`. Initial capital letters are normalized by the checker. Put punctuation AFTER the lemma, e.g. `geldi=gelmek.` produces `geldi.`. Every inflected token needs its true dictionary lemma; e.g. `kapıyı=kapı`, `yazılmış=yazmak`, `öğrencinin=öğrenci`. Compound verbs are separate tokens: `karar vermeden=vermek`. No spaces inside tokens. Do not use tabs or newlines inside cells. A comma etc. on an uninflected token is fine.

Example format (do NOT reuse this sentence for another target):
`mektup<TAB>Mektup=mektup yazıldıktan=yazmak sonra gönderildi=göndermek.<TAB>После того как письмо написали, его отправили.<TAB>edilgen çatı · -DIktAn sonra<TAB>yaz-ıl-dıktan sonra: пассив и последовательность действий; gönder-il-di — пассив.<TAB>Письмо отправили до того, как его написали.<TAB>После прочтения письмо отправили.<TAB>После написания письмо не отправили.`

Run `python tools/check_corpus_batch.py corpus/batch-NN.tsv` from `turkish-moon` after writing. Fix ALL errors. The checker verifies coverage, vocabulary annotations and structure; you remain responsible for Turkish grammar, actual word meaning, Russian agreement and unambiguously wrong distractors. Re-read your final examples. Do not invent a claim of expert/native review. Final reply: filename, target count, checker result, any genuine concerns.
