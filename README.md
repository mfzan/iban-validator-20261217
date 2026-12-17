# Bulk IBAN Checksum Validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/mfzan/iban-validator-20261217/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/mfzan/iban-validator-20261217/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

A fast bulk IBAN validator in pure Node.js (standard library only),
checking ISO 13616 mod-97 for every input line. One pass over the raw
input bytes: spaces are skipped and lower case is upper-cased as bytes
arrive, with nothing split, decoded or allocated per line. The first
four characters are folded analytically — the rearranged number is
`body * 10^6 + head` and `10^6 mod 97 = 27` — so only the body needs a
running remainder, reduced mod 97 only once it passes 10^7. A line
that is already decided (no two leading ASCII letters, a non-digit in
the check positions, a bad character, or over 34 characters) is
abandoned by scanning straight to its line feed. Answers are written
into one preallocated buffer as `CC VALID` / `CC INVALID`, with `XX`
when the first two non-space characters are not both ASCII letters.

## Run

In grading it reads the batch from `/input/<id>.in` and writes the
answers to `/output/<id>.out` (the `MAKEFUN_INPUT_DIR` /
`MAKEFUN_OUTPUT_DIR` environment variables override those directories
for local runs):

```bash
node main.ts
```
