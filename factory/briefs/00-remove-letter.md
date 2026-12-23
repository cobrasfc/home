# 00 Remove the old sponsorship letter from the repo and the live site

**After:** none

## Why
`public/assets/General 2026 Sponsorship Letter.pdf` is out of date and should not be public. No page links to it, but it is on the live site, and in the history of every branch of this public repo.

## Part A: the factory
- Delete the file. Change nothing else.
- Check no page, script or document mentions it, apart from this brief.

**Done when** the file is not in the repo or in `dist`, and tests, lint and build pass.

## Part B: a person, straight after approving this job
The factory must not do this part: it rewrites history and force-pushes, which `SKILL.md` forbids. Report to the user that Part B is waiting for them. Don't start another job until they say it is done.

**1. Publish the deletion.** Push main. After a few minutes, the letter's address on the live site should show "not found".

**2. Clean GitHub's copy.** Rewrite history in a separate, temporary clone. Push any other local branch worth keeping first.

```text
python -m pip install git-filter-repo
git clone --mirror https://github.com/cobrasfc/home.git home-clean.git
cd home-clean.git
python -m git_filter_repo --invert-paths --path-glob "*Sponsorship Letter*"
git remote add origin https://github.com/cobrasfc/home.git
git push --force --mirror origin
```

If GitHub refuses the push, a rule is protecting main. Pause the rule, push, then turn it back on.

**3. Replace the copy on each computer.** Old copies still hold the letter, and pushing from one would put it back.
- Rename the old `home` folder and clone the repo again.
- Run `npm ci`.
- Copy `factory/board.json` and `factory/jobs/` across from the old folder. Git doesn't track them.
- Run `git log --all --oneline -- "*Sponsorship Letter*"`. It should print nothing.
- Delete the old folder and `home-clean.git`, and empty the recycle bin.

**4. Ask GitHub to clear its cache.** Old commits can stay reachable by their full address. GitHub Support can remove them: ask them to clear cached views after a history rewrite.
