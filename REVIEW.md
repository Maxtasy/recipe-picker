# Project review

## Issues found and fixed on this branch
- **Accordion not accessible**: headers were clickable `div`s (no keyboard, no screen-reader state). Now `button`s with `aria-expanded` / `aria-controls`.
- **`innerHTML` with data**: recipe titles, ingredients and links were injected as HTML. Now built with `textContent`; links only render for `http(s)` and get `rel="noopener noreferrer"` (the old `target="_blank"` had none).
- **No error handling**: a failed `fetch` left a dead button. Now the button is disabled until recipes load and a message shows on failure.
- **Layout**: `height: 100vh` on `body` clipped/overflowed content on long lists; now `min-height`. Missing viewport meta tag added.
- **Accordion height** used `scrollHeight` in a fixed `max-height` (breaks on resize/wrap); now a CSS grid-row transition.
- **Typos in data**: `Gratinäse` -> `Gratinkäse`, `knoblauch` -> `Knoblauch`.
- **Design**: emoji in heading and Title Case button removed (design system: no emoji, sentence case); Maxtasy tokens, Schibsted Grotesk, indigo accent, dark theme by default and light theme via `prefers-color-scheme`, favicon, reduced-motion support. Tokens live in `design/` (copied from the skill).

## Suggested improvements (not done)
- Re-roll a single recipe, not just all five; "keep" a recipe and re-roll the rest.
- Tag recipes (`quick`, `kid-friendly`, `vegetarian`) and filter on them; add `minutes` and `servings` fields.
- Avoid repeats: remember last week's picks in `localStorage`.
- Generate a combined shopping list from the five picks (merge duplicate ingredients like Zwiebeln/Knoblauch).
- Add quantities and short steps to recipes; ingredients are currently names only.
- Most `link` fields are `null`: add links or a notes field.
- Language is mixed (English UI, German recipes): pick one or add `lang`.
- "Last updated" is hardcoded in `index.html`; derive it from git or a field in `recipes.json`.
- Add a tiny test for data validation (unique titles, non-empty ingredients) and a `package.json` with Prettier.
- The design system's CSS loads fonts and icons from CDNs; self-host if offline use matters.

## Added recipes (easy, family of 2 adults + 1 child)
Tortellini in Sahnesauce, Nudeln mit Tomatensauce und Mozzarella, Kartoffelsuppe mit Würstchen, Fischstäbchen mit Kartoffelpüree und Erbsen, Rührei mit Brot und Rohkost, Gemüse-Quesadillas, Reispfanne mit Hähnchen und Gemüse, Kartoffel-Gemüse-Pfanne mit Ei, Hot Dogs, Gemüsereis mit Spiegelei, Selbstgemachte Pizzabrötchen, Kaiserschmarrn, Linsensuppe mit Würstchen, Ofenkartoffeln mit Kräuterquark, Spinat mit Kartoffeln und Spiegelei.
All are mild in flavor, quick to make and easy to adapt for a child.
