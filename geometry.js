/* The same curves drive the preview, vector export and PNG renderer. */
(function (root) {
  "use strict";
  const presets = [
    { name: "Gelgit", petals: 9, layers: 52, depth: 64, twist: 44, palette: 0 },
    { name: "Hare", petals: 16, layers: 40, depth: 36, twist: -12, palette: 1 },
    { name: "Yonca", petals: 5, layers: 62, depth: 80, twist: 26, palette: 2 },
    { name: "Pusula", petals: 12, layers: 34, depth: 49, twist: -36, palette: 3 }
  ];
  const palettes = [
    { name: "Kutup ışıkları", colors: ["#44ffdf", "#4cd6ff", "#8089ff", "#ba83ff", "#ff9ae4"] },
    { name: "Gün batımı", colors: ["#ffe992", "#ffb949", "#ff7043", "#ff537e", "#f18efa"] },
    { name: "Okyanus", colors: ["#ceff74", "#47ffaf", "#3ee3d9", "#4dc9ff", "#4385ff"] },
    { name: "Kehribar", colors: ["#fffbde", "#fdde8c", "#ffb534", "#f88435", "#ff673f"] },
    { name: "Porselen", colors: ["#ffffff", "#e7efff", "#c4d1ea", "#aebbd1", "#8c98ac"] }
  ];
  const limits = { petals: [3, 20], layers: [5, 80], depth: [5, 95], twist: [-90, 90] };
  const background = "#090d19";

  function colorAt(colors, u) {
    const x = u * (colors.length - 1);
    const index = Math.min(colors.length - 2, Math.floor(x));
    return "#" + [1, 3, 5].map(offset => {
      const channel = i => parseInt(colors[i].slice(offset, offset + 2), 16);
      const a = channel(index);
      const b = channel(index + 1);
      return Math.round(a + (b - a) * (x - index)).toString(16).padStart(2, "0");
    }).join("");
  }

  // Two rotating vectors form a closed curve. Its second harmonic controls
  // the loops. Cubic Hermite interpolation keeps large exports smooth.
  function curve({petals, depth, twist}, u) {
    const k = 1 - petals;
    const spin = (u - .5) * twist * Math.PI / 180 - Math.PI / 2;
    const outer = 449 * (.54 + .46 * u);
    const loop = depth / 100 * (.77 - .38 * u);
    const a = outer * (1 - loop);
    const b = outer * loop;
    const segments = petals * 12;
    const step = 2 * Math.PI / segments;
    function point(t) {
      const ca = Math.cos(t + spin), sa = Math.sin(t + spin);
      const cb = Math.cos(k * t + spin), sb = Math.sin(k * t + spin);
      return [
        500 + a * ca + b * cb, 500 + a * sa + b * sb,
        (-a * sa - k * b * sb) * step / 3,
        (a * ca + k * b * cb) * step / 3
      ];
    }
    const pair = (x, y) => x.toFixed(2) + " " + y.toFixed(2);
    let last = point(0);
    let path = "M" + pair(last[0], last[1]);
    for (let i = 1; i <= segments; i++) {
      const next = point(i * step);
      path += "C" + pair(last[0] + last[2], last[1] + last[3]) + " " +
        pair(next[0] - next[2], next[1] - next[3]) + " " + pair(next[0], next[1]);
      last = next;
    }
    return path + "Z";
  }

  function drawing(settings) {
    const colors = palettes[settings.palette].colors;
    return Array.from({length: settings.layers}, (_, i) => {
      const u = i / (settings.layers - 1);
      return { d: curve(settings, u), stroke: colorAt(colors, u) };
    });
  }

  function svg(paths, transparent = false) {
    const backdrop = transparent ? "" : '<rect width="1000" height="1000" fill="' + background + '"/>';
    const lines = paths.map(p => '<path stroke="' + p.stroke + '" d="' + p.d + '"/>');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="2400" viewBox="0 0 1000 1000">' +
      '<title>Yörünge Studio</title>' + backdrop +
      '<g fill="none" stroke-width="1.35" stroke-opacity=".86" stroke-linejoin="round">' +
      lines.join("\n") + '</g></svg>';
  }

  const api = { presets, palettes, limits, background, drawing, svg };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Yorunge = api;
})(globalThis);
