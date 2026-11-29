from statistics import mean
from time import perf_counter

from game.ai_engine import get_best_move


# Each board is tested at the same search depths by both algorithms.
test_boards = {
    "Opening Position": [
        "X", "", "",
        "", "", "",
        "", "", ""
    ],
    "Mid Game": [
        "X", "O", "X",
        "", "", "O",
        "X", "", ""
    ],
    "Blocking Move": [
        "X", "X", "",
        "O", "", "",
        "", "", ""
    ]
}

TEST_DEPTHS = (1, 3, 5, 7, 9)


def benchmark_algorithm(board, algorithm, repetitions=5, max_depth=None):
    """Return average time and search statistics for one algorithm."""

    if isinstance(repetitions, bool) or not isinstance(repetitions, int):
        raise ValueError("Repetitions must be a positive integer.")
    if repetitions < 1:
        raise ValueError("Repetitions must be a positive integer.")

    # Warm up before measuring.
    get_best_move(board.copy(), algorithm, max_depth=max_depth)

    execution_times = []
    final_stats = {}
    move = None

    for _ in range(repetitions):
        stats = {}
        board_copy = board.copy()

        start_time = perf_counter()
        move = get_best_move(
            board_copy,
            algorithm,
            max_depth=max_depth,
            stats=stats
        )
        end_time = perf_counter()

        execution_times.append(end_time - start_time)
        final_stats = stats

    return {
        "move": move,
        "score": final_stats.get("best_score"),
        "nodes_explored": final_stats.get("nodes_explored", 0),
        "average_time_ms": mean(execution_times) * 1000
    }


def run_benchmarks(repetitions=5, depths=TEST_DEPTHS):
    """Compare Minimax and Alpha-Beta at several search depths."""

    print(
        f"{'Board':<17} {'Depth':>5} {'Algorithm':<12} "
        f"{'Move':>5} {'Score':>8} {'Nodes':>10} "
        f"{'Avg ms':>12} {'Nodes saved':>13}"
    )
    print("-" * 91)

    for board_name, board in test_boards.items():
        for depth in depths:
            minimax_result = benchmark_algorithm(
                board, "minimax", repetitions=repetitions, max_depth=depth
            )
            alpha_result = benchmark_algorithm(
                board, "alpha_beta", repetitions=repetitions, max_depth=depth
            )

            if minimax_result["nodes_explored"]:
                saved_percent = (
                    (minimax_result["nodes_explored"]
                     - alpha_result["nodes_explored"])
                    / minimax_result["nodes_explored"]
                ) * 100
            else:
                saved_percent = 0.0

            for algorithm, result, saved in (
                ("minimax", minimax_result, "-"),
                ("alpha_beta", alpha_result, f"{saved_percent:.2f}%")
            ):
                print(
                    f"{board_name:<17} {depth:>5} "
                    f"{algorithm:<12} {str(result['move']):>5} "
                    f"{result['score']:>8.2f} "
                    f"{result['nodes_explored']:>10} "
                    f"{result['average_time_ms']:>12.4f} "
                    f"{saved:>13}"
                )

            if minimax_result["score"] != alpha_result["score"]:
                raise AssertionError(
                    f"Score mismatch for {board_name} at depth {depth}."
                )

            if minimax_result["move"] != alpha_result["move"]:
                raise AssertionError(
                    f"Move mismatch for {board_name} at depth {depth}."
                )


if __name__ == "__main__":
    run_benchmarks()