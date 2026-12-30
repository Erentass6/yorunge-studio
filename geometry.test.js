"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { presets, palettes, drawing, svg, limits } = require("./geometry.js");

test("all preset paths close, use finite coordinates and fit the artboard", () => {
  for (const p of presets) {
    const lines = drawing(p);
    assert.equal(lines.length, p.layers);
    assert.equal(lines[0].stroke, palettes[p.palette].colors[0]);
    assert.equal(lines.at(-1).stroke, palettes[p.palette].colors.at(-1));
    for (const { d, stroke } of lines) {
      assert.match(stroke, /^#[0-9a-f]{6}$/);
      assert.match(d, /^M[\d .C]+Z$/);
      const coords = d.slice(1, -1).split(/[ C]/).map(Number);
      assert.deepEqual(coords.slice(0, 2), coords.slice(-2));
      assert.ok(coords.every(x => x >= 0 && x <= 1000));
      assert.equal(coords.length, p.petals * 12 * 6 + 2);
    }
  }
});

test("the smallest and largest slider combinations both work", () => {
  for (const i of [0, 1]) {
    const params = Object.fromEntries(Object.entries(limits).map(([k, v]) => [k, v[i]]));
    const lines = drawing({...params, palette: i});
    assert.equal(lines.length, params.layers);
    assert.doesNotMatch(svg(lines), /NaN|Infinity|undefined/);
  }
});

test("SVG includes exactly the visible layers and the requested background", () => {
  const lines = drawing(presets[2]).slice(0, 13);
  const clear = svg(lines, true);
  assert.equal((clear.match(/<path /g) || []).length, 13);
  assert.doesNotMatch(clear, /<rect/);
  assert.match(svg(lines), /<rect/);
  assert.match(clear, /viewBox="0 0 1000 1000"/);
  assert.ok(clear.endsWith("</svg>"));
});

test("a design is reproducible and palette changes leave curves intact", () => {
  const sample = {...presets[0], layers: 12};
  const lines = drawing(sample);
  assert.deepEqual(lines, drawing(sample));
  const other = drawing({...sample, palette: 4});
  assert.deepEqual(lines.map(p => p.d), other.map(p => p.d));
  assert.notEqual(lines[0].stroke, other[0].stroke);
});
