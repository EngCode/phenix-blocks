# Contributing

## Branches

| Branch | Holds | Releases |
|---|---|---|
| `v2.0.0-alpha` | The v2 work in progress (2.0.0-alpha.x) | pre-release tags `v2.0.0-alpha.N` |
| `main` | Kept equal to `v2.0.0-alpha` (fast-forwarded) until 2.0.0 ships; then the latest v2.x stable | `v2.x.y` |
| `v1.x` | Every 1.x release (it replaced `v1.5-stable`) | `v1.5.N` |

- **v2 work.** Commit to `v2.0.0-alpha`, then push the same commit to `main`: `git push origin v2.0.0-alpha:main`.
- **v1 work.** Fixes only.

## The v1 rule

**Every v2 bug fix is ported to `v1.x` and released as a 1.x patch**, unless the port would break something important. To port one:

1. Apply the v2 diff to `v1.x`. `git diff <before> <after> -- <paths> > fix.patch`, then `git apply --3way fix.patch` in a `v1.x` worktree, usually applies cleanly.
2. Keep the code PHP 8 / WordPress 6.8 compatible, since that is what v1 sites run.
3. Bump to the next `1.5.N`, add a changelog section that names the v2 commit and the Axiom task, push `v1.x`, then tag `v1.5.N` and push the tag.

## Commits

- **Messages.** Conventional commits: `fix(text): …`, `feat(updates): …`, `docs: …`, `chore: version 1.5.13`.
- **Task keys.** Put the Axiom key at the end: `(PB-232)`. A v1 port also names the v2 commit: `(v2 e888adb9, PB-232)`.
- **Scope.** One change per commit, with its rebuilt assets, its docs and its changelog line.
- **Changelog.** Every user-visible change gets a line in `changelog.md`, under the unreleased version's Added, Changed, Removed, Fixed or Security section.

## Docs rule

A change that adds or alters a block, option, hook or editor control updates its docs page in the same commit. Run `npm run docs:ref`, then write the usage notes. `docs:check` (in CI) fails otherwise. A change to how the code works updates the matching page here in `wiki/`. When code and docs disagree, the code is right: fix the docs.

## Tasks (Axiom)

The work queue lives in Axiom, under project **Phenix Blocks (PB)**:

```powershell
$axiom = "$HOME/.config/opencode/skills/axiom-tasks/scripts/axiom.mjs"
node $axiom issues --project PB
node $axiom start PB-105
node $axiom done PB-105 --note "What changed, commits, how it was verified."
```

A bug found while working on something else gets its own task, and a "Known issue" box on its docs page until it is fixed.

## Coding style

The full guide is `info-private/SKILL.md` (private); `AGENTS.md` has the short version. The main points:

- **PHP.**
  - Wrap global functions in `if (!function_exists())`.
  - Classes are `PDS_ClassName`, static methods `camelCase()`, variables `snake_case`.
  - Add hooks at the bottom.
  - Use `require_once`.
  - Use strict comparisons for option strings (`=== 'on'`).
  - Escape every output (see [Security](Security)).
- **JavaScript and TypeScript.** Use `let`/`const`, template literals and `forEach`. Variables and functions are `camelCase`. Add new features as methods on `PhenixElements`.
- **Sass.** Use `REM()`, `$direction-start` / `$direction-end` and the spacing scale. Partials are `_name.scss`; mixins are `make_*`.
- **Comments.** Section headers are `/*==== Name ====*/`, and short inline notes are `//===> What it does <===//`. Each docblock has a one-line description, `@since` and `@return`.
- **Keep to what is there.** Don't add a new pattern where an existing one fits. Avoid abstractions for their own sake, and dependencies that pin a Node version. Never run `npm audit fix --force`.

## Ask the maintainer first

These are decisions, not implementation details:

- the spacing scale and the breakpoint names;
- renaming classes, functions, options or blocks;
- the renderer's matching rules;
- removing backward compatibility or a security measure;
- PHP 8.1+ features, or raising the WordPress / PHP minimums;
- database schema changes;
- the icon font default, new icon families, the `::before` approach, the icon list generation, and the admin icon font.
