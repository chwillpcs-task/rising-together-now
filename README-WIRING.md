# Rising Together Now — Wired Production Bundle

## Verified LINE Console Bindings
- **Provider:** `Rising Together Now` (`2005919671`)
- **Messaging API Channel:** `2013071920` (`@808rqgna`)
- **LINE Login Channel:** `2013071924` (Linked to `@808rqgna`)
- **Published LIFF App:** `2013071924-KZTXndl9` (`https://liff.line.me/2013071924-KZTXndl9`)
- **Static Hosting Endpoint:** `https://chwillpcs-task.github.io/rising-together-now/`

## Step 1: Publish to GitHub Pages (`chwillpcs-task/rising-together-now`)
1. Push the root files (`index.html`, `env.lock.json`, `active-manifest.json`, and `episodes/`) to the `rising-together-now` repository under `chwillpcs-task` with GitHub Pages enabled on the root folder.
2. Run `python scripts/verify-deploy.py` to confirm zero placeholders and exact ID alignment.

## Step 2: Configure Rich Menu & Greeting in LINE Official Account Manager (`@808rqgna`)
- **Tile 1 (This Week):** `https://liff.line.me/2013071924-KZTXndl9/?ep=ep-01`
- **Tile 2 (Stops & Stamps):** `https://liff.line.me/2013071924-KZTXndl9/?ep=ep-01&tab=stops`
- **Tile 3 (Help / Respond):** Text message `Help / Respond` (paired with an auto-response keyword reply).
- Use `line-console/flex-episode-01.json` and `line-console/flex-teasers-carousel.json` for your Flex card broadcasts/replies.

## Step 3: Phone WebView Acceptance Check
- Open `https://liff.line.me/2013071924-KZTXndl9` on your phone inside LINE to confirm `LIFF WebView · Connected` appears in the bottom-right footer and all 4 beats, Fussa stops, and the Jan 24, 2027 Renda cohort work smoothly.
