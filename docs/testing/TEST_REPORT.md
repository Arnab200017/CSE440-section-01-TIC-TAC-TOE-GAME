# Ramisa Testing Report — CSE440 Tic-Tac-Toe

- Date: 2026-12-11
- Commit tested: `51d50cb5d72efb8730dac37e9713e575fed5b04f` (`main`, "Merge pull request #12 from Arnab200017/chore/final-submission-layout")
- Environment: Windows 11, Chrome, Python 3.14.6, pytest 9.2.0, fresh `.venv`

## Which code was tested
- The first run used a downloaded copy of the project (not a git checkout, so no hash could be read from it).
- That copy was compared with a fresh clone of `main` at the commit above: all files are identical except line endings (CRLF vs LF).
- To record an exact hash, pytest and the popup check were re-run from the git checkout of `51d50cb` (`git rev-parse HEAD` = hash above). Results below are from that checkout unless marked.
- The hash of the commit that adds this report is not the tested code and is not used here.

## Automated tests
- Command: `python -m pytest -q` (from `.venv`)
- Result: **68 passed** in 2.60s, 0 failed (first run on the downloaded copy: 68 passed in 3.47s)
- Full terminal output: [pytest_output.txt](pytest_output.txt)

```
$ python -m pytest -q
....................................................................     [100%]
68 passed in 2.60s
```

## Browser tests (http://127.0.0.1:5000, `python app.py`)
Driven in Chrome via real clicks on the page (start button, cells, selects, New Game, Play Again). Run on the downloaded copy (identical code, see above).

| Test | Result | Observed |
|---|---|---|
| Start & restart | PASS | Welcome → Start; board empty, status "Your Turn" |
| AI: Minimax | PASS | X at 0 → O replied at 4, board updated |
| AI: Alpha-Beta | PASS | X at 0 → O at 4; X at 8 → O at 1; game continued |
| Two players | PASS | X then "Player 2's Turn"; clicking occupied cell 0 again did not change it |
| Win (0,3,1,4,2) | PASS | X row 0-1-2, "Player 1 Wins!", win line shown, "Congratulations!" |
| Draw (0,1,2,4,3,5,7,6,8) | PASS | Board full, "It's a Draw!", result popup shown |
| Move after win/draw | PASS | Extra click added no mark |
| New game after finish | PASS | Play Again / New Game gave empty board, Player 1's turn |

## Observations
- Result popup delay (re-checked with a longer wait, on the checkout of `51d50cb`): after the winning move the popup appeared at **1528 ms**; after the final draw move at **926 ms**. Until then it is hidden while the win line / status draw.
- This matches the intentional delays in `static/js/script.js` (`setTimeout(showResult, 1500)` for a win, `900` for a draw). It is normal animation, not a bug. My earlier note (popup still hidden at ~1.2 s) was only because I checked before the 1.5 s delay finished.
- Browser console/terminal errors were not captured. Only Chrome was tested (no Firefox/Safari).
- No screenshots attached: no test failed, so there is no bug evidence to show.

## Result
No bugs found. Overall: **PASS**
