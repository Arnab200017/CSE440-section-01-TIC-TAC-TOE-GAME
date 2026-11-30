
import pytest

from benchmark import benchmark_algorithm, calculate_performance
from game.game_logic import create_board


TEST_BOARD = [
    "X", "O", "X",
    "", "O", "",
    "X", "", ""
]


@pytest.mark.parametrize("algorithm", ["minimax", "alpha_beta"])
def test_benchmark_returns_all_measurements(algorithm):
    result = benchmark_algorithm(
        TEST_BOARD.copy(),
        algorithm,
        max_depth=3,
        repetitions=2
    )

    assert result["average_time_ms"] >= 0
    assert result["move"] in range(9)
    assert result["score"] is not None
    assert result["nodes_explored"] > 0


def test_benchmark_does_not_modify_original_board():
    original_board = TEST_BOARD.copy()

    benchmark_algorithm(
        TEST_BOARD,
        "alpha_beta",
        max_depth=3,
        repetitions=2
    )

    assert TEST_BOARD == original_board


def test_benchmark_rejects_unknown_algorithm():
    with pytest.raises(ValueError):
        benchmark_algorithm(
            TEST_BOARD.copy(),
            "unknown",
            max_depth=3,
            repetitions=1
        )


@pytest.mark.parametrize(
    "bad_repetitions",
    [0, -1, 1.5, True]
)
def test_benchmark_rejects_invalid_repetitions(bad_repetitions):
    with pytest.raises(ValueError):
        benchmark_algorithm(
            TEST_BOARD.copy(),
            "minimax",
            max_depth=2,
            repetitions=bad_repetitions
        )


# --------------------------------------------------
# Additional tests: Performance calculations
# --------------------------------------------------

def test_calculate_performance():
    minimax_result = {
        "nodes_explored": 1000,
        "average_time_ms": 10.0
    }

    alpha_result = {
        "nodes_explored": 250,
        "average_time_ms": 5.0
    }

    result = calculate_performance(
        minimax_result,
        alpha_result
    )

    assert result["nodes_saved_percent"] == 75.0
    assert result["time_saved_percent"] == 50.0
    assert result["speedup"] == 2.0


def test_calculate_performance_without_node_reduction():
    minimax_result = {
        "nodes_explored": 100,
        "average_time_ms": 10.0
    }

    alpha_result = {
        "nodes_explored": 100,
        "average_time_ms": 10.0
    }

    result = calculate_performance(
        minimax_result,
        alpha_result
    )

    assert result["nodes_saved_percent"] == 0.0
    assert result["time_saved_percent"] == 0.0
    assert result["speedup"] == 1.0


def test_benchmark_works_with_empty_board():
    board = create_board()

    result = benchmark_algorithm(
        board,
        "alpha_beta",
        max_depth=3,
        repetitions=2
    )

    assert result["move"] in range(9)
    assert result["nodes_explored"] > 0
