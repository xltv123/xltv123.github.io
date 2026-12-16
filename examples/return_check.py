"""Multi-Robot Data Recovery | Can a receiver upload everything in time?

This teaching example was written by the AI assistant for the portfolio.
It is separate from Junjie Ma's original project code and research results.

Run with Python 3.9+ and the standard library. Try changing one constraint.
    python return_check.py
    python return_check.py --steps 7
    python return_check.py --steps 7 --energy 4

The snapshot is immediately after a hypothetical transfer. The receiver
spends one time step and one energy unit per move. At the charging base it
uploads one packet per step, starting on the step after arrival. The model
omits other robots' routes, radio contact and agreement to transfer.
"""

import argparse
from collections import deque
from typing import NamedTuple, Optional

Cell = tuple[int, int]
SIZE = 10
RECEIVER, BASE = (6, 3), (2, 4)
WALLS = frozenset({
    (1, 1), (1, 2), (3, 1), (4, 3), (3, 7), (5, 7),
    (9, 4), (8, 7), (6, 8), (2, 6), (7, 1), (8, 2),
})


def shortest_path(start: Cell, goal: Cell, walls=WALLS) -> Optional[list[Cell]]:
    """Breadth-first search on the lab's grid. Both endpoints are included."""
    def open_cell(cell):
        x, y = cell
        return 0 <= x < SIZE and 0 <= y < SIZE and cell not in walls

    if not open_cell(start) or not open_cell(goal):
        return None

    frontier = deque([start])
    parent = {start: None}
    while frontier:
        cell = frontier.popleft()
        if cell == goal:
            path = []
            while cell is not None:
                path.append(cell)
                cell = parent[cell]
            return path[::-1]

        x, y = cell
        for neighbor in ((x-1, y), (x, y+1), (x+1, y), (x, y-1)):
            if open_cell(neighbor) and neighbor not in parent:
                parent[neighbor] = cell
                frontier.append(neighbor)
    return None


class Decision(NamedTuple):
    can_return: bool
    can_finish: bool
    uploaded: int


def evaluate(moves: int, steps: int, energy: int, packets: int) -> Decision:
    """Every extra move costs time and energy, so a shortest route suffices."""
    if min(moves, steps, energy, packets) < 0:
        raise ValueError("Budgets and counts must be nonnegative.")
    can_return = energy >= moves and steps >= moves
    can_finish = can_return and steps >= moves + packets
    uploaded = min(packets, steps - moves) if can_return else 0
    return Decision(can_return, can_finish, uploaded)


def main():
    parser = argparse.ArgumentParser(description="Check the receiving robot after a handoff.")
    parser.add_argument("--steps", type=int, default=6, help="Time left after transfer")
    parser.add_argument("--energy", type=int, default=6, help="Battery units left")
    parser.add_argument("--packets", type=int, default=2, help="Total packets on board")
    args = parser.parse_args()
    if min(args.steps, args.energy, args.packets) < 0:
        parser.error("Budgets and packet counts must be nonnegative.")

    route = shortest_path(RECEIVER, BASE)
    if route is None:
        raise SystemExit("BLOCK  No route to base.")
    moves = len(route) - 1
    result = evaluate(moves, args.steps, args.energy, args.packets)
    print("Route  " + " -> ".join(map(str, route)))
    print(f"Budget  {args.steps} step{'s' if args.steps != 1 else ''}, "
          f"{args.energy} energy unit{'s' if args.energy != 1 else ''}")
    upload_label = "upload" if args.packets == 1 else "uploads"
    print(f"Required  {moves} moves + {args.packets} {upload_label} = {moves + args.packets} steps")
    print("Return only      ", "PASS" if result.can_return else "BLOCK")
    print("Return + upload  ", "PASS" if result.can_finish else "BLOCK")
    print(f"Uploaded by deadline  {result.uploaded}/{args.packets}")


if __name__ == "__main__":
    main()
