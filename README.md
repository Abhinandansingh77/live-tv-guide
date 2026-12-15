# Live TV guide: interactive prototype

Diagnal Design Test 2026. A 10-foot live TV guide for 500 channels, navigated with a D-pad only.

## Controls

| Remote | Keyboard |
|---|---|
| D-pad | Arrow keys |
| OK | Enter |
| Back | Esc or Backspace |
| (hide the key legend) | H |

The mouse is turned off on purpose: the brief allows only Up, Down, Left, Right, Back and OK.

## How it's organised

Three areas, top to bottom. Up and Down move between them, Left and Right move within them, and Back always goes up one level.

1. **Live now for you**: a row of recommended live programs from your own package. Focus starts here, so OK starts watching.
2. **Filters**: labelled chips (My channels, Recent, All channels, Sports, News…). Moving along them filters the grid below.
3. **The guide**: channels by time, with channel logos. The row that opens with focus is on the second line, and the content scrolls under it.

The big image and the details at the top always describe whatever is focused. "Now watching" in the top bar shows the channel playing behind the guide.

## What to try

1. Press OK on the first card to watch, then OK again to open the guide.
2. Press Down twice to reach the guide. Hold Down to scroll fast.
3. Press Up to reach the filters, move to Sports, and watch the guide update. Press Down to go into it.
4. Focus a locked channel (lock icon, grey logo) and press OK to see the "not in your package" sheet.
5. In the filters, tick **My channels**, then move to **Music** to see the empty state.
6. Choose **Recent**, then play **224** to see the playback error and retry.
7. Press Back from the guide to return to the filters, and again to return to the top.

## Files

- `index.html`: layout
- `styles.css`: tokens (Diagnal palette, Montserrat) and components
- `data.js`: 500 generated channels (seeded, so every run matches), packages and schedules
- `images.js`: maps each show to its photo in `assets/img` (see CREDITS.md)
- `app.js`: focus model, D-pad handling, states
- `assets/`: Montserrat and a subset of Tabler Icons, bundled so it works offline

## Deploy

No build step. Any static host works:

- **Vercel:** `npx vercel` in this folder, or drag the folder into vercel.com/new
- **GitHub Pages:** push to a repo, then Settings → Pages → deploy from the main branch

## Assumptions (not in the brief)

- Genres beyond sports, news and entertainment, package names, and which packages this user owns
- No catch-up TV, so the live column is the guide's left edge
- OK on a future program tunes to that channel now (reminders are out of scope)
- The video behind the guide is a stand-in animation

## Direct links to each screen

Add `?screen=` to the address to open a screen directly (useful for screenshots or importing into Figma). Add `&legend=0` to hide the key legend. A linked screen holds still until a key is pressed.

| Screen | Link |
|---|---|
| Full-screen player | `?screen=player` |
| Guide, scrolled into Sports | `?screen=grid` |
| Filters focused | `?screen=filters` |
| Locked channel sheet | `?screen=locked` |
| Empty filter | `?screen=empty` |
| Playback error | `?screen=error` |
