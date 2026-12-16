"""Bridge Defect Scoper | Can a fully cited answer still miss a row?

This teaching example was written by the AI assistant for the portfolio.
It is separate from Junjie Ma's original software and research results.
The five records are fictional. This example runs SQL and checks its
output. It does not call a model or assess the condition of a real bridge.

Run with Python 3.9+ and its standard sqlite3 module.
    python bridge_audit.py
    python bridge_audit.py --case wrong-filter
    python bridge_audit.py --case extra-claim

K1 is the sample rule. Q1 is a query result. First check whether every
reported pair appears in Q1. Then independently apply K1 to the input.
"""

import argparse
import sqlite3
from collections import Counter
from contextlib import closing

RECORDS = (("A17", 5), ("B08", 3), ("C26", 4), ("D03", 2), ("E15", 6))
CUTOFF = 3
QUERIES = {
    "inclusive": "SELECT bridge_id, rating FROM substructures WHERE rating <= ? ORDER BY bridge_id",
    "wrong-filter": "SELECT bridge_id, rating FROM substructures WHERE rating < ? ORDER BY bridge_id",
}


def database():
    """Make a fresh in-memory data set, then restrict the connection to reads."""
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE substructures (bridge_id TEXT PRIMARY KEY, rating INTEGER NOT NULL)")
    db.executemany("INSERT INTO substructures VALUES (?, ?)", RECORDS)
    db.commit()
    db.execute("PRAGMA query_only = ON")
    return db


def audit(query_rows, claims):
    """Compare ID and rating together. Repeated claims also require support."""
    expected = Counter(row for row in RECORDS if row[1] <= CUTOFF)
    reported = Counter(claims)
    unsupported = reported - Counter(query_rows)
    missing = expected - reported
    extra = reported - expected
    return unsupported, missing, extra


def describe(rows):
    return ", ".join(f"{key} ({rating})" for key, rating in rows) or "none"


def run_case(db, case):
    query = QUERIES["wrong-filter" if case == "wrong-filter" else "inclusive"]
    rows = db.execute(query, (CUTOFF,)).fetchall()
    claims = list(rows)
    if case == "extra-claim":
        claims.append(("C26", 4))  # True in the input, absent from the query.

    unsupported, missing, extra = audit(rows, claims)
    print(f"\n[{case}]")
    print(f"Q1  {query}  (parameter {CUTOFF})")
    print("Rows    ", describe(rows))
    print("Report  ", describe(claims))
    print("Every claim backed by Q1  ", "FAIL" if unsupported else "PASS")
    print("Exact match to K1         ", "FAIL" if missing or extra else "PASS")
    for label, difference in (("Unsupported", unsupported), ("Missing", missing), ("Extra", extra)):
        if difference:
            print(label, describe(difference.elements()))


def main():
    cases = ("inclusive", "wrong-filter", "extra-claim")
    parser = argparse.ArgumentParser(description="Check a report against both its query and its rule.")
    parser.add_argument("--case", choices=cases, help="Show one case. Default runs all three.")
    args = parser.parse_args()
    print(f"K1  Report every sample substructure with rating <= {CUTOFF}.")
    print("Input  ", describe(RECORDS))
    with closing(database()) as db:
        for case in ((args.case,) if args.case else cases):
            run_case(db, case)


if __name__ == "__main__":
    main()
