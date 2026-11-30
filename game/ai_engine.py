from game.game_logic import get_available_moves, get_winner, is_draw


def evaluate_board(board, depth=0):
    """Score a board from the AI's (O) point of view."""

    winner = get_winner(board)

    if winner == "O":
        return 10 - depth

    if winner == "X":
        return depth - 10

    if is_draw(board):
        return 0

    # At a depth limit, prefer lines that are still open for O.
    score = 0.0

    winning_lines = (
        (0, 1, 2), (3, 4, 5), (6, 7, 8),
        (0, 3, 6), (1, 4, 7), (2, 5, 8),
        (0, 4, 8), (2, 4, 6)
    )

    for line in winning_lines:
        values = [board[position] for position in line]
        o_count = values.count("O")
        x_count = values.count("X")

        if x_count == 0:
            score += 0.1 * o_count
        elif o_count == 0:
            score -= 0.1 * x_count

    return score


def _count_node(stats):
    """Count one visited search node when statistics are requested."""
    if stats is not None:
        stats["nodes_explored"] += 1


def minimax(board, depth, is_maximizing, max_depth=None, stats=None):
    """Find the best outcome using Minimax."""

    _count_node(stats)

    winner = get_winner(board)

    if winner is not None or is_draw(board):
        return evaluate_board(board, depth)

    if max_depth is not None and depth >= max_depth:
        return evaluate_board(board, depth)

    if is_maximizing:
        best_score = float("-inf")

        for move in get_available_moves(board):
            board[move] = "O"

            try:
                score = minimax(
                    board, depth + 1, False, max_depth, stats
                )
            finally:
                board[move] = ""

            best_score = max(best_score, score)

        return best_score

    best_score = float("inf")

    for move in get_available_moves(board):
        board[move] = "X"

        try:
            score = minimax(
                board, depth + 1, True, max_depth, stats
            )
        finally:
            board[move] = ""

        best_score = min(best_score, score)

    return best_score


def minimax_alpha_beta(
    board, depth, alpha, beta, is_maximizing,
    max_depth=None, stats=None
):
    """Minimax with Alpha-Beta Pruning."""

    _count_node(stats)

    winner = get_winner(board)

    if winner is not None or is_draw(board):
        return evaluate_board(board, depth)

    if max_depth is not None and depth >= max_depth:
        return evaluate_board(board, depth)

    if is_maximizing:
        best_score = float("-inf")

        for move in get_available_moves(board):
            board[move] = "O"

            try:
                score = minimax_alpha_beta(
                    board, depth + 1, alpha, beta, False,
                    max_depth, stats
                )
            finally:
                board[move] = ""

            best_score = max(best_score, score)
            alpha = max(alpha, best_score)

            if beta <= alpha:
                break

        return best_score

    best_score = float("inf")

    for move in get_available_moves(board):
        board[move] = "X"

        try:
            score = minimax_alpha_beta(
                board, depth + 1, alpha, beta, True,
                max_depth, stats
            )
        finally:
            board[move] = ""

        best_score = min(best_score, score)
        beta = min(beta, best_score)

        if beta <= alpha:
            break

    return best_score


def get_best_move(board, algorithm="alpha_beta", max_depth=None, stats=None):
    """Find the best move for AI (O).

    max_depth counts moves searched from the current board.
    None means search until the game is finished.
    """

    if algorithm not in ("minimax", "alpha_beta"):
        raise ValueError("Unknown algorithm.")

    if max_depth is not None:
        if isinstance(max_depth, bool) or not isinstance(max_depth, int):
            raise ValueError("Maximum depth must be a positive integer.")
        if max_depth < 1:
            raise ValueError("Maximum depth must be a positive integer.")

    if stats is not None:
        stats["nodes_explored"] = 0
        stats["best_score"] = None

    if get_winner(board) is not None or is_draw(board):
        return None

    best_score = float("-inf")
    best_move = None

    # Available moves are checked in the same order by both algorithms.
    for move in get_available_moves(board):
        board[move] = "O"

        try:
            if algorithm == "minimax":
                score = minimax(
                    board, 1, False, max_depth, stats
                )
            else:
                score = minimax_alpha_beta(
                    board, 1, float("-inf"), float("inf"),
                    False, max_depth, stats
                )
        finally:
            board[move] = ""

        # Strictly greater keeps the first move when scores are tied.
        if score > best_score:
            best_score = score
            best_move = move

    if stats is not None:
        stats["best_score"] = best_score

    return best_move