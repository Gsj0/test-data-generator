# A seeded test data generator that checks its own output

Test data is easy to generate and hard to trust. This tool generates booking records from a seed, marks a share of them as deliberately invalid, and then runs seven invariants over what it produced. The first time I ran the invariants they failed three of them, on my own generator. That is the interesting part of the project, so the failing report is committed next to the passing one.

## What it does

`node src/cli.mjs --rows 100 --seed 20261220 --invalid 0.3 --out data/bookings.json`

- 100 booking records, built from a seeded generator, so the same seed gives the same 100 records on any machine.
- 30 of them, exactly, break one named rule each: empty firstname, over-long lastname, negative price, `"depositpaid": "yes"`, a DD-MM-YYYY checkin, checkout equal to checkin, a malformed email, an over-long additional-needs field.
- The file carries the seed, the row count and which rows were marked, so a failure can be reproduced from the file alone.
- `node src/check.mjs data/bookings.json` runs the invariants and writes `results/check-report.md`.

## The three things the first check run caught

I wrote the generator the obvious way, ran the checks, and got this:

100 rows, seed 20261220, 30% invalid requested.

| Check | Result | Detail |
| --- | --- | --- |
| row count matches the request | pass | 100 rows, 100 asked for |
| invalid count is exactly the share that was asked for | FAIL | 32 invalid, 30 asked for (30% of 100) |
| every unmarked row is valid | pass | no unmarked row breaks a rule |
| every marked row breaks exactly the rule it was marked with | FAIL | 3 marked rows do not match their rule, first index 9 |
| emails are unique | FAIL | 4 duplicate emails |
| the same seed reproduces the same rows | pass | sha256 c81ee89ff8263c4c on both runs |
| a different seed produces different rows | pass | seed 20261220 and 20261221 differ |

3 of 7 checks failed.

The failures, in the order they matter:

1. **Asked for 30% invalid, got 32 rows.** Each row drew its own class from a random number, which gives a share that drifts. At 100 rows it drifted by two; at 20 rows it drifts much further. The fix is to choose the invalid row indexes up front from the seeded generator and take exactly `round(rows * share)` of them, so the count is exact and still reproducible.

2. **Three marked rows broke a rule they were not marked with.** One break can trip two rules: a checkin of `19-12-2026` fails the checkin rule and also the checkout rule, because checkout is compared against checkin. The fix is to read every broken row back through the same validator the check uses and record the whole set of rules it breaks, instead of assuming one break means one violation.

3. **Four duplicate emails.** Not a data problem: the invalid-email class wrote the same literal `not-an-email` into every row that used it, so a uniqueness check over the raw set saw duplicates that the generator created. The fix is a per-row literal, which keeps the uniqueness check honest.

After the three fixes the same command passes all seven checks:

100 rows, seed 20261220, 30% invalid requested.

| Check | Result | Detail |
| --- | --- | --- |
| row count matches the request | pass | 100 rows, 100 asked for |
| invalid count is exactly the share that was asked for | pass | 30 invalid, 30 asked for (30% of 100) |
| every unmarked row is valid | pass | no unmarked row breaks a rule |
| every marked row breaks exactly the rules it was marked with | pass | 30 marked rows, each break set matches the validator |
| emails are unique | pass | 100 distinct emails |
| the same seed reproduces the same rows | pass | sha256 16748cecf65db788 on both runs |
| a different seed produces different rows | pass | seed 20261220 and 20261221 differ |

0 of 7 checks failed.

## Why the seed is not enough on its own

Reproducibility is a property of the whole pipeline, not of the random number generator. A generator stops being reproducible the moment it reads a clock, calls `Math.random`, formats a date through the host locale, or iterates an object whose key order depends on insertion history. This one does none of those: the only source of variation is the seed, the dates are built from `Date.UTC`, and the output is written with a stable key order.

The check enforces it rather than trusting it: it regenerates from the seed in the file and compares a SHA-256 of the rows, and it also confirms a different seed produces different rows, so the comparison cannot pass by producing nothing.

## The invariants

| Check | What it protects |
| --- | --- |
| row count matches the request | the file is the size it claims |
| invalid count is exactly the share asked for | a share is a count, not a coin flip per row |
| every unmarked row is valid | valid data is actually valid |
| every marked row breaks exactly the rules it was marked with | the invalid classes are the ones you think they are |
| emails are unique | the uniqueness check measures data, not a reused literal |
| the same seed reproduces the same rows | reproducibility, proved by hash |
| a different seed produces different rows | the hash comparison is not vacuous |

Seven invariants, and `node --test` runs the same properties as unit tests plus one timing check: 2000 rows generate in about 8 ms.

## What it does not do

- It generates one shape: a booking. There is no schema file to point at your own object, and no locale or encoding matrix beyond a few Arabic names in the pools.
- It does not talk to an API. Nothing here is sent anywhere; this project only produces and checks data. The companion project `data-driven-api-testing` is where generated rows go to a practice API.
- It does not cover relational consistency across rows, such as two bookings that must not overlap for the same room.

## Links

- X post: https://x.com/usifZcs/status/2134587425137779056
- Bluesky post: https://bsky.app/profile/usifz.bsky.social/post/3n53qymzlac26
- Write-up: https://dev.to/usifz/my-test-data-generator-failed-its-own-checks-three-times-j45
- Repository: https://github.com/Gsj0/test-data-generator
- Tags: #QA #TestData #Testing #JavaScript
