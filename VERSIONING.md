# Client-feedback versions

Each completed revision is a Git commit plus an annotated version tag. Tags preserve the source, dependency lockfile, release notes and desktop/mobile screenshots together. Existing tags must not be moved.

`v1.0.0` is the first design baseline. `v1.0.2` adds GitHub Pages; `v1.0.3` adds the editable introduction; `v1.0.4` adds the branded globe and kinetic reading chapters. The next correction advances to `v1.0.5`. Substantial new features may advance to `v1.1.0`.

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
git commit -m "v1.0.5: Describe the client correction" -m "Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>"
git tag -a v1.0.5 -m "Client feedback revision v1.0.5"
git push origin HEAD
git push origin v1.0.5
gh release create v1.0.5 --repo heyrishhletscode/IKdynamiconnect --verify-tag --title "v1.0.5 - Client feedback" --notes "Describe the actual changes and remaining limitations."
```

## Publish the website on GitHub Pages

Use only the approved GitHub repository and its `gh-pages` branch. The latest link is https://heyrishhletscode.github.io/IKdynamiconnect/ and saved website links use `/IKdynamiconnect/versions/vX.Y.Z/`. Public website versions begin at v1.0.2; older source tags remain intact.

1. Build the current source version with `npm.cmd run build:pages`.
2. Verify the static website using `PUBLIC_TEST_URL` and `pages.spec.ts`. Refresh screenshots, then commit/tag/push the source revision before publishing its website.
3. On a fresh clone, create the separate publishing checkout once: `git clone --single-branch --branch gh-pages https://github.com/heyrishhletscode/IKdynamiconnect.git .publish`.
4. Fetch the latest publication with `git -C .publish pull --ff-only`. Do not discard unexpected changes.
5. Run `npm.cmd run prepare:pages`. It verifies the branch, clean checkout and output version, refuses an existing version directory, then adds only the new version and updates the latest/version-index pages.
6. Review, commit and push the publication. Never force-push:

```powershell
git -C .publish add .
git -C .publish commit -m "Publish website v1.0.5" -m "Co-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>"
git -C .publish push origin gh-pages
```

7. Wait for GitHub Pages to build. Verify the actual HTTPS homepage, version URL, `version.json`, service deep links, globe and enquiry download. Add the verified website URL to the release notes.

The public form creates a text download in the browser. No enquiry API, local data, credentials, source caches or dependencies are copied into the publication. `.publish`, `.pages-build` and `.pages-preview` stay outside source control on `main`.

## Public sharing

The repository is publicly readable, including source, tags, release notes and screenshots. Public visibility does not give visitors permission to push changes. Editing requires an authorized GitHub account.

Earlier corporate-account restrictions were resolved by the owner authorizing their personal `heyrishhletscode` account. Do not switch account, visibility or ownership without approval. Corporate-device access remains subject to the employer's SSO and device policies.

A source repository URL is not a running website; use the GitHub Pages links above to share the actual website. The local Node preview retains its local enquiry API. The public edition offers a clearly labelled downloadable brief and does not claim that enquiries were sent.
