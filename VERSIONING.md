# Client-feedback versions

Each completed revision is a Git commit plus an annotated version tag. Tags preserve the source, dependency lockfile, release notes and desktop/mobile screenshots together. Existing tags must not be moved.

`v1.0.0` is the first design baseline. `v1.0.1` records the public GitHub archive setup without changing the design. The next correction advances to `v1.0.2`. Substantial new features may advance to `v1.1.0`.

Approved repository: [heyrishhletscode/IKdynamiconnect](https://github.com/heyrishhletscode/IKdynamiconnect). It is public. Remote writes must use the owner's authenticated `heyrishhletscode` account.

## Retrieve a design without overwriting newer work

On another approved device with Git and Node.js 22 installed, clone the repository:

```powershell
git clone https://github.com/heyrishhletscode/IKdynamiconnect.git
Set-Location IKdynamiconnect
```

Run from the repository to create a separate editable copy of an earlier version:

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
6. Verify the GitHub account and `origin`, then push the current branch and new tag. Publish a release describing the revision. Verify the remote commit and tag before reporting the upload complete.

Example for the next correction:

```powershell
git add app components lib public scripts tests previews package.json package-lock.json CHANGELOG.md
git commit -m "v1.0.2: Describe the client correction" -m "Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>"
git tag -a v1.0.2 -m "Client feedback revision v1.0.2"
git push origin HEAD
git push origin v1.0.2
gh release create v1.0.2 --repo heyrishhletscode/IKdynamiconnect --verify-tag --title "v1.0.2 - Client feedback" --notes "Describe the actual changes and remaining limitations."
```

## Public sharing

The repository is publicly readable, including source, tags, release notes and screenshots. Public visibility does not give visitors permission to push changes. Editing requires an authorized GitHub account.

Earlier corporate-account restrictions were resolved by the owner authorizing their personal `heyrishhletscode` account. Do not switch account, visibility or ownership without approval. Corporate-device access remains subject to the employer's SSO and device policies.

A source repository URL is not a running website. The existing Node-hosted preview uses a local enquiry API. Public website hosting is not configured. A public static deployment needs a clearly labelled downloadable enquiry brief or an approved delivery backend; it must not claim that enquiries were sent when no delivery is configured.
