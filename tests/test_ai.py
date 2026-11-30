
import pytest

from game.ai_engine import evaluate_board, get_best_move
from game.game_logic import create_board


@pytest.mark.parametrize("algorithm", ["minimax", "alpha_beta"])
def test_ai_takes_winning_move(algorithm):
    board = [
        "O", "O", "",
        "X", "X", "",
        "", "", ""
    ]

    assert get_best_move(board, algorithm) == 2


@pytest.mark.parametrize("algorithm", ["minimax", "alpha_beta"])
def test_ai_blocks_human_winning_move(algorithm):
    board = [
        "X", "X", "",
        "O", "", "",
        "", "", ""
    ]

    assert get_best_move(board, algorithm) == 2


@pytest.mark.parametrize("algorithm", ["minimax", "alpha_beta"])
def test_ai_finds_a_valid_move(algorithm):
    move = get_best_move(create_board(), algorithm)

    assert move in range(9)


def test_ai_does_not_change_original_board():
    board = [
        "X", "", "",
        "", "O", "",
        "", "", ""
    ]
    original_board = board.copy()

    get_best_move(board)

    assert board == original_board


def test_ai_returns_none_after_winner():
    board = [
        "X", "X", "X",
        "O", "O", "",
        "", "", ""
    ]

    assert get_best_move(board) is None


def test_ai_returns_none_when_board_is_full():
    board = [
        "X", "O", "X",
        "X", "O", "O",
        "O", "X", "X"
    ]

    assert get_best_move(board) is None


def test_ai_rejects_unknown_algorithm():
    with pytest.raises(ValueError):
        get_best_move(create_board(), "unknown")


@pytest.mark.parametrize("depth", range(1, 10))
def test_algorithms_choose_same_move_and_score_at_each_depth(depth):
    board = [
        "X", "O", "X",
        "", "O", "",
        "X", "", ""
    ]
    original_board = board.copy()
    minimax_stats = {}
    alpha_stats = {}

    minimax_move = get_best_move(
        board, "minimax", max_depth=depth, stats=minimax_stats
    )

    alpha_move = get_best_move(
        board, "alpha_beta", max_depth=depth, stats=alpha_stats
    )

    assert minimax_move == alpha_move
    assert minimax_stats["best_score"] == alpha_stats["best_score"]
    assert minimax_stats["nodes_explored"] >= alpha_stats["nodes_explored"]
    assert board == original_board


def test_alpha_beta_explores_fewer_nodes_on_empty_board():
    minimax_stats = {}
    alpha_stats = {}
    board = create_board()

    get_best_move(board, "minimax", max_depth=9, stats=minimax_stats)
    get_best_move(board, "alpha_beta", max_depth=9, stats=alpha_stats)

    assert alpha_stats["nodes_explored"] < minimax_stats["nodes_explored"]


@pytest.mark.parametrize("bad_depth", [0, -1, 1.5, True])
def test_ai_rejects_invalid_depth(bad_depth):
    with pytest.raises(ValueError):
        get_best_move(create_board(), max_depth=bad_depth)


# --------------------------------------------------
# Additional tests: Board evaluation
# --------------------------------------------------

def test_evaluate_board_ai_win():
    board = [
        "O", "O", "O",
        "X", "X", "",
        "", "", ""
    ]

    assert evaluate_board(board, depth=2) == 8


def test_evaluate_board_human_win():
    board = [
        "X", "X", "X",
        "O", "O", "",
        "", "", ""
    ]

    assert evaluate_board(board, depth=2) == -8


def test_evaluate_board_draw():
    board = [
        "X", "O", "X",
        "X", "O", "O",
        "O", "X", "X"
    ]

    assert evaluate_board(board) == 0


def test_evaluate_board_rewards_open_line_for_ai():
    board = [
        "O", "", "",
        "", "", "",
        "", "", ""
    ]

    assert evaluate_board(board) > 0


def test_evaluate_board_penalizes_open_line_for_human():
    board = [
        "X", "", "",
        "", "", "",
        "", "", ""
    ]

    assert evaluate_board(board) < 0


# --------------------------------------------------
# Additional tests: Unlimited-depth search
# --------------------------------------------------

@pytest.mark.parametrize("algorithm", ["minimax", "alpha_beta"])
def test_ai_supports_unlimited_depth(algorithm):
    board = [
        "X", "O", "X",
        "", "O", "",
        "X", "", ""
    ]
    original_board = board.copy()

    move = get_best_move(
        board,
        algorithm,
        max_depth=None
    )

    assert move in range(9)
    assert board == original_board


def test_algorithms_agree_with_unlimited_depth():
    board = [
        "X", "O", "X",
        "", "O", "",
        "X", "", ""
    ]

    minimax_stats = {}
    alpha_stats = {}

    minimax_move = get_best_move(
        board, "minimax", max_depth=None, stats=minimax_stats
    )

    alpha_move = get_best_move(
        board, "alpha_beta", max_depth=None, stats=alpha_stats
    )

    assert minimax_move == alpha_move
    assert minimax_stats["best_score"] == alpha_stats["best_score"]
    assert minimax_stats["nodes_explored"] >= alpha_stats["nodes_explored"]
