# Client-feedback versions

Each completed revision is a Git commit plus an annotated version tag. Tags preserve the source, dependency lockfile, release notes and desktop/mobile screenshots together. Existing tags must not be moved.

`v1.0.0` is the first design baseline. Corrections advance to `v1.0.1`, `v1.0.2`, and so on. Substantial new features may advance to `v1.1.0`.

## Retrieve a design without overwriting newer work

Run from this repository:

```powershell
git tag --list
git worktree add ..\dynamic-connect-v1.0.0 -b feedback-from-v1.0.0 v1.0.0
Set-Location ..\dynamic-connect-v1.0.0
npm.cmd ci
npm.cmd run dev
```

Use another port if the latest preview is already running:

```powershell
npm.cmd run dev -- --port 3011
```

The separate worktree can be changed in response to feedback while the original tag and newer work remain intact.

## Save the next correction

1. Complete the requested changes and validate them.
2. Run `npm.cmd version patch --no-git-tag-version` to update both package files.
3. Add a matching entry to `CHANGELOG.md`. Refresh both `previews` images for visual changes.
4. Review `git status` and the diff. Do not include local data, secrets, dependencies or build output.
5. Commit with a descriptive message and the required co-author trailer; create an annotated tag matching the package version.
6. Once an approved remote is available, push the current branch and the new tag. Verify the remote commit and tag before reporting the upload complete.

Example for the next correction:

```powershell
git add app components lib public scripts tests previews package.json package-lock.json CHANGELOG.md
git commit -m "v1.0.1: Describe the client correction" -m "Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>"
git tag -a v1.0.1 -m "Client feedback revision v1.0.1"
git push origin HEAD
git push origin v1.0.1
```

## Public sharing

The requested destination is a public GitHub repository with a stable latest website URL and separate version URLs. These are not configured yet: GitHub rejected public repository creation for the connected Enterprise Managed User account.

A personal GitHub account permitted to create public repositories, and the destination repository URL, are needed before public upload and hosting can continue. Do not switch visibility to private or publish through another account without the owner's approval.

The existing Node-hosted preview uses a local enquiry API. A public static deployment needs a clearly labelled downloadable enquiry brief or an approved delivery backend; it must not claim that enquiries were sent when no delivery is configured.
