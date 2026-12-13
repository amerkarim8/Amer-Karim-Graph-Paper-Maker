# Amer Karim — Graph Paper Maker

The page is Arabic throughout: heading, labels, the sheet summary and every refusal message. Axis names and
numbers stay Latin, inside left-to-right spans.

Makes the graph paper a physics practical needs, in millimetres so what is on the
screen is what comes out of the printer: the sheet size, the smallest square, the
heavy lines, where the axes sit, and what each heavy square is worth.

Live page: <https://amerkarim8.github.io/Amer-Karim-Graph-Paper-Maker/>

## What it does

- a sheet of any size up to 500 mm, with 1, 2, 5 or 10 mm squares and a heavy
  line every whole number of squares;
- the axes anywhere on the sheet, with the numbers counting outward from that
  origin in both directions, so a graph of negative values fits;
- the numbers per heavy square set separately for x and y;
- the sheet as SVG, which prints at exact size and can be downloaded, with the
  labels optional.

## What it does not do

It does not plot data; for that use the lab graph plotter. It draws paper only,
with no title, table or margin furniture, and it prints at 100% only if the
printer is set not to scale the page.

## Why the numbers can be trusted

`lib.js` holds the geometry and is loaded by both the page and the test suite.
The suite checks the line counts both ways (a 100 mm sheet with 2 mm squares has
51 lines each way, 11 of them heavy), the axis labels on both sides of the origin
with the origin labelled once, the corner case with no negative labels, that
every line and every label ends up in the SVG, that labels can be turned off, and
the refusals: a zero or oversized sheet, a zero square, heavy lines that are not a
whole number of squares or are closer than the squares, axes off the sheet, and a
zero step.

## Run it

```sh
node --test        # 7 tests, Node 18 or newer
```

Open `index.html` in a browser. No build step, no network calls.

## Files

- `lib.js` — the sheet geometry and the SVG (UMD: `require("./lib.js")` in Node, `PaperLib` in the browser).
- `index.html` — the page, with print and download.
- `test/paper.test.mjs` — geometry tests and page wiring.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.