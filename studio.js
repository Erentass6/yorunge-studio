"use strict";
const { presets, palettes, limits, background, drawing, svg } = Yorunge;
const $ = id => document.getElementById(id);
const labels = {petals: "Yaprak sayısı", layers: "Katman sayısı", depth: "Kıvrım", twist: "Dönüş açısı"};
const actions = {undo: [], redo: []};
let settings = {...presets[0]};
let committed = {...settings};
let paths = [];
let shown = 0;
let animation = 0;
let repaint = 0;
let toastId;

function paint(canvas, shapes, {solid = false, thumbnail = false, start = 0, end = shapes.length} = {}) {
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / 1000;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (!start) {
    ctx.clearRect(0, 0, 1000, 1000);
    if (solid) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, 1000, 1000);
    }
  }
  ctx.lineWidth = thumbnail ? 9 : 1.35;
  ctx.lineJoin = "round";
  ctx.globalAlpha = thumbnail ? .94 : .86;
  for (let i = start; i < end; i++) {
    ctx.strokeStyle = shapes[i].stroke;
    ctx.stroke(new Path2D(shapes[i].d));
  }
  ctx.globalAlpha = 1;
}

function option(parent, name, onClick) {
  const button = document.createElement("button");
  button.setAttribute("aria-label", name);
  button.title = name;
  button.addEventListener("click", onClick);
  $(parent).append(button);
  return button;
}

for (const preset of presets) {
  const button = option("presets", preset.name, () => change(preset));
  const thumb = document.createElement("canvas");
  thumb.width = thumb.height = 192;
  thumb.setAttribute("aria-hidden", "true");
  paint(thumb, drawing({...preset, layers: 7}), {thumbnail: true});
  button.append(thumb, preset.name);
}
palettes.forEach(({name, colors}, index) => {
  const button = option("palettes", name, () => change({...settings, palette: index}));
  button.style.background = "linear-gradient(120deg," + colors.join(",") + ")";
  button.innerHTML = '<svg aria-hidden="true"><use href="#check"/></svg>';
});
for (const [key, text] of Object.entries(labels)) {
  const [min, max] = limits[key];
  const group = document.createElement("div");
  group.className = "control";
  group.innerHTML = '<label for="' + key + '">' + text + '</label>' +
    '<output id="' + key + 'Value" for="' + key + '"></output>' +
    '<input type="range" id="' + key + '" min="' + min + '" max="' + max + '">';
  $("parameters").append(group);
  $(key).addEventListener("input", e => {
    settings[key] = Number(e.target.value);
    stop();
    sync();
    if (!repaint) repaint = requestAnimationFrame(refresh);
  });
  $(key).addEventListener("change", commit);
}

function fill(input) {
  const percent = (input.value - input.min) / (input.max - input.min) * 100;
  input.style.setProperty("--level", percent + "%");
}

function sync() {
  for (const key of Object.keys(labels)) {
    $(key).value = settings[key];
    fill($(key));
    const suffix = key === "twist" ? "°" : key === "depth" ? "%" : "";
    $(key + "Value").value = settings[key] + suffix;
    $(key).setAttribute("aria-valuetext", settings[key] + suffix);
  }
  const preset = presets.find(p => p.name === settings.name);
  const custom = Object.keys(limits).some(k => settings[k] !== preset[k]);
  $("name").textContent = custom ? "Özel desen" : preset.name;
  $("paletteName").textContent = palettes[settings.palette].name;
  [...$("presets").children].forEach((btn, i) => btn.setAttribute("aria-pressed", !custom && presets[i] === preset));
  [...$("palettes").children].forEach((btn, i) => btn.setAttribute("aria-pressed", i === settings.palette));
  $("undoBtn").disabled = !actions.undo.length;
  $("redoBtn").disabled = !actions.redo.length;
}

function show(n, incremental = false) {
  const start = incremental && n > shown ? shown : 0;
  paint($("art"), paths, {start, end: n});
  shown = n;
  $("progress").value = n;
  fill($("progress"));
  $("count").textContent = n + " / " + paths.length;
  $("art").setAttribute("aria-label", palettes[settings.palette].name + " paletiyle " +
    settings.petals + " yapraklı geometrik desen, " + n + " katman");
}

function refresh() {
  cancelAnimationFrame(repaint);
  repaint = 0;
  stop();
  paths = drawing(settings);
  $("progress").max = paths.length;
  show(paths.length);
}

function commit() {
  if (Object.keys(settings).every(k => settings[k] === committed[k])) return;
  actions.undo.push(committed);
  if (actions.undo.length > 80) actions.undo.shift();
  actions.redo.length = 0;
  committed = {...settings};
  sync();
}

function change(next) {
  settings = {...next};
  commit();
  sync();
  refresh();
}

function travel(from, to) {
  if (!from.length) return;
  to.push(committed);
  committed = from.pop();
  settings = {...committed};
  sync();
  refresh();
}
$("undoBtn").onclick = () => travel(actions.undo, actions.redo);
$("redoBtn").onclick = () => travel(actions.redo, actions.undo);
$("resetBtn").onclick = () => change(presets.find(p => p.name === settings.name));
function randomInt(low, high) {
  return low + Math.floor(Math.random() * (high - low + 1));
}
$("random").onclick = () => change({
  ...settings, petals: randomInt(4, 17), layers: randomInt(18, 58),
  depth: randomInt(20, 84), twist: randomInt(-60, 60), palette: randomInt(0, palettes.length - 1)
});

function setIcon(id, icon, text) {
  const button = $(id);
  button.querySelector("use").setAttribute("href", "#" + icon);
  button.title = text;
  button.setAttribute("aria-label", text);
}

function stop() {
  cancelAnimationFrame(animation);
  animation = 0;
  setIcon("playBtn", "play", "Çizimi oynat");
}
$("playBtn").onclick = () => {
  if (animation) return stop();
  if (shown === paths.length) show(1);
  setIcon("playBtn", "pause", "Çizimi duraklat");
  const initial = shown;
  const start = performance.now();
  function frame(now) {
    const n = Math.min(paths.length, initial + Math.floor((now - start) / 85));
    if (n > shown) show(n, true);
    if (n < paths.length) animation = requestAnimationFrame(frame);
    else stop();
  }
  animation = requestAnimationFrame(frame);
};
$("progress").oninput = e => {
  stop();
  show(Number(e.target.value));
};

function expand() {
  const large = document.body.classList.toggle("expanded");
  document.querySelector("header").inert = large;
  document.querySelector("aside").inert = large;
  setIcon("expandBtn", large ? "shrink" : "expand", large ? "Önizlemeyi küçült" : "Önizlemeyi büyüt");
}
$("expandBtn").onclick = expand;
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.body.classList.contains("expanded")) expand();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    $(e.shiftKey ? "redoBtn" : "undoBtn").click();
  }
});

function tell(message) {
  clearTimeout(toastId);
  $("status").textContent = message;
  toastId = setTimeout(() => { $("status").textContent = ""; }, 2800);
}
function save(blob, extension) {
  if (!blob) return tell("Dosya oluşturulamadı. Tekrar deneyin.");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "yorunge-" + settings.petals + "-" + shown + "." + extension;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  tell(extension.toUpperCase() + " dosyası hazır.");
}

function snapshot() {
  if (repaint) refresh();
  stop();
  return paths.slice(0, shown);
}
$("png").onclick = () => {
  const output = document.createElement("canvas");
  output.width = output.height = 2400;
  paint(output, snapshot(), {solid: !$("alpha").checked});
  output.toBlob(blob => save(blob, "png"), "image/png");
};
$("svg").onclick = () => {
  save(new Blob([svg(snapshot(), $("alpha").checked)], {type: "image/svg+xml;charset=utf-8"}), "svg");
};

sync();
refresh();
