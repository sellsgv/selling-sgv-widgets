# Selling SGV website widgets
## Reviews widget

A floating, two-platform client review panel for selling-sgv.com. Source and review data live in this repository; Wix loads a single external JavaScript file.

### File structure

- `reviews/widget.js`: floating widget behavior, accessible controls, search, sort, and source links.
- `reviews/styles.css`: original full-size Selling SGV styling, scoped to the widget’s shadow root.
- `reviews/google-reviews.json` and `reviews/zillow-reviews.json`: readable, editable review snapshots.
- `index.html`: interactive preview.
- `_headers`: Cloudflare Pages cross-origin access for the public widget assets.
- `WIX-EMBED.txt`: one-line embed template.

### One-time setup

1. Create a separate repository under the GitHub account `sellsgv`, e.g. `selling-sgv-widgets`. Private source repository recommended where feasible.
2. Extract this ZIP and upload its **contents** to the repository root (preserve the `reviews/` directory). Commit to the main branch.
3. In Cloudflare Pages, create a project from the GitHub repository. Choose no framework, leave build command blank and select the repository root as the output directory.
4. Once deployed, open the project’s HTTPS preview URL, then click the Client reviews badge at the bottom-left. Check both platform tabs, search, ordering and summary toggles.
5. Replace `YOUR-PROJECT.pages.dev` in `WIX-EMBED.txt` with the actual deployed hostname. Copy the resulting one-line snippet, not this README.
6. In Wix, use Dashboard > Settings > Custom Code > Add Custom Code. Assign to all relevant pages, place it at Body – end, and load consistently across pages. Disable the old Google and/or combined widget after verifying the new one. Publish and test a desktop and mobile visit. If external custom code is blocked by the site's settings or consent requirements, resolve those settings before launching.
7. Future review or design changes: edit the relevant JSON or CSS file, commit, and confirm Cloudflare deployed it. No need to change Wix code unless the asset URL changes.

### Review data and permissions

The package preserves the content in the current full widget: 20 original Google reviews migrated from Selling SGV's own website widget and 10 Zillow-listed records. Nine use corresponding website-published testimonials, not independently verified word-for-word Zillow text; one links to the original profile. Counts and ratings are dated snapshots from Dec 28, 2026, not a live feed. Only publish reviews you have permission to display. Zillow-authorized data can replace the Zillow snapshot when available.

Do not put API keys, tokens, or private customer information in any public files. Even a private source repository produces publicly reachable widget assets. If a provider's authorized API is later used, keep credentials server-side and expose only permitted public review data. Verify rating and review counts directly from each platform before launch.

### Preview locally

Use a static HTTP server, not a file:// URL. For example, from this folder run:
```
python3 -m http.server 8000
```
Open http://localhost:8000/ on that computer. The deployed site must return CORS headers on the CSS/JSON when loaded from Wix. The packaged Cloudflare Pages headers are designed for that.

The widget has no analytics, external libraries, or browser API keys. The full external files are much larger than the Wix snippet, but browser caching and hosting compression can reduce repeat-transfer impact.
