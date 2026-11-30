
from statistics import mean
from time import perf_counter

from game.ai_engine import get_best_move


# Predefined benchmark scenarios.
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
    ],
    "Winning Opportunity": [
        "O", "O", "",
        "X", "X", "",
        "", "", ""
    ],
    "Defensive Position": [
        "X", "X", "",
        "O", "", "",
        "", "O", ""
    ]
}

TEST_DEPTHS = (1, 3, 5, 7, 9)


def benchmark_algorithm(board, algorithm, repetitions=5, max_depth=None):
    """Return average time and search statistics for one algorithm."""

    if isinstance(repetitions, bool) or not isinstance(repetitions, int):
        raise ValueError("Repetitions must be a positive integer.")

    if repetitions < 1:
        raise ValueError("Repetitions must be a positive integer.")

    # Warm-up execution.
    get_best_move(
        board.copy(),
        algorithm,
        max_depth=max_depth
    )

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


def calculate_performance(minimax_result, alpha_result):
    """Calculate node reduction and execution-time improvement."""

    minimax_nodes = minimax_result["nodes_explored"]
    alpha_nodes = alpha_result["nodes_explored"]

    minimax_time = minimax_result["average_time_ms"]
    alpha_time = alpha_result["average_time_ms"]

    nodes_saved_percent = (
        ((minimax_nodes - alpha_nodes) / minimax_nodes) * 100
        if minimax_nodes else 0.0
    )

    time_saved_percent = (
        ((minimax_time - alpha_time) / minimax_time) * 100
        if minimax_time > 0 else 0.0
    )

    speedup = (
        minimax_time / alpha_time
        if alpha_time > 0 else 0.0
    )

    return {
        "nodes_saved_percent": nodes_saved_percent,
        "time_saved_percent": time_saved_percent,
        "speedup": speedup
    }


def run_benchmarks(repetitions=5, depths=TEST_DEPTHS):
    """Compare Minimax and Alpha-Beta at several search depths."""

    print("\nAI ALGORITHM PERFORMANCE COMPARISON")
    print("=" * 120)

    print(
        f"{'Board':<23} {'Depth':>5} {'Algorithm':<12} "
        f"{'Move':>5} {'Score':>8} {'Nodes':>10} "
        f"{'Avg ms':>12} {'Nodes Saved':>13} "
        f"{'Time Saved':>13} {'Speedup':>10}"
    )

    print("-" * 120)

    for board_name, board in test_boards.items():

        for depth in depths:

            minimax_result = benchmark_algorithm(
                board,
                "minimax",
                repetitions=repetitions,
                max_depth=depth
            )

            alpha_result = benchmark_algorithm(
                board,
                "alpha_beta",
                repetitions=repetitions,
                max_depth=depth
            )

            performance = calculate_performance(
                minimax_result,
                alpha_result
            )

            if minimax_result["score"] != alpha_result["score"]:
                raise AssertionError(
                    f"Score mismatch for {board_name} at depth {depth}."
                )

            if minimax_result["move"] != alpha_result["move"]:
                raise AssertionError(
                    f"Move mismatch for {board_name} at depth {depth}."
                )

            for algorithm, result in (
                ("minimax", minimax_result),
                ("alpha_beta", alpha_result)
            ):

                if algorithm == "minimax":
                    nodes_saved = "-"
                    time_saved = "-"
                    speedup = "-"
                else:
                    nodes_saved = (
                        f"{performance['nodes_saved_percent']:.2f}%"
                    )

                    time_saved = (
                        f"{performance['time_saved_percent']:.2f}%"
                    )

                    speedup = (
                        f"{performance['speedup']:.2f}x"
                    )

                print(
                    f"{board_name:<23} {depth:>5} "
                    f"{algorithm:<12} {str(result['move']):>5} "
                    f"{result['score']:>8.2f} "
                    f"{result['nodes_explored']:>10} "
                    f"{result['average_time_ms']:>12.4f} "
                    f"{nodes_saved:>13} "
                    f"{time_saved:>13} "
                    f"{speedup:>10}"
                )

        print("-" * 120)


if __name__ == "__main__":
    run_benchmarks()
