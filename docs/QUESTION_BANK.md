# Question Bank Guide

## Inventory

| Bank | Count | Where |
|---|---|---|
| Interview questions | 92 across 12 topics | `index.html` (`BANK`) |
| Exam questions | 175 (fund 35 · access 35 · conn 42 · svc 21 · sec 28 · auto 14) | `ccna-exam.html` (`QB`) |
| Flashcards | 51 | `CARDS` |
| Match-pair pools | 7 pools of 8 pairs (6 shown per round) | `MATCH` |
| Ordering sequences | 7 | `ORDERS` |
| CLI lab tasks | 33 | `CLI` |
| Subnetting generators | 17 (6 basic · 5 easy-medium · 6 medium) | `G` in `subnetting.html` |

## Adding an exam question

```js
Q('conn', 'Which command shows a brief interface summary?',
  ['show ip interface brief', 'show running-config', 'show vlan brief', 'show version'],
  'show ip interface brief lists each interface, its IP and status in one table.')
```

- The **first `k` options are the correct ones**. The page shuffles at runtime.
- For "choose two": pass `k = 2` as the last argument and put both correct options first.
- Keep distractors **similar in length and style** to the right answer, otherwise the right answer is guessable by length (a known weakness of the current bank).
- Tests (`npm run test:logic`) check every question has ≥ 2 options, a non-empty explanation, valid `k`, no duplicate options and no duplicate questions.
- Sets are built from per-domain slices; adding questions changes set contents. Run the tests — they verify each set still has 25 questions with the intended domain mix.

## Adding an interview question

The first argument is the **topic id**: `base`, `fund`, `ip`, `sw`, `rt`, `svc`, `sec`, `wl`, `v6`, `ts`, `auto`, `hr`. A new topic also needs an entry in the `TOPICS` array.

```js
N('rt', 'What is the difference between OSPF and EIGRP?',
  [ C('link-state vs. distance-vector', ['link.?state[\\s\\S]*distance|distance[\\s\\S]*link.?state']),
    C('open standard vs Cisco', ['open|standard|rfc','cisco']),
    C('metric', ['cost|bandwidth|metric']) ],
  'OSPF is an open-standard link-state protocol that uses cost… EIGRP is …',
  'Compare protocol type, standard, metric.',
  [ { re: 'ospf[\\s\\S]{0,20}distance.?vector', msg: 'OSPF is link-state, not distance-vector.' } ])
```

How scoring treats it: each `C(...)` is a concept; its `kw` list is OR-ed regex alternatives (inputs are lowercased and normalised first). Give each concept 2–4 alternatives so different wordings (and speech-to-text variants) still match. Use `pit` for *wrong statements* you want to penalise.

Tests require every regex to compile, the model answer to score ≥ 8/10 for ≥ 98 % of questions, and generic irrelevant text to score ≤ 5.

## Placeholders

`{company}` and `{role}` in questions and model answers are replaced (by `tx()`) with the company typed on the home screen ("this company" if blank) and the selected role ("Network Engineer" by default).
