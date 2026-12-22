#!/usr/bin/env python3
"""The only way factory/board.json gets changed. Run from anywhere in the main checkout.

  board.py add "<title>" [slug]            create a job (stage spec) and its folder; prints the job
  board.py show [<id>]                     print one job, or the whole board
  board.py stage <id> <stage> [reason]     move a job; needs-human requires a reason
  board.py round <id>                      start the next build/verify/review round
  board.py verdict <id> <column> <verdict> record one verdict in the current round
  board.py collect <id>                    read verdicts from the current round's files;
                                           exits 1 until all four reviews are valid
  board.py set <id> <field> <value>        sha, builderId, worktree or maxRounds ("null" clears)
"""
import json
import os
import re
import sys
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path

FACTORY = Path(__file__).resolve().parents[4] / "factory"
BOARD = FACTORY / "board.json"
STAGES = ["spec", "build", "verify", "review", "approve", "needs-human", "merged"]
REVIEWERS = ["security", "ux", "ui", "code"]
VERDICTS = {
    "verify": ["pending", "PASS", "FAIL"],
    **{r: ["pending", "PASS", "CHANGES", "N/A"] for r in REVIEWERS},
}
SETTABLE = ["sha", "builderId", "worktree", "maxRounds"]


def fail(message):
    sys.exit(f"board.py: {message}")


def load():
    return json.loads(BOARD.read_text("utf-8")) if BOARD.exists() else {"jobs": []}


def save(board, job):
    job["updatedAt"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    fd, tmp = tempfile.mkstemp(dir=FACTORY, prefix=".board-", suffix=".tmp")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(board, f, indent=2, ensure_ascii=False)
    for attempt in range(20):
        try:
            return os.replace(tmp, BOARD)
        except PermissionError:  # Windows: the dashboard server is reading the file right now
            time.sleep(0.05)
    os.unlink(tmp)
    fail("board.json is locked by another program")


def find(board, job_id):
    for job in board["jobs"]:
        if job["id"] == job_id:
            return job
    fail(f"no job {job_id}")


def add(board, title, slug=None):
    slug = re.sub(r"[^a-z0-9]+", "-", (slug or title).lower()).strip("-")[:40].strip("-")
    if not slug:
        fail("the title needs at least one letter or number")
    number = max([int(j["id"].split("-")[0]) for j in board["jobs"]], default=0) + 1
    job_id = f"{number:03d}-{slug}"
    job = {
        "id": job_id, "title": title, "branch": f"factory/{job_id}",
        "worktree": f".claude/worktrees/{job_id}", "stage": "spec", "round": 0, "maxRounds": 2,
        "sha": None, "builderId": None, "needsHumanReason": None, "updatedAt": None, "rounds": [],
    }
    (FACTORY / "jobs" / job_id).mkdir(parents=True)
    board["jobs"].append(job)
    return job


def set_stage(job, stage, reason=None):
    if stage not in STAGES:
        fail(f"unknown stage {stage!r}; use one of {', '.join(STAGES)}")
    if stage == "needs-human" and not (reason or "").strip():
        fail("needs-human requires a specific reason")
    job["stage"] = stage
    job["needsHumanReason"] = reason if stage == "needs-human" else None


def start_round(job):
    if job["round"] >= job["maxRounds"]:
        fail(f"round limit reached ({job['maxRounds']}); move the job to needs-human")
    job["round"] += 1
    job["rounds"].append({column: "pending" for column in VERDICTS})
    (FACTORY / "jobs" / job["id"] / f"round-{job['round']}").mkdir(exist_ok=True)
    set_stage(job, "build")


def set_verdict(job, column, verdict):
    if column not in VERDICTS:
        fail(f"unknown column {column!r}; use one of {', '.join(VERDICTS)}")
    if verdict not in VERDICTS[column]:
        fail(f"unknown verdict {verdict!r} for {column}; use one of {', '.join(VERDICTS[column])}")
    if not job["rounds"]:
        fail("no round has started")
    job["rounds"][-1][column] = verdict


def read_review(path):
    """Return (verdict, None) for a valid review file, or ("pending", what is wrong)."""
    if not path.exists():
        return "pending", "missing"
    lines = [line.strip() for line in path.read_text("utf-8-sig", "replace").splitlines() if line.strip()]
    match = re.fullmatch(r"VERDICT: (PASS|CHANGES|N/A)", lines[0]) if lines else None
    if not match:
        return "pending", "malformed: the first line must be exactly VERDICT: PASS, CHANGES or N/A"
    if match[1] == "N/A" and len(lines) < 2:
        return "pending", "malformed: N/A needs a one-line reason"
    if match[1] == "CHANGES" and not any("BLOCKER" in line for line in lines):
        return "pending", "malformed: CHANGES needs at least one BLOCKER"
    return match[1], None


def collect(job):
    if not job["rounds"]:
        fail("no round has started")
    folder = FACTORY / "jobs" / job["id"] / f"round-{job['round']}"
    problems = []
    for reviewer in REVIEWERS:
        verdict, problem = read_review(folder / f"review-{reviewer}.md")
        set_verdict(job, reviewer, verdict)
        print(f"{reviewer}: {problem or verdict}")
        if problem:
            problems.append(reviewer)
    return problems


def set_field(job, field, value):
    if field not in SETTABLE:
        fail(f"cannot set {field!r}; use one of {', '.join(SETTABLE)}")
    if field == "maxRounds":
        if not value.isdigit() or int(value) < 1:
            fail("maxRounds must be a whole number above 0")
        value = int(value)
    job[field] = None if value == "null" else value


def main(args):
    if not args or args[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    command, rest = args[0], args[1:]
    counts = {"add": (1, 2), "show": (0, 1), "stage": (2, 3), "round": (1, 1),
              "verdict": (3, 3), "collect": (1, 1), "set": (3, 3)}
    if command not in counts or not counts[command][0] <= len(rest) <= counts[command][1]:
        fail("bad command or arguments\n" + __doc__)
    board = load()
    if command == "show":
        print(json.dumps(find(board, rest[0]) if rest else board, indent=2, ensure_ascii=False))
        return 0
    if command == "add":
        job, problems = add(board, *rest), []
    else:
        job, problems = find(board, rest[0]), []
        if command == "collect":
            problems = collect(job)
        else:
            {"stage": set_stage, "round": start_round, "verdict": set_verdict, "set": set_field}[command](job, *rest[1:])
    save(board, job)
    if command != "collect":
        print(json.dumps(job, indent=2, ensure_ascii=False))
    return 1 if problems else 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main(sys.argv[1:]))
