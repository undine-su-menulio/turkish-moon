# Second-pass corpus review

You are reviewing already finished authoring batches; their authors are no longer editing them. Work ONLY on the TSV files assigned in your task. Do not delegate. Read AUTHORING.md for format and constraints.

Read every assigned row, not just the first few. Check:
1. The actual Turkish token legitimately comes from its annotated lemma (no false annotation used to satisfy the whitelist).
2. The target is used with its dictionary meaning in a natural situation, not merely mentioned in quotation marks or defined.
3. Vowel harmony, case, possessives, subject agreement, reported questions/requests, temporal ordering and voice. Distinguish attributive -mış from finite reported past; don't mislabel lexical/intransitive verbs as reflexive/passive.
4. Faithful idiomatic Russian: same agent, patient, time, negation and order of events. Don't imply a relative, colleague or speaker absent from the Turkish.
5. All three distractors are genuinely wrong meanings, not acceptable paraphrases or alternate readings. In particular: açıldı ambiguous spontaneous/passive; omitted 3rd-person subject ambiguity; apparent vs reported past; «увидев» vs «когда увидел». Rewrite ambiguous distractors, not the task into a contrived trap.
6. Diversity: avoid dozens of identical "He said that…" shells, unnatural collocations, literal Russian calques or sentences that only name the target.

Fix genuine errors directly with patch, preserving the 8-column structure and assignment coverage. Don't change a good example just for stylistic preference. Every helper lemma must remain in vocabulary.tsv. Re-run the checker on each edited batch, fix every error.

Write a concise review report to `review-NN.md` (NN from your task): files reviewed, rows reviewed, actual corrections with target names and reasons, unresolved concerns if any. State this was an AI review, not a native-speaking teacher's certification. Final response includes counts and checker results.
