# Generator check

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
