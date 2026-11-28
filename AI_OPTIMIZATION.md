

\# AI Optimization – Tic-Tac-Toe



\## Overview



This document describes my contribution to the CSE440 Tic-Tac-Toe project, focusing specifically on Artificial Intelligence optimization.



The main objective of my contribution was to implement and compare two game-tree search algorithms: Minimax and Minimax with Alpha-Beta Pruning.



\## 1. Minimax Algorithm



Minimax is used to determine the best possible move by exploring future game states.



My implementation:

\- Evaluates possible game outcomes.

\- Maximizes the AI's score.

\- Minimizes the opponent's score.

\- Prioritizes winning sooner and delaying losses.

\- Handles winning, losing, and draw conditions.



The AI plays as `O`, while the human opponent plays as `X`.



\## 2. Alpha-Beta Pruning



Alpha-Beta Pruning is an optimization of the Minimax algorithm.



My implementation:

\- Maintains alpha and beta values.

\- Eliminates unnecessary branches from the search tree.

\- Stops exploring branches when they cannot improve the final decision.

\- Preserves the optimal move selection.



The purpose is to reduce unnecessary computation and improve search efficiency.



\## 3. AI Performance Benchmarking



I implemented `benchmark.py` to compare the performance of Minimax and Alpha-Beta Pruning.



Three board situations are used:



1\. Empty Board

2\. Mid Game

3\. Blocking Move



The benchmarking process:

\- Performs a warm-up execution.

\- Runs each algorithm five times.

\- Measures execution time using Python's `perf\_counter`.

\- Calculates median execution time.

\- Reports execution time in milliseconds.

\- Displays the selected move.

\- Calculates the speedup of Alpha-Beta Pruning compared with Minimax.



The speedup is calculated using:



`Speedup = Minimax Time / Alpha-Beta Time`



\## 4. Automated Testing



I added AI-related tests to verify the correctness of the algorithms.



\### AI Tests – `tests/test\_ai.py`



\- AI selects an immediate winning move.

\- AI blocks an opponent's winning move.

\- AI selects a valid move.

\- AI does not modify the original board.

\- AI returns `None` when the game has already ended.

\- AI returns `None` when the board is full.

\- AI rejects unknown algorithm names.



\### Benchmark Tests – `tests/test\_benchmark.py`



\- Both algorithms return valid benchmarking results.

\- Benchmarking does not modify the original board.

\- Unknown algorithms raise an appropriate error.



\## 5. Files Associated With My Contribution



| File | Description |

|---|---|

| `game/ai\_engine.py` | Minimax and Alpha-Beta Pruning implementation |

| `benchmark.py` | AI performance comparison |

| `tests/test\_ai.py` | AI algorithm tests |

| `tests/test\_benchmark.py` | Benchmarking tests |



\## 6. Running the Benchmark



From the project directory, run:



```bash

python benchmark.py

```



The program displays the execution time, selected move, and speedup for both algorithms across the three test boards.



\## 7. Running AI Tests



Run the AI-related tests using:



```bash

python -m pytest tests/test\_ai.py tests/test\_benchmark.py -v

```



\## Conclusion



My contribution focuses on improving the Tic-Tac-Toe AI through Minimax and Alpha-Beta Pruning, evaluating their performance through benchmarking, and verifying their correctness through automated tests.



The work demonstrates how Alpha-Beta Pruning can optimize game-tree search while maintaining optimal decision-making.



