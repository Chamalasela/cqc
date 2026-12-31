# Maintainer guide

One-time GitHub settings and routine maintainer tasks for this repository. Contributors do not need this page; see [CONTRIBUTING.md](../CONTRIBUTING.md).

## 1. Protect `main` (one-time)

Do this **after** the pull request that adds this file is merged, so the rules do not block their own setup.

The rules are split into two rulesets, because GitHub does not let anyone approve their own pull request:

- **Protect main** applies to everyone, maintainers included, with no bypass: CI must pass, and the branch cannot be deleted or force-pushed.
- **Require maintainer review** requires a pull request, squash-merged, with one approval from a code owner. Repository admins are on its bypass list "for pull requests only", so a maintainer still has to open a pull request but can merge their own without waiting for a second person, while every contributor's pull request needs a maintainer's approval. CI is in the first ruleset, so nobody bypasses it.

Keep the pull request rule out of **Protect main**. It was there at first, and because that ruleset has no bypass, it stopped the maintainer from merging their own pull requests (the merge stayed blocked on "review required"). Removing it fixed that.

GitHub → Settings → Rules → Rulesets → New branch ruleset, twice:

**Ruleset 1 — Protect main.** Enforcement: Active. Target: the default branch. Bypass list: empty.

- Restrict deletions: on.
- Block force pushes: on.
- Require status checks to pass: on. Add the check **Lint, type-check, build and test**, and tick "Require branches to be up to date before merging".

**Ruleset 2 — Require maintainer review.** Enforcement: Active. Target: the default branch.

- Bypass list: add the **Repository admin** role, set to "For pull requests only".
- Require a pull request before merging: on, with **1** required approval, "Dismiss stale pull request approvals when new commits are pushed" on, "Require review from Code Owners" on, "Require conversation resolution" on, and **Squash** as the only allowed merge method.

The same thing from the command line (GitHub CLI, run by a repository admin):

```bash
gh api -X POST repos/Chamalasela/cqc/rulesets --input - <<'JSON'
{
  "name": "Protect main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [{ "context": "Lint, type-check, build and test" }]
      }
    }
  ]
}
JSON

gh api -X POST repos/Chamalasela/cqc/rulesets --input - <<'JSON'
{
  "name": "Require maintainer review",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "bypass_actors": [{ "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "pull_request" }],
  "rules": [
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": true,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["squash"]
      }
    }
  ]
}
JSON
```

When you merge your own pull request, GitHub shows a checkbox to merge without waiting for the requirements (bypass rules); tick it, then squash and merge.

An older ruleset named `master` (from 2024) also follows the default branch. It overlaps with these two and can be deleted.

`actor_id` 5 is GitHub's built-in Repository admin role. Co-maintainers who should merge their own work need the Admin role; reviewers with Write or Maintain can approve other people's pull requests once they are listed in `CODEOWNERS`, but their own pull requests need an approval from another code owner.

Also under Settings → General → Pull Requests: allow squash merging only, and turn on "Automatically delete head branches".

## 2. Labels (one-time)

The issue forms apply these labels. GitHub ignores a label that does not exist, so create them once:

```bash
gh label create content  --repo Chamalasela/cqc --color 0E8A16 --description "Speakers, events, recordings, photos, text"
gh label create speaker  --repo Chamalasela/cqc --color 1D76DB --description "Add or update a speaker"
gh label create event    --repo Chamalasela/cqc --color 5319E7 --description "Add or update an event or session"
gh label create resource --repo Chamalasela/cqc --color FBCA04 --description "Recording, slides, article, tutorial"
```

`bug` and `enhancement` already exist by default.

## 3. Fork pull requests (one-time)

Settings → Actions → General → "Fork pull request workflows from outside collaborators": choose **Require approval for first-time contributors**. The CI workflow uses no secrets and has read-only permissions, so approving a run is safe once you have glanced at the changes to `.github/workflows/` and `package.json`.

## 4. Adding a maintainer or content reviewer

1. Settings → Collaborators: invite them with the **Write** role (or **Maintain** for co-maintainers).
2. Add their username to the matching lines in [`.github/CODEOWNERS`](../.github/CODEOWNERS).
3. Give the Admin role only to co-maintainers who should be able to merge their own pull requests without a second approval (see section 1).

## 5. Reviewing a pull request

- **Content**: open the source given in the pull request and check each fact against it. Check that `SOURCES.md` was updated (CI prints a warning when content changed without it) and that the consent boxes are ticked for photos and personal details.
- **Code**: CI green is necessary, not sufficient. Look for tests covering the change, check it with the keyboard and at phone width, and refuse changes that skip or loosen a check.
- **Workflow and dependency changes** (`.github/`, `package.json`, `package-lock.json`): read them closely, especially from first-time contributors.
- Merge with **Squash and merge**. The preview at <https://chamalasela.github.io/cqc/> updates a few minutes later.

## 6. Routine upkeep

- **Dependabot** opens grouped update pull requests on Mondays. Merge them when CI is green; read the changelog for major versions.
- **External links**: the weekly CI run checks every external link. A failure there means a source or recording has moved.
- **Upcoming or past**: events are sorted at build time, so re-run the "Preview on GitHub Pages" workflow (Actions → Run workflow) the day after an event if nothing else has been merged.

## 7. Not done yet

- **Old branches.** `master` (the previous site) and seven older branches are still on GitHub. They are kept on purpose until a maintainer decides they are no longer needed.
- **Per-pull-request previews.** GitHub Pages shows only `main`. Connecting the repository to Cloudflare Pages or Netlify would give each pull request its own preview link.
- **Production hosting and domain.** See the Deployment section of the README.
