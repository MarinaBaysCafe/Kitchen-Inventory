const BASE = "cafe-inventory-v1", $ = id => document.getElementById(id);
let KEY = BASE, db, canSave = true, editing = false;
const defaults = () => ({ Kitchen: Object.entries(ITEMS.Kitchen).map(([name, names]) => ({ name, v: 3, items: names.map(entry => {
  const [n, key = n] = entry.split("~");
  return { id: "Kitchen|" + key, name: n };
}) })) });
const valid = d => d && typeof d.days === "object" && d.days !== null &&
  (!d.catalog || Array.isArray(d.catalog.Kitchen) && Object.values(d.catalog).every(c => Array.isArray(c) && c.every(g => Array.isArray(g.items))));
// Moves a saved list into the current categories, keeping renames, added items and deletions.
function regroup(old) {
  const home = new Map(defaults().Kitchen.flatMap(g => g.items.map(i => [i.id, { group: g.name, name: i.name }])));
  const groups = defaults().Kitchen.map(g => ({ ...g, items: [] }));
  const previous = ["Kitchen", "Production", "Comis / Chiller", "Gulay"];
  for (const g of old) for (const item of g.items) {
    const known = home.get(item.id), target = known?.group || (previous.includes(g.name) ? "Other" : g.name);
    let into = groups.find(x => x.name === target);
    if (!into) groups.push(into = { name: target, v: 3, items: [] });
    // Only an untouched name takes the new "(production)" label.
    into.items.push(known && known.name === item.name + " (production)" ? { ...item, name: known.name } : item);
  }
  groups.forEach(g => g.items.sort((a, b) => a.name.localeCompare(b.name)));
  return { Kitchen: groups.filter(g => g.items.length) };
}
const merge = c => c.Kitchen?.some(g => g.v === 3) ? c : c.Kitchen?.some(g => g.v === 2) ? regroup(c.Kitchen) : defaults();
// Loads the records kept under one key (one per signed-in user, plus the signed-out one).
function load(key) {
  KEY = key; db = { days: {} }; canSave = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const d = JSON.parse(raw); if (!valid(d)) throw 0; db = d; }
  } catch { canSave = false; alert("Saved data could not be read. Nothing will be overwritten. Restore a backup."); }
  db.catalog = merge(db.catalog || defaults());
  db.dirty ||= {};
}
load(BASE);

const persist = () => {
  if (!canSave) return;
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch { alert("Could not save. Download a backup now."); }
};
// Pass a date when a day changed; leave it out when the list or branch changed.
const save = date => {
  if (date) { db.days[date].t = Date.now(); db.dirty[date] = 1; }
  else { db.metaT = Date.now(); db.dirty._meta = 1; }
  persist(); window.onsaved?.();
};
const saveAll = () => { Object.keys(db.days).forEach(save); save(); };
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const round = n => Math.round(n * 100) / 100;
const has = v => v !== undefined && v !== "";

// Opening defaults to the previous closing, unless typed in.
function calc(key, date) {
  let close = "", row;
  for (const day of Object.keys(db.days).filter(d => d < date).sort()) {
    const e = db.days[day].items[key];
    if (e) close = compute(e, close).ci;
  }
  return compute(db.days[date]?.items[key] || {}, close);
}
function compute(e, prev) {
  const oi = has(e.oi) ? +e.oi : prev;
  const used = [oi, e.in, e.out].some(has);
  const total = used ? round(+oi + +(e.in || 0)) : "";
  const ci = used ? round(total - +(e.out || 0)) : "";
  return { e, prev, total, ci };
}

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids); return n;
}

function render() {
  const date = $("date").value, q = editing ? "" : $("search").value.toLowerCase();
  $("who").value = db.days[date]?.who || "";
  paintBranch();
  $("edit").textContent = editing ? "Done editing" : "Edit list";
  $("search").hidden = $("cols").hidden = editing;
  $("list").replaceChildren();
  if (editing) return renderEditor();
  for (const g of db.catalog.Kitchen) {
    const shown = g.items.filter(i => i.name.toLowerCase().includes(q));
    if (shown.length) $("list").append(el("h2", { textContent: g.name }), ...shown.map(i => row(i.name, i.id, date)));
  }
  if (!$("list").children.length) $("list").textContent = q ? "No items match your search." : "No items yet. Tap Edit list to add some.";
}

const branches = () => [...new Set([...(db.branches || []), db.branch].filter(Boolean))];
function paintBranch() {
  const option = (value, text = value) => el("option", { value, textContent: text });
  $("branch").replaceChildren(option("", "Select branch"), ...branches().map(b => option(b)), option("+add", "+ Add branch…"),
    ...(db.branch ? [option("-remove", "− Remove this branch")] : []));
  $("branch").value = db.branch || "";
}

const commit = () => { save(); render(); };
const button = (text, onclick, label = text) => { const b = el("button", { textContent: text, onclick }); b.setAttribute("aria-label", label); return b; };
function nameInput(obj, label) {
  const input = el("input", { value: obj.name });
  input.setAttribute("aria-label", label);
  input.onchange = () => { obj.name = input.value.trim() || obj.name; input.value = obj.name; save(); };
  return input;
}
function renderEditor() {
  const groups = db.catalog.Kitchen;
  for (const g of groups) {
    $("list").append(el("div", { className: "edit group" }, nameInput(g, "Category name"),
      button("Delete", () => {
        if (!confirm(`Delete "${g.name}" and its ${g.items.length} items?`)) return;
        groups.splice(groups.indexOf(g), 1); commit();
      }, "Delete category " + g.name)));
    for (const item of g.items) {
      const move = el("select", {}, ...groups.map((x, i) => el("option", { value: i, textContent: x.name, selected: x === g })));
      move.setAttribute("aria-label", "Move " + item.name + " to category");
      move.onchange = () => { g.items.splice(g.items.indexOf(item), 1); groups[move.value].items.push(item); commit(); };
      $("list").append(el("div", { className: "edit" }, nameInput(item, "Item name"), move,
        button("✕", () => {
          if (!confirm(`Delete "${item.name}"?`)) return;
          g.items.splice(g.items.indexOf(item), 1); commit();
        }, "Delete " + item.name)));
    }
    $("list").append(button("Add item", () => {
      const name = prompt("Item name")?.trim();
      if (name) { g.items.push({ id: "Kitchen|" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name }); commit(); }
    }));
  }
  $("list").append(button("Add category", () => {
    const name = prompt("Category name")?.trim();
    if (name) { groups.push({ name, items: [] }); commit(); }
  }));
}

function row(name, key, date) {
  const ci = el("output");
  const box = el("div", { className: "row" }, el("span", { textContent: name })), inputs = {};
  const paint = () => {
    const r = calc(key, date);
    inputs.oi.placeholder = r.prev;
    ci.value = r.ci;
    box.classList.toggle("bad", r.ci !== "" && r.ci < 0);
  };
  for (const f of ["oi", "in", "out"]) {
    const field = inputs[f] = el("input", { type: "number", min: 0, step: "any", inputMode: "decimal", enterKeyHint: "next", value: db.days[date]?.items[key]?.[f] ?? "" });
    field.dataset.f = f;
    field.setAttribute("aria-label", `${name} ${f.toUpperCase()}`);
    field.onfocus = () => field.select();
    // Enter moves down the same column.
    field.onkeydown = ev => {
      if (ev.key !== "Enter") return;
      ev.preventDefault();
      const col = [...document.querySelectorAll(`input[data-f="${f}"]`)];
      const next = col[col.indexOf(field) + 1];
      next ? next.focus() : field.blur();
    };
    field.oninput = () => {
      if (field.validity.badInput) return;
      const day = db.days[date] ||= { who: $("who").value, items: {} };
      const e = day.items[key] ||= {};
      if (field.value === "") delete e[f]; else e[f] = Math.max(0, +field.value);
      if (!Object.keys(e).length) delete day.items[key];
      save(date); paint();
    };
    box.append(field);
  }
  box.append(ci); paint(); return box;
}

function download(name, text, type) {
  const a = el("a", { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("csv").onclick = () => {
  const date = $("date").value, q = v => `"${String(v).replace(/"/g, '""').replace(/^[=+\-@](?!\d)/, "'$&")}"`;
  const rows = [["Date", date, "Person in charge", $("who").value, "Branch", db.branch || ""], ["Area", "Category", "Item", "OI", "IN", "TOTAL", "OUT", "CI"]];
  for (const [a, groups] of Object.entries(db.catalog))
    for (const { name: g, items } of groups)
      for (const { id, name: n } of items) {
        const r = calc(id, date);
        rows.push([a, g, n, has(r.e.oi) ? r.e.oi : r.prev, r.e.in ?? "", r.total, r.e.out ?? "", r.ci]);
      }
  download(`inventory-${date}.csv`, "\ufeff" + rows.map(r => r.map(q).join(",")).join("\r\n"), "text/csv");
};
// Always one Letter page in two columns: row height and font shrink as the list grows.
$("pdf").onclick = () => {
  const date = $("date").value, doc = new jspdf.jsPDF({ unit: "pt", format: "letter" });
  const rows = db.catalog.Kitchen.flatMap(g => [{ group: g.name }, ...g.items.map(i => {
    const r = calc(i.id, date);
    return { group: g.name, cells: [i.name, has(r.e.oi) ? r.e.oi : r.prev, r.e.in ?? "", r.total, r.e.out ?? "", r.ci].map(String) };
  })]);
  // Split where the taller column is shortest. A category cut in two gets its name repeated.
  let columns = [rows, []];
  for (let k = 1; k < rows.length; k++) {
    if (!rows[k - 1].cells) continue; // never leave a category name at the bottom
    const right = rows[k].cells ? [{ group: rows[k].group + " (cont.)" }, ...rows.slice(k)] : rows.slice(k);
    if (Math.max(k, right.length) < Math.max(columns[0].length, columns[1].length)) columns = [rows.slice(0, k), right];
  }
  const M = 24, TOP = 58, GAP = 12, W = (612 - 2 * M - GAP) / 2;
  const widths = [W - 5 * 27, 27, 27, 27, 27, 27];
  const h = Math.min(14, (792 - TOP - M) / (Math.max(columns[0].length, columns[1].length) + 1));
  const size = Math.min(9, h * .75);
  // Draws one bordered cell, shrinking text that is too wide for it.
  const cell = (text, x, y, w, { fill, color = [36, 20, 15], bold, center } = {}) => {
    if (fill) doc.setFillColor(...fill);
    doc.rect(x, y, w, h, fill ? "FD" : "S");
    doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(...color);
    const tw = doc.getTextWidth(text);
    if (tw > w - 4) doc.setFontSize(size * (w - 4) / tw);
    doc.text(text, center ? x + w / 2 : x + 2, y + h / 2, { baseline: "middle", align: center ? "center" : "left" });
  };
  doc.setFontSize(14); doc.text(`Kitchen Inventory${db.branch ? " - " + db.branch : ""}`, M, 32);
  doc.setFontSize(9); doc.text(`Date: ${date}    Person in charge: ${$("who").value}`, M, 47);
  doc.setDrawColor(120, 110, 100); doc.setLineWidth(.5);
  columns.forEach((list, c) => {
    if (!list.length) return;
    const left = M + c * (W + GAP);
    let x = left, y = TOP;
    ["Item", "OI", "IN", "TOTAL", "OUT", "CI"].forEach((t, i) => {
      cell(t, x, y, widths[i], { fill: [23, 67, 90], color: [255, 255, 255], bold: true, center: i > 0 }); x += widths[i];
    });
    for (const row of list) {
      y += h; x = left;
      if (!row.cells) cell(row.group, x, y, W, { fill: [158, 123, 83], bold: true });
      else row.cells.forEach((t, i) => { cell(t, x, y, widths[i], { center: i > 0 }); x += widths[i]; });
    }
  });
  doc.save(`kitchen-inventory-${date}.pdf`);
};
$("share").onclick = () => {
  const date = $("date").value, items = [];
  for (const g of db.catalog.Kitchen)
    for (const { id, name } of g.items) {
      const r = calc(id, date);
      if (r.ci !== "") items.push({ id, name, category: g.name, oi: +r.total - +(r.e.in || 0), in: r.e.in, out: r.e.out });
    }
  if (!items.length) return alert("No counts to share for this date.");
  download(`kitchen-record-${date}.json`, JSON.stringify({ type: "kitchen-record", date, branch: db.branch || "", who: $("who").value, items }), "application/json");
};
$("open").onchange = async ev => {
  const file = ev.target.files[0]; if (!file) return;
  try {
    const r = JSON.parse(await file.text());
    const num = v => v === undefined || Number.isFinite(v);
    if (r.type !== "kitchen-record" || !/^\d{4}-\d\d-\d\d$/.test(r.date) || !r.items.every(i => /^(Kitchen|Stockroom)\|/.test(i.id) && typeof i.name === "string" && typeof i.category === "string" && [i.oi, i.in, i.out].every(num))) throw 0;
    if (!confirm(`Add the ${r.date} record from ${r.who || "unknown"} (${r.branch || "no branch"}) to your records? It replaces your counts for that date.`)) return;
    const groups = db.catalog.Kitchen, day = { who: String(r.who || ""), items: {} };
    for (const { id, name, category, ...e } of r.items) {
      if (!groups.some(g => g.items.some(i => i.id === id))) {
        let g = groups.find(x => x.name === category);
        if (!g) groups.push(g = { name: category, items: [] });
        g.items.push({ id, name });
      }
      day.items[id] = JSON.parse(JSON.stringify(e));
    }
    db.days[r.date] = day; save(r.date); save();
    $("date").value = r.date; render();
  } catch { alert("That is not a shared record file."); }
  finally { ev.target.value = ""; }
};
$("backup").onclick = () => download(`inventory-backup-${today()}.json`, JSON.stringify(db), "application/json");
$("restore").onchange = async ev => {
  const file = ev.target.files[0]; if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (!valid(d) || !Object.values(d.days).every(x => x?.items)) throw 0;
    if (!confirm("Replace all data on this device with this backup?")) return;
    db = d; db.catalog = merge(db.catalog || defaults()); db.dirty = {}; delete db.since; canSave = true; saveAll(); render();
  } catch { alert("That is not an inventory backup file."); }
  finally { ev.target.value = ""; }
};
$("edit").onclick = () => { editing = !editing; render(); scrollTo(0, 0); };
$("date").value = today();
$("date").onchange = () => { $("date").value ||= today(); render(); };
$("search").oninput = render;
$("who").oninput = () => { const d = $("date").value; (db.days[d] ||= { items: {} }).who = $("who").value; save(d); };
$("branch").onchange = () => {
  const choice = $("branch").value, list = branches();
  if (choice === "+add") {
    const name = prompt("Branch name")?.trim().slice(0, 60);
    if (name && !["+add", "-remove"].includes(name)) { db.branches = [...new Set([...list, name])]; db.branch = name; save(); }
  } else if (choice === "-remove") {
    if (confirm(`Remove "${db.branch}" from the branch list?`)) { db.branches = list.filter(b => b !== db.branch); db.branch = ""; save(); }
  } else { db.branches = list; db.branch = choice; save(); }
  paintBranch();
};
// Theme is a per-device choice; empty means follow the system.
const setTheme = t => { document.documentElement.dataset.theme = t; $("theme").value = t; };
try { setTheme(localStorage.getItem("kitchen-theme") || ""); } catch { setTheme(""); }
$("theme").onchange = () => {
  const t = $("theme").value; setTheme(t);
  try { localStorage.setItem("kitchen-theme", t); } catch {}
};
render();
