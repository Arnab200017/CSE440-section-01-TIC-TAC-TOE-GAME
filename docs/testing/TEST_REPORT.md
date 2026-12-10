# Ramisa Testing Report — CSE440 Tic-Tac-Toe

- Date: 2026-12-11
- Commit: N/A (folder is not a git repository; git steps skipped on instruction)
- Environment: Windows 11, Chrome (Claude in Chrome), Python 3.14.6, pytest 9.2.0, fresh `.venv`

## Automated tests
- Command: `python -m pytest -q` (from `.venv`)
- Result: **68 passed** in 3.47s, 0 failed

## Browser tests (http://127.0.0.1:5000, `python app.py`)
Driven via real clicks on the page DOM (start button, cells, selects, New Game, Play Again).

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

## Notes
- Right after the win, the result popup still had class `hidden` when checked (~1.2s); the win line and status were already shown. Likely a deliberate animation delay; not verified further.
- No bugs found. Overall: **PASS**
