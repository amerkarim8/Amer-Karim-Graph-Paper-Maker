import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const G = require("../lib.js");

test("a sheet of graph paper", () => {
  const s = G.sheet({ widthMm: 100, heightMm: 100, minorMm: 2, majorMm: 10 });
  assert.equal(s.ok, true);
  assert.equal(s.minorLines.length, 51 + 51, "51 lines each way, both ends included");
  assert.equal(s.majorLines.filter((l) => l.x !== undefined).length, 11);
  assert.equal(s.majorLines.filter((l) => l.y !== undefined).length, 11);
});

test("the numbers count from the origin in both directions", () => {
  const s = G.sheet({ widthMm: 100, heightMm: 100, originX: 50, originY: 50, stepX: 5, stepY: 2 });
  const xs = s.xTicks.map((t) => t.label);
  assert.ok(xs.includes(0) && xs.includes(10) && xs.includes(-10), "labels on both sides of the y axis");
  assert.equal(xs.filter((v) => v === 0).length, 1, "the origin is labelled once");
  const ys = s.yTicks.map((t) => t.label);
  assert.ok(ys.includes(4) && ys.includes(-4));
});

test("the axes can sit in the corner", () => {
  const s = G.sheet({ widthMm: 60, heightMm: 40, originX: 0, originY: 0 });
  assert.equal(s.ok, true);
  assert.equal(s.xTicks.filter((t) => t.label < 0).length, 0, "no negative labels when the axis is at the edge");
  assert.equal(Math.max.apply(null, s.xTicks.map((t) => t.mm)), 60);
});

test("bad paper is refused with a reason", () => {
  assert.equal(G.sheet({ widthMm: 0 }).ok, false);
  assert.equal(G.sheet({ widthMm: 900 }).ok, false);
  assert.equal(G.sheet({ minorMm: 0 }).ok, false);
  assert.match(G.sheet({ minorMm: 3, majorMm: 10 }).reason, /عددًا صحيحًا من المربعات الصغيرة/);
  assert.equal(G.sheet({ minorMm: 5, majorMm: 2 }).ok, false, "heavy lines closer than the squares");
  assert.equal(G.sheet({ originX: 500, widthMm: 100 }).ok, false);
  assert.equal(G.sheet({ stepX: 0 }).ok, false);
});

test("the svg has the sheet, the grid, the axes and the labels", () => {
  const s = G.sheet({ widthMm: 100, heightMm: 80, originX: 20, originY: 20 });
  const svg = G.toSvg(s);
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="100mm" height="80mm"/);
  assert.equal((svg.match(/<line /g) || []).length, s.minorLines.length + s.majorLines.length + 2, "every line is drawn");
  assert.equal((svg.match(/<text /g) || []).length, s.xTicks.length + s.yTicks.length - 2, "one label per tick, minus the origin");
  assert.match(svg, /<\/svg>$/);
});

test("labels can be turned off", () => {
  const s = G.sheet({ widthMm: 40, heightMm: 40 });
  assert.equal((G.toSvg(s, { label: false }).match(/<text /g) || []).length, 0);
  assert.equal(G.toSvg({ ok: false }), null);
});

test("the page loads the same library the tests run", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.PaperLib = api/);
  assert.match(html, /PaperLib\.sheet\(/);
  assert.match(html, /PaperLib\.toSvg\(/);
  assert.match(html, /Amer Karim/);
});