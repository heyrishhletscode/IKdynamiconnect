<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Client-feedback versioning

The owner requires each delivered website revision and client-feedback correction to be saved as a retrievable version in GitHub. This rule applies to this Dynamic Connect project.

- Preserve each delivered revision as a commit and a new annotated `vMAJOR.MINOR.PATCH` tag. Start with `v1.0.0`; use the next patch version for corrections and a minor version for substantial additions.
- Update `package.json`, `package-lock.json` and `CHANGELOG.md` together. Describe the actual feedback addressed and any remaining launch limitations.
- Refresh `previews/desktop.png` and `previews/mobile.png` for visual changes. Keep synthetic test data, real enquiries, credentials, `.env` files, build caches and dependencies out of Git.
- Validate the affected behavior before committing. Include the required Copilot co-author trailer.
- Push the commit and its version tag to the owner's approved repository after each completed revision. Never force-push or move an existing version tag.
- The approved public repository is `https://github.com/heyrishhletscode/IKdynamiconnect`. Verify that remote writes authenticate as `heyrishhletscode`, the account name confirmed by GitHub. Do not use the corporate account or change repository ownership or visibility without approval.
- Publish a GitHub release for each delivered version. Include a concise change summary and refreshed screenshots for visual revisions. Do not claim an upload succeeded until the remote commit and tag are verified.
- Do not bypass account or enterprise restrictions. If publishing is blocked, preserve the local version and clearly report that it is not uploaded.
- Keep a stable latest-preview URL and immutable per-version URLs once approved hosting is available. Do not describe localhost URLs or source-code links as publicly hosted websites.
- Hosting is approved on GitHub Pages only. After each public website revision, build with `npm run build:pages`, verify it, then use the clean `.publish` checkout on `gh-pages` with `npm run prepare:pages`. Commit and push the generated publication separately from source. Never overwrite an existing `versions/vX.Y.Z` folder.
- Verify the real GitHub Pages URL and `version.json` after deployment before sharing the link. Public enquiries must remain browser-only downloadable briefs until the owner supplies and approves a live delivery service.
- To revise an earlier design, create a new branch from its tag; do not reset or overwrite the latest revision.
- Homepage edits made through the website are browser-local drafts, not public updates. Publish an owner-approved `homepage-content.json` export through the same versioned source/build/release process; validate its content and keep founder/partner claims unfilled until approved.
