
# AI Optimization – Minimax and Alpha-Beta Pruning

## 1. Overview

This document describes my individual contribution to the CSE440 Tic-Tac-Toe Game project.

My assigned contribution focuses on the AI engine, search optimization, algorithm benchmarking, performance comparison, and automated testing.

I implemented and evaluated two game-search algorithms:

1. **Minimax Algorithm**
2. **Minimax with Alpha-Beta Pruning**

The main objective was to build an AI that makes intelligent decisions while reducing unnecessary search operations and improving execution efficiency.

---

## 2. My Contribution

My work includes the following:

- Implemented the Minimax algorithm.
- Implemented Minimax with Alpha-Beta Pruning.
- Developed a board evaluation function.
- Added configurable search depth.
- Implemented search-node counting.
- Ensured that the original game board is preserved during AI calculations.
- Implemented best-move selection for the AI player.
- Developed a benchmarking system to compare both algorithms.
- Added performance measurements, including execution time and explored nodes.
- Created automated tests for AI functionality and benchmarking.

### Files I Worked On

| File | Responsibility |
|---|---|
| `game/ai_engine.py` | AI algorithms, board evaluation, search depth, and move selection |
| `benchmark.py` | Performance benchmarking and algorithm comparison |
| `tests/test_ai.py` | Automated tests for AI algorithms |
| `tests/test_benchmark.py` | Automated tests for benchmarking functionality |

---

## 3. Minimax Algorithm

I implemented the Minimax algorithm to help the AI select the best possible move by considering future game states.

The algorithm explores possible moves recursively and evaluates the resulting board positions.

In this project:

- The AI plays as `O`.
- The human player plays as `X`.
- The AI acts as the maximizing player.
- The human acts as the minimizing player.

The algorithm evaluates possible future moves and selects the move that provides the best outcome for the AI, assuming both players make optimal decisions.

### Minimax Features

- Recursive game-tree exploration.
- Maximizing and minimizing player logic.
- Terminal-state detection.
- Configurable search depth.
- Search-node counting.
- Board-state restoration after each simulated move.

---

## 4. Alpha-Beta Pruning

I implemented Alpha-Beta Pruning as an optimized version of Minimax.

Alpha-Beta Pruning reduces unnecessary search operations by avoiding branches that cannot influence the final decision.

It uses two values:

- **Alpha:** The best value currently guaranteed to the maximizing player.
- **Beta:** The best value currently guaranteed to the minimizing player.

When `beta <= alpha`, the algorithm stops exploring the remaining branches because they cannot improve the final decision.

### Benefits

- Reduces unnecessary node exploration.
- Improves search efficiency.
- Can produce the same optimal move as Minimax while examining fewer nodes.
- Reduces execution time in many tested positions.

The benchmarking results demonstrate the performance difference between the two algorithms.

---

## 5. Board Evaluation Function

I implemented the `evaluate_board()` function to evaluate the current game state from the AI's perspective.

The evaluation function considers:

- Whether the AI has won.
- Whether the human player has won.
- Whether the game is a draw.
- Whether either player has an open winning line.

### Evaluation Scores

| Board Condition | Score |
|---|---:|
| AI (`O`) wins | `10 - depth` |
| Human (`X`) wins | `depth - 10` |
| Draw | `0` |

The depth adjustment encourages the AI to prefer winning sooner and, when losing is unavoidable, to delay the loss.

### Heuristic Evaluation

For non-terminal board positions, the function evaluates the eight possible winning lines:

- Three rows.
- Three columns.
- Two diagonals.

It rewards open lines containing AI marks and penalizes open lines containing human marks.

The heuristic adjustment is:

- `+0.1` for each AI mark in an open AI-only line.
- `-0.1` for each human mark in an open human-only line.

This helps the AI evaluate non-terminal positions when a search-depth limit is reached.

---

## 6. Configurable Search Depth

I implemented configurable search depth for both Minimax and Alpha-Beta Pruning.

The `max_depth` parameter controls how many moves ahead the algorithms search from the current board position.

Two modes are supported:

- **Limited-depth search:** Stops searching when the specified depth is reached.
- **Unlimited-depth search:** Continues until a terminal game state is reached.

The implementation validates the depth parameter and rejects invalid values, including:

- Zero.
- Negative numbers.
- Floating-point values.
- Boolean values.

This feature allows the algorithms to be tested at different search depths and makes performance comparison easier.

---

## 7. Search Statistics

I added search statistics to measure the work performed by each algorithm.

The implementation tracks:

- `nodes_explored`: Number of search nodes examined.
- `best_score`: Evaluation score of the selected move.

These statistics are used by the benchmarking system to compare the efficiency of Minimax and Alpha-Beta Pruning.

The number of explored nodes is particularly useful for demonstrating how much unnecessary search Alpha-Beta Pruning avoids.

---

## 8. Board-State Preservation

During recursive search, the algorithms temporarily place marks on the board to simulate possible moves.

I used `try/finally` blocks to ensure that every simulated move is undone, even if the recursive operation encounters an exception.

This ensures that:

- The original board is not permanently modified.
- Simulated moves are properly restored.
- Both algorithms can safely evaluate possible game states.

Automated tests verify that the original board remains unchanged after AI calculations.

---

## 9. Best-Move Selection

I implemented the `get_best_move()` function as the main interface for selecting an AI move.

It supports two algorithm options:

- `minimax`
- `alpha_beta`

The function:

1. Checks the selected algorithm.
2. Validates the search-depth parameter.
3. Initializes the search statistics.
4. Checks whether the game is already over.
5. Evaluates available moves using the selected algorithm.
6. Selects the move with the highest score.
7. Stores the selected move's evaluation score in the statistics.

The function returns `None` if the board already contains a winner or is a draw.

The default algorithm is `alpha_beta`.

---

## 10. AI Benchmarking System

I created `benchmark.py` to compare the performance of Minimax and Alpha-Beta Pruning.

The benchmarking system evaluates both algorithms using the same board positions and search depths.

### Test Board Scenarios

The benchmark includes five scenarios:

1. **Opening Position** – Evaluates algorithm performance from an early game position.
2. **Mid Game** – Evaluates performance from a partially completed game.
3. **Blocking Move** – Tests a position where the AI needs to prevent the opponent from winning.
4. **Winning Opportunity** – Tests a position where the AI has an opportunity to win.
5. **Defensive Position** – Tests a position requiring defensive decision-making.

### Search Depths

The benchmark evaluates the following depths:

`1, 3, 5, 7, 9`

### Benchmark Measurements

The benchmarking system measures:

| Measurement | Description |
|---|---|
| Move | Selected move returned by the algorithm |
| Score | Evaluation score of the selected move |
| Nodes | Number of explored search nodes |
| Average Time | Average execution time in milliseconds |
| Nodes Saved | Percentage of nodes avoided by Alpha-Beta Pruning |
| Time Saved | Percentage of execution time reduced |
| Speedup | Minimax execution time divided by Alpha-Beta execution time |

### Benchmarking Process

The benchmarking implementation:

1. Runs both algorithms on the same board position.
2. Performs a warm-up execution.
3. Repeats each benchmark to calculate average execution time.
4. Uses `perf_counter()` for timing measurements.
5. Uses a copy of the board to prevent modification of the original position.
6. Records the selected move, score, explored nodes, and execution time.
7. Calculates performance differences between the algorithms.
8. Checks that both algorithms return the same move and score for each tested board and depth.

The default benchmark uses five repetitions.

---

## 11. Benchmark Results

I ran the updated benchmark using five board scenarios and five search depths.

The benchmark output includes node counts, average execution time, percentage of nodes saved, time saved, and speedup.

### Depth 9 Performance Comparison

The following table summarizes the depth 9 results from my latest benchmark run.

| Board Scenario | Minimax Nodes | Alpha-Beta Nodes | Nodes Saved |
|---|---:|---:|---:|
| Opening Position | 59,704 | 6,304 | 89.44% |
| Mid Game | 34 | 24 | 29.41% |
| Blocking Move | 1,018 | 253 | 75.15% |
| Winning Opportunity | 156 | 64 | 58.97% |
| Defensive Position | 205 | 119 | 41.95% |

### Key Observations

**1. Opening Position**

Alpha-Beta Pruning reduced the number of explored nodes from 59,704 to 6,304, saving 89.44%.

**2. Mid Game**

The algorithm reduced explored nodes from 34 to 24, saving 29.41%.

**3. Blocking Move**

Alpha-Beta Pruning reduced explored nodes from 1,018 to 253, saving 75.15%.

**4. Winning Opportunity**

The algorithm reduced explored nodes from 156 to 64, saving 58.97%.

**5. Defensive Position**

The algorithm reduced explored nodes from 205 to 119, saving 41.95%.

### Overall Observation

Across all five tested scenarios at depth 9, Alpha-Beta Pruning explored fewer nodes than Minimax.

The average node reduction across these five scenarios was approximately **58.98%**.

The largest improvement occurred in the Opening Position, where Alpha-Beta Pruning avoided 89.44% of the nodes explored by Minimax.

### Execution-Time Observations

The benchmark also measures average execution time and calculates speedup.

For example, at depth 9:

| Board Scenario | Minimax Time (ms) | Alpha-Beta Time (ms) | Speedup |
|---|---:|---:|---:|
| Opening Position | 221.2318 | 24.8563 | 8.90x |
| Mid Game | 0.2086 | 0.1081 | 1.93x |
| Blocking Move | 3.9089 | 1.0528 | 3.71x |
| Winning Opportunity | 1.2957 | 0.5880 | 2.20x |
| Defensive Position | 1.0795 | 0.5052 | 2.14x |

Execution-time measurements can vary between runs depending on system conditions. Therefore, the node-count comparison is also important when evaluating the algorithms' search efficiency.

---

## 12. Automated AI Tests

I developed and expanded `tests/test_ai.py` to verify the correctness of the AI algorithms.

The tests cover:

- Taking an available winning move.
- Blocking the opponent's winning move.
- Selecting a valid move.
- Preserving the original board.
- Returning `None` when a winner already exists.
- Returning `None` when the board is full.
- Rejecting unknown algorithm names.
- Comparing Minimax and Alpha-Beta results at different search depths.
- Verifying that Alpha-Beta explores fewer nodes on an empty board at depth 9.
- Rejecting invalid search-depth values.
- Testing AI win, human win, and draw evaluation.
- Testing heuristic rewards and penalties.
- Testing unlimited-depth search.
- Verifying that both algorithms agree when unlimited depth is used.

---

## 13. Automated Benchmark Tests

I also developed and expanded `tests/test_benchmark.py` to verify the benchmarking system.

The tests cover:

- Returning all required benchmark measurements.
- Testing both Minimax and Alpha-Beta.
- Preserving the original board.
- Rejecting unknown algorithm names.
- Rejecting invalid repetition values.
- Calculating performance improvements.
- Handling cases where node reduction does not occur.
- Running benchmarks with an empty board.

These tests help ensure that the benchmarking system produces valid measurements and handles different input conditions correctly.

---

## 14. How to Run My Work

Run the following commands from the project root directory.

### Run AI Tests

```powershell
py -m pytest tests/test_ai.py -v
```

### Run Benchmark Tests

```powershell
py -m pytest tests/test_benchmark.py -v
```

### Run Both Test Suites

```powershell
py -m pytest tests/test_ai.py tests/test_benchmark.py -v
```

### Run the Benchmark

```powershell
py benchmark.py
```

The benchmark prints the performance comparison table for both algorithms across all five board scenarios and five search depths.

---

## 15. Latest Test Results

I ran both AI and benchmark test suites together.

### Test Execution

```powershell
py -m pytest tests/test_ai.py tests/test_benchmark.py -v
```

### Result

```text
collected 43 items

43 passed in 4.97s
```

<details>
<summary>Test summary</summary>

| Test File | Result |
|---|---|
| `tests/test_ai.py` | 32 tests passed |
| `tests/test_benchmark.py` | 11 tests passed |
| **Total** | **43 tests passed** |

</details>

All 43 tests passed successfully in the latest recorded test run.

---

## 16. Technical Limitations and Considerations

- Minimax explores possible game-tree branches without pruning.
- Alpha-Beta Pruning improves search efficiency by skipping branches that cannot affect the final decision.
- The number of nodes explored depends on the board position, search depth, and move order.
- Execution time can vary between benchmark runs.
- The current heuristic evaluation uses open winning lines to estimate non-terminal positions when a depth limit is reached.
- The benchmark results represent the tested board positions and should not be interpreted as identical performance improvements for every possible game state.

---

## 17. Final Summary of My Contribution

My individual contribution focused on implementing and optimizing the Tic-Tac-Toe AI.

I implemented Minimax and Alpha-Beta Pruning, developed a board evaluation function, added configurable search depth and search statistics, and ensured that simulated moves do not modify the original board.

I also created a benchmarking system to compare both algorithms across five board scenarios and five search depths. The system measures explored nodes and execution time and calculates performance improvements.

Finally, I developed automated tests for the AI engine and benchmarking system.

### Final Verified Results

- Two AI search algorithms implemented.
- Five benchmark board scenarios.
- Five search depths tested.
- Performance measured using explored nodes and execution time.
- Both algorithms checked for matching moves and scores.
- 43 automated tests passed in the latest recorded test run.
- Alpha-Beta Pruning explored fewer nodes than Minimax in all five depth 9 benchmark scenarios.
- Approximately 58.98% average node reduction across the five depth 9 scenarios.

**My main contribution was implementing, testing, benchmarking, and comparing the AI algorithms, with a focus on improving search efficiency through Alpha-Beta Pruning.**
