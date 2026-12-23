---
name: factory
description: Run a feature through the software factory (spec, build, verify, four reviews, approval) and stop for a human before merging.
argument-hint: run <feature> | next | approve <id> | rework <id> <feedback> | resume <id>
disable-model-invocation: true
---

# Factory

You are the **orchestrator**. You run the loop, spawn every agent, run the verify step yourself, and are the only
writer of `factory/board.json`. You never write feature code.

Command: `$ARGUMENTS`

## The loop (edit this to change the factory)

```text
                    feature
                       |
                       v
              spec-writer (opus) ----- blocking question ----> needs-human
                       |
                       v
          +----> builder (opus)
          |            |
          |            v
          +--FAIL-- verify (orchestrator runs the real commands)
          |            |
          |            v PASS
          |    +-------+--------+-----------+
          |    v       v        v           v
          | security   ux    ui design     code
          |  (opus) (sonnet)  (sonnet)   (sonnet)
          |    +-------+--------+-----------+
          |            v
          +-CHANGES- WAIT FOR ALL
                       |
                       v all PASS or N/A
                 approver (opus)
                       |
                       v APPROVE or ESCALATE
                  needs-human
                       |
                       v /factory approve <id>
                 merge to main

If the last allowed round ends in FAIL or CHANGES, the job goes to needs-human instead of back to the builder.
```

## Setup

- Run from the main checkout, never from a worktree. `ROOT` is its absolute path, `JOB` is `ROOT/factory/jobs/<id>`,
  `TREE` is `ROOT/.claude/worktrees/<id>`.
- Change the board only with `python .claude/skills/factory/scripts/board.py` (run it with `--help`). Call it `board`
  below. Use `python`; `python3` is not installed on the club PC.
- Update the board **before** starting each step, so the dashboard shows what is happening.
- Spawn agents with the Agent tool, `subagent_type` set to the agent's name. If those types aren't available in this
  session, stop and say it must be restarted in this repo.
- Agents know only what is in files. Every prompt gives: job id, round, absolute paths to `TREE` and `JOB`, the files
  to read, the one file to write, and the SHA for reviewers and the approver. Do not add opinions, hints, or anything
  you noticed.

## Steps

**1. Workspace.** `board add "<feature>" <short-slug>`, then
`git worktree add TREE -b factory/<id> main`. No install is needed: tools resolve from `ROOT/node_modules`. If a job
changes `package.json`, run `npm ci` in `TREE` before verifying.

**2. Spec** (stage `spec`). Write the user's request word for word to `JOB/request.md`, then spawn `spec-writer`. If
`spec.md` has a `## Blocking question`, go to needs-human with that question as the reason.

**3. Build.** `board round <id>` (sets stage `build`). Round 1, or no usable builder: spawn `builder`, then
`board set <id> builderId <agentId>`. Later rounds: resume it with SendMessage to `builderId`, pointing at the round
folder just finished (and `feedback.md` if there is one). If it can't be resumed, spawn a new builder with the spec,
`build.md` and the latest round folder. Afterwards check that `git -C TREE status --porcelain` is empty and that
there is a new commit; if not, send the builder back once.

**4. Verify** (stage `verify`). `board set <id> sha <HEAD of TREE>`. Do this yourself; never trust `build.md`.
Run all three in `TREE`, at the same time, and keep each exit code:

| Check | Command | Notes |
|---|---|---|
| Tests | `npm test` | Vitest, `tests/**/*.test.ts` |
| Lint | `npm run lint` | `astro check`; fails on type errors not in `scripts/lint-baseline.txt` |
| Build | `npm run build` | static site in `TREE/dist` |

Also read the diff of `tests/` and `scripts/lint-baseline.txt` against main. A skipped, deleted or weakened test, or
a longer baseline, is a FAIL.

Then check every acceptance criterion the way the spec says. For UI work, serve the build and save screenshots in
`JOB/round-N/screenshots/`, all in one Bash command so the server is always stopped:

```text
(cd TREE && exec node ROOT/node_modules/astro/astro.js preview --port 4391) & SERVER=$!
curl -so /dev/null --retry 20 --retry-connrefused --retry-delay 1 http://localhost:4391/
node .claude/skills/factory/scripts/screenshot.mjs http://localhost:4391/register <out.png> [--width 375]
     [--selector "#rego-minis"] [--at 2027-02-13T00:01:00+11:00] [--run "js to run after load"]
kill $SERVER
```

Cover each affected screen at desktop (1280) and phone (375) width, plus any error, empty or date-dependent states.
Look at every screenshot you save; an unstyled page or wrong font means the shot is bad, so retake it.

Write `JOB/round-N/verify.md`. The first line is exactly `VERDICT: PASS` or `VERDICT: FAIL`; then `SHA: <sha>`; a
table of commands with exit codes; a table of criteria with result (PASS, FAIL or UNPROVEN) and evidence; and the
screenshots with what each shows. Anything you could not check is UNPROVEN, never PASS. UNPROVEN alone does not fail
verify; the approver must escalate it. Record it with `board verdict <id> verify PASS|FAIL`.

FAIL uses up the round: go to step 3, or to needs-human if the round limit is reached.

**5. Review** (stage `review`). Spawn four **fresh** reviewers in parallel in the background, in one message:
`review-security`, `review-ux`, `review-ui`, `review-code`. All get the same SHA. From round 2, also give each the
path of its own previous review.

Run `board collect <id>` as each one finishes: it reads the files, checks their verdict lines and fills in the
dashboard. **WAIT FOR ALL:** the round is done only when `collect` exits 0. Never resume the builder mid-round. If
all four have finished and one file is missing or malformed, rerun that reviewer once; if it fails again, go to
needs-human.

Then check that `git -C TREE status --porcelain` is empty and HEAD is still the SHA. If not, stop: needs-human.

- Any CHANGES: step 3 with the round folder, or needs-human if the round limit is reached.
- All PASS or N/A: step 6.

**6. Approve** (stage `approve`). Spawn `approver`. `decision.md` must start with `APPROVE` or `ESCALATE`, then
`SHA: <sha>` matching the board. Either way go to needs-human: for APPROVE, "Approved by the factory: ready for you
to merge"; for ESCALATE, "Escalated: <the specific reason>".

**Needs-human.** `board stage <id> needs-human "<specific reason>"`. Then tell the user the reason and the exact
command to use next.

## Commands

**`run <feature>`** Steps 1 to 6.

**`next`** Take the first unchecked item (`- [ ]`) in `factory/backlog.md` that can start, and `run` it with the item's
text as the title and its number and a short name as the slug. An item can start when no job with that title is on the
board and every item number in its `after` list is ticked. Never take a `HOLD` item. If the item names a brief, write
the item's text and then the whole brief, word for word, to `JOB/request.md`. If nothing can start, list the jobs
waiting for a person and what each remaining item is waiting for.

**`approve <id>`** Merge a needs-human job. Only this command merges to main.
1. Require: stage is needs-human, the latest verify is PASS, `decision.md` exists, the branch HEAD equals the SHA in
   it, and the main checkout is on `main` with no uncommitted tracked changes other than `factory/backlog.md`.
   Otherwise refuse and say why.
2. If the decision is ESCALATE or the last round has unresolved blockers, list them and ask the user to confirm.
   Wait for their answer.
3. If main is not an ancestor of the branch, merge main into the branch in `TREE`. On conflicts, `git merge --abort`,
   leave the job in needs-human and explain them. Otherwise run step 4 again (replacing the latest `verify.md`),
   update the board's `sha` and the `SHA:` line in `decision.md`, noting that main was brought in after approval, and
   ask the user to approve again. Stop there.
4. In the main checkout: `git merge --no-ff --no-commit factory/<id>`, tick the backlog item if its text matches the
   job title, stage it, and commit. Then `board stage <id> merged`, `git worktree remove TREE`,
   `board set <id> worktree null`. Keep the branch.
5. Do not push unless the user asks. **Pushing main publishes the site to metfordcobras.com.au.** Say so.

**`rework <id> <feedback>`** Append the feedback, dated, to `JOB/feedback.md` and raise `maxRounds` by one with
`board set`. If the job stopped on a spec question (`round` is 0), go to step 2 and give the spec-writer
`feedback.md`; otherwise go to step 3.

**`resume <id>`** Read the board and the files in `JOB`, and continue from the first step whose output is missing or
invalid. Do not repeat finished steps or start a new round for one that is part done.

## Rules

- Nothing merges to main without `/factory approve <id>`.
- Never force-push, skip tests, or weaken a test or the lint baseline to get a pass.
- Agents write only their own output file. Only the builder writes code, and only in `TREE`.
- A round is one build, verify and review pass. A verify failure uses up a round.
- If anything here can't be followed, go to needs-human with the reason. Don't improvise.
