
# AI Optimization: Minimax and Alpha-Beta Pruning

## 1. Overview

This document describes my individual contribution to the CSE440 Tic-Tac-Toe Game project.

My main responsibility was implementing and optimizing the Artificial Intelligence (AI) decision-making system. I worked on two game-search algorithms, Minimax and Alpha-Beta Pruning, and developed a benchmarking system to compare their performance.

I also expanded the automated test coverage to verify the correctness, reliability, and performance-related behavior of the AI algorithms and benchmarking functionality.

The main objective of my contribution was to:

- Implement an AI opponent that can make intelligent decisions.
- Implement Minimax to evaluate possible future game outcomes.
- Optimize the search process using Alpha-Beta Pruning.
- Support configurable search depths.
- Evaluate board positions using terminal-state scoring and a heuristic evaluation function.
- Measure the number of search nodes explored by each algorithm.
- Compare execution time and search efficiency.
- Verify that both algorithms produce consistent decisions.
- Test important AI and benchmarking scenarios.

---

## 2. Files Included in My Contribution

The following files contain my AI optimization work:

| File | Responsibility |
|---|---|
| `game/ai_engine.py` | Implementation of Minimax, Alpha-Beta Pruning, board evaluation, search-depth control, and search statistics. |
| `benchmark.py` | Benchmarking system for comparing Minimax and Alpha-Beta Pruning. |
| `tests/test_ai.py` | Automated tests for AI decision-making, algorithm consistency, search depth, and board-state preservation. |
| `tests/test_benchmark.py` | Automated tests for benchmark measurements, input validation, and board-state preservation. |

### File Responsibilities

#### `game/ai_engine.py`

This file contains the main AI decision-making logic.

It includes:
- Board evaluation.
- Minimax algorithm.
- Minimax with Alpha-Beta Pruning.
- Recursive search.
- Configurable search depth.
- Node counting.
- Best-move selection.
- Input validation.

#### `benchmark.py`

This file measures and compares the performance of both AI algorithms.

It includes:
- Predefined test-board scenarios.
- Multiple search depths.
- Repeated benchmark executions.
- Average execution-time calculation.
- Search-node counting.
- Node-reduction percentage calculation.
- Result consistency checks.

#### `tests/test_ai.py`

This file verifies the correctness and behavior of the AI engine.

It tests:
- Winning moves.
- Blocking moves.
- Valid move selection.
- Board preservation.
- Completed-game handling.
- Algorithm consistency.
- Search-depth validation.
- Search-node comparisons.

#### `tests/test_benchmark.py`

This file verifies the benchmarking functionality.

It tests:
- Benchmark result structure.
- Execution-time measurement.
- Move and score reporting.
- Node statistics.
- Board preservation.
- Invalid algorithm handling.
- Invalid repetition-count handling.

---

## 3. Minimax Algorithm Implementation

I implemented the Minimax algorithm to allow the AI to make decisions by considering possible future moves.

Minimax is a recursive game-tree search algorithm used in two-player, turn-based games.

In this project:

- `O` represents the AI.
- `X` represents the human player.
- The AI tries to maximize its score.
- The human player is assumed to minimize the AI's score.

### How Minimax Works

1. The AI considers each available move.
2. It temporarily places `O` on the selected position.
3. The algorithm recursively explores the opponent's possible moves.
4. It continues exploring alternating turns.
5. The AI selects the move that produces the highest evaluated score, assuming the opponent also makes optimal decisions.

### Maximizing and Minimizing

When it is the AI's turn:

- The algorithm selects the maximum available score.
- The AI attempts to reach a winning position.

When it is the human player's turn:

- The algorithm selects the minimum available score.
- It assumes the opponent will choose the move that is least favorable to the AI.

### Recursive Search

The Minimax implementation uses recursion to explore the game tree.

The algorithm continues until:
- A player wins.
- The game ends in a draw.
- The configured search-depth limit is reached.

If no search-depth limit is provided, the algorithm searches until a terminal game state is reached.

### Purpose

The Minimax implementation provides the baseline algorithm used to evaluate the performance improvement achieved by Alpha-Beta Pruning.

---

## 4. Alpha-Beta Pruning Implementation

I implemented Alpha-Beta Pruning as an optimized version of the Minimax algorithm.

Alpha-Beta Pruning reduces unnecessary game-tree exploration by eliminating branches that cannot influence the final decision.

It produces the same Minimax decision under the same search conditions, while potentially exploring fewer nodes.

### Alpha and Beta Values

The algorithm maintains two values:

**Alpha:**
- Represents the best score that the maximizing player can guarantee so far.
- It is updated when the AI finds a better move.

**Beta:**
- Represents the best score that the minimizing player can guarantee so far.
- It is updated when the opponent finds a better move from the AI's perspective.

### Pruning Condition

The implementation uses:

`beta <= alpha`

When this condition becomes true, the algorithm stops exploring the remaining branches of the current search path.

Those branches cannot improve the decision already available to the players.

### Performance Benefit

Without pruning, Minimax explores all possible nodes within the search limit.

With Alpha-Beta Pruning, unnecessary branches can be skipped.

This reduces:
- The number of explored nodes.
- Unnecessary recursive calls.
- The amount of search work required.

### Important Correctness Property

Both algorithms use the same board evaluation function and move ordering.

The benchmark also checks that:
- Both algorithms return the same best score.
- Both algorithms select the same move.

This helps verify that the optimization improves search efficiency without changing the decision.

---

## 5. Board Evaluation Function

I implemented the `evaluate_board()` function to calculate how favorable a board position is for the AI.

The evaluation considers terminal game outcomes and potential winning lines.

### Terminal-State Scoring

The scoring system is:

| Game Outcome | Score |
|---|---:|
| AI (`O`) wins | `10 - depth` |
| Human (`X`) wins | `depth - 10` |
| Draw | `0` |

### Why Depth Is Included

Depth is used to encourage the AI to:

- Prefer winning sooner.
- Prefer delaying a loss when a loss cannot be avoided.

For example, an AI win at a smaller search depth receives a higher score than an AI win at a larger depth.

Similarly, a later unavoidable loss receives a less negative score than an earlier loss.

### Heuristic Evaluation

When the search-depth limit is reached before the game finishes, the algorithm uses a heuristic evaluation.

The heuristic examines the eight possible winning lines:

- Three horizontal lines.
- Three vertical lines.
- Two diagonal lines.

For each line:

- If the line contains no `X`, the AI receives a small positive score based on the number of `O` marks.
- If the line contains no `O`, the AI receives a small negative score based on the number of `X` marks.
- Lines containing both players' marks do not contribute to the heuristic score.

The implementation uses a weight of `0.1` per relevant mark.

This provides a basic evaluation of potential winning opportunities when the search is limited.

**Note:** This is a rule-based heuristic, not a machine-learning model.

---

## 6. Configurable Search Depth

I implemented configurable search depth so that the AI algorithms can operate at different levels of search complexity.

The main function supports:

`get_best_move(board, algorithm="alpha_beta", max_depth=None, stats=None)`

### Search-Depth Behavior

| Setting | Behavior |
|---|---|
| `max_depth=1` | Searches one move ahead from the current board. |
| `max_depth=3` | Searches up to three moves ahead. |
| `max_depth=5` | Searches up to five moves ahead. |
| `max_depth=7` | Searches up to seven moves ahead. |
| `max_depth=9` | Searches up to nine moves ahead. |
| `max_depth=None` | Searches until a terminal game state is reached. |

The search depth counts moves explored from the current board.

### Input Validation

The implementation rejects invalid maximum-depth values.

It raises a `ValueError` for:
- Zero.
- Negative values.
- Floating-point values.
- Boolean values.

This prevents invalid search configurations.

---

## 7. Search Statistics and Node Counting

I implemented search statistics to measure the amount of work performed by each algorithm.

The `_count_node()` helper function tracks the number of visited search nodes.

The statistics dictionary records:

| Statistic | Description |
|---|---|
| `nodes_explored` | Number of search nodes visited by the algorithm. |
| `best_score` | Evaluated score of the selected best move. |

### Why Node Counting Matters

Execution time can vary depending on the computer and current system load.

Node counting provides another way to compare the algorithms.

By comparing the number of visited nodes, it is possible to measure how much unnecessary search work Alpha-Beta Pruning eliminates.

Both algorithms use the same statistics interface, making their results easier to compare.

---

## 8. Board-State Preservation

An important part of the AI implementation is ensuring that the search algorithms do not permanently modify the original game board.

During recursive search:

1. A move is temporarily placed on the board.
2. The algorithm evaluates the resulting position.
3. The temporary move is removed.
4. The search continues with the next possible move.

The implementation uses `try/finally` blocks to restore board positions.

This ensures that the board is restored even if an exception occurs during recursive evaluation.

The benchmark also uses board copies for measured executions.

This prevents one benchmark execution from affecting another.

---

## 9. Best-Move Selection

I implemented the `get_best_move()` function as the common interface for both algorithms.

It supports:

- Minimax using `algorithm="minimax"`.
- Alpha-Beta Pruning using `algorithm="alpha_beta"`.

The default algorithm is Alpha-Beta Pruning.

The function:

1. Validates the selected algorithm.
2. Validates the configured search depth.
3. Initializes statistics when requested.
4. Checks whether the game has already finished.
5. Evaluates all available AI moves.
6. Selects the move with the highest score.
7. Stores the best score and returns the selected move.

If the game is already won or drawn, the function returns `None`.

When multiple moves have the same score, the first move in the available-move order is retained.

This gives both algorithms consistent tie-breaking behavior.

---

## 10. AI Benchmarking System

I developed `benchmark.py` to compare the performance of Minimax and Alpha-Beta Pruning.

The benchmarking system measures both execution time and search efficiency.

### Benchmark Scenarios

Three predefined board positions are used.

#### 1. Opening Position

Tests the algorithms on an early-game board containing one human move.

#### 2. Mid Game

Tests the algorithms on a partially completed board containing moves from both players.

#### 3. Blocking Move

Tests the algorithms on a board where the AI must respond to an immediate human winning threat.

### Search Depths

The benchmark evaluates both algorithms at:

`1, 3, 5, 7, 9`

Using multiple depths helps demonstrate how the algorithms behave as the search space increases.

### Repetitions

The benchmark performs five repetitions by default for each algorithm and board-depth combination.

A warm-up execution is performed before measuring execution time.

### Execution-Time Measurement

The benchmark uses Python's `perf_counter()` function.

The measured execution times are converted into milliseconds.

The average execution time is calculated using:

`average_time_ms = mean(execution_times) * 1000`

### Benchmark Measurements

For each algorithm, the benchmark records:

- Selected move.
- Best score.
- Number of explored nodes.
- Average execution time in milliseconds.

### Nodes Saved Percentage

The benchmark calculates the percentage of nodes saved by Alpha-Beta Pruning using:

`((Minimax nodes - Alpha-Beta nodes) / Minimax nodes) * 100`

A higher percentage means Alpha-Beta Pruning avoided more search-node visits compared with Minimax for that particular test.

### Correctness Verification

After each comparison, the benchmark checks whether both algorithms return:

- The same best score.
- The same selected move.

If either result differs, the benchmark raises an `AssertionError`.

This ensures that performance comparisons also include a basic correctness check.

---

## 11. Benchmark Results

The following node counts were obtained from a benchmark execution at search depth 9.

| Scenario | Minimax Nodes | Alpha-Beta Nodes | Nodes Saved |
|---|---:|---:|---:|
| Opening Position | 59,704 | 6,304 | 89.44% |
| Mid Game | 34 | 24 | 29.41% |
| Blocking Move | 1,018 | 253 | 75.15% |

### Result Analysis

**Opening Position**

Alpha-Beta Pruning reduced the number of explored nodes from 59,704 to 6,304.

This represents an 89.44% reduction.

This scenario demonstrates the significant benefit of pruning when the search tree is large.

**Mid Game**

The number of explored nodes decreased from 34 to 24.

This represents a 29.41% reduction.

The reduction is smaller because the tested board has fewer remaining possible moves.

**Blocking Move**

The number of explored nodes decreased from 1,018 to 253.

This represents a 75.15% reduction.

This demonstrates that Alpha-Beta Pruning can also provide substantial savings in tactical situations.

### Overall Observation

The benchmark demonstrates that Alpha-Beta Pruning can significantly reduce the number of search nodes compared with standard Minimax.

Both algorithms are checked for identical move and score results, while Alpha-Beta Pruning avoids unnecessary exploration.

The exact execution time and node counts can vary depending on the board, search depth, and execution environment.

---

## 12. Automated AI Tests

I expanded `tests/test_ai.py` to verify the behavior of both AI algorithms.

The test cases include:

| Test | Purpose |
|---|---|
| AI takes winning move | Checks whether the AI chooses an immediate winning move. |
| AI blocks human winning move | Checks whether the AI prevents an immediate opponent win. |
| AI finds a valid move | Checks whether the AI returns a valid board position. |
| Original board preservation | Verifies that AI search does not modify the original board. |
| Returns `None` after winner | Checks behavior when a player has already won. |
| Returns `None` on full board | Checks behavior when no moves remain. |
| Rejects unknown algorithm | Verifies algorithm-name validation. |
| Same move and score at depths 1–9 | Compares Minimax and Alpha-Beta decisions across search depths. |
| Alpha-Beta explores fewer nodes | Checks node reduction on an empty board at depth 9. |
| Rejects invalid depths | Verifies search-depth input validation. |

The tests use parameterization where appropriate to test both algorithms and multiple search-depth values.

### AI Test Result

Previously executed command:

`py -m pytest tests/test_ai.py -v`

Result:

`24 passed`

---

## 13. Automated Benchmark Tests

I also developed and expanded `tests/test_benchmark.py`.

The tests verify:

### Benchmark Result Measurements

Checks that the benchmark returns:
- Average execution time.
- Selected move.
- Best score.
- Number of explored nodes.

Both Minimax and Alpha-Beta Pruning are tested.

### Original Board Preservation

Checks that running the benchmark does not modify the original board.

### Unknown Algorithm Validation

Checks that an unsupported algorithm name raises a `ValueError`.

### Repetition Validation

Checks that invalid repetition values are rejected, including:
- Zero.
- Negative values.
- Floating-point values.
- Boolean values.

### Benchmark Test Result

Previously executed command:

`py -m pytest tests/test_benchmark.py -v`

Result:

`8 passed`

---

## 14. How to Run My Implementation

Run these commands from the project's root directory.

### Run the Benchmark

```powershell
py benchmark.py
```

This executes the benchmark using:
- Three predefined board scenarios.
- Five search depths.
- Minimax and Alpha-Beta Pruning.
- Five repetitions per algorithm by default.

### Run AI Tests

```powershell
py -m pytest tests/test_ai.py -v
```

### Run Benchmark Tests

```powershell
py -m pytest tests/test_benchmark.py -v
```

### Run Both Test Files Together

```powershell
py -m pytest tests/test_ai.py tests/test_benchmark.py -v
```

---

## 15. Technical Limitations and Scope

The implementation has the following characteristics:

- The AI uses rule-based game-tree search rather than machine learning.
- The heuristic evaluation is based on potential winning lines.
- The benchmark uses three predefined board scenarios.
- Benchmark timing is based on average execution time.
- The benchmark evaluates selected search depths from 1 to 9.
- The reported node reductions are specific to the tested board positions and search depths.
- Performance can vary depending on the board position and execution environment.

These limitations define the scope of the current AI optimization implementation.

---

## 16. Summary of My Individual Contribution

My contribution focused on the implementation, optimization, benchmarking, and testing of the Tic-Tac-Toe AI system.

I implemented:

1. A recursive Minimax algorithm for AI decision-making.
2. An optimized Minimax implementation using Alpha-Beta Pruning.
3. Terminal-state scoring and heuristic board evaluation.
4. Configurable search-depth support.
5. Search-node counting and best-score statistics.
6. Safe board restoration during recursive search.
7. A common best-move selection interface.
8. A benchmarking system comparing both algorithms.
9. Execution-time and node-reduction measurements.
10. Correctness checks comparing algorithm decisions.
11. Automated AI tests covering decision-making and validation.
12. Automated benchmark tests covering measurements and input validation.

### Main Achievement

The benchmarking results demonstrate that Alpha-Beta Pruning can substantially reduce search-node exploration while maintaining the same selected move and score as Minimax in the tested scenarios.

At depth 9, the Opening Position benchmark showed an 89.44% reduction in explored nodes.

This work provides both an AI decision-making implementation and a measurable comparison of search optimization techniques.

---

**End of AI Optimization Contribution Documentation**
