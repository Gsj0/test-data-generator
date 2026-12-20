# Generator check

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
