# Maintainer guide

One-time GitHub settings and routine maintainer tasks for this repository. Contributors do not need this page; see [CONTRIBUTING.md](../CONTRIBUTING.md).

## 1. Protect `main` (one-time)

Do this **after** the pull request that adds this file is merged, so the rules do not block their own setup.

GitHub → Settings → Rules → Rulesets → New branch ruleset:

- **Name**: Protect main. **Enforcement**: Active. **Target**: the default branch.
- **Restrict deletions**: on.
- **Block force pushes**: on.
- **Require a pull request before merging**: on.
  - Required approvals: **0 while there is one maintainer** (GitHub does not let you approve your own pull request, so 1 would lock you out). Raise it to **1** as soon as a second maintainer joins, and turn on "Require review from Code Owners".
  - Allowed merge methods: **Squash** only.
- **Require status checks to pass**: on. Add the check **Lint, type-check, build and test**, and tick "Require branches to be up to date before merging".
- **Bypass list**: leave empty, so the rules apply to maintainers too.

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
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["squash"]
      }
    },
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
```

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
3. When there are two or more maintainers, raise required approvals to 1 (see section 1).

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
