// Galleriet: masonry, stor visning med bladring, upload og "Hent alle billeder".
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plural = (n) => (n === 1 ? "1 billede" : `${n} billeder`);

const STEP = 40; // så mange vises ad gangen, før man trykker "Vis flere"
let photos = [];
let shown = STEP;
let picking = false;       // er man ved at sætte flueben?
const picked = new Set();  // de valgte billeders src

// ── Masonry: hvert billede lægges i den korteste kolonne. Målene kendes på forhånd,
// så intet hopper, mens billederne hentes, og de nyeste står altid øverst.
const wall = $("#photos");
function layout() {
  const items = [...wall.querySelectorAll(".photo")];
  if (!items.length) { wall.style.height = ""; return; }
  const width = wall.clientWidth;
  const gap = width < 600 ? 6 : 10;
  const cols = width < 600 ? 2 : width < 960 ? 3 : 4;
  const colW = (width - gap * (cols - 1)) / cols;
  const bottoms = Array(cols).fill(0);
  items.forEach((el) => {
    const p = photos[+el.dataset.i];
    const c = bottoms.indexOf(Math.min(...bottoms));
    const h = Math.round((colW * p.h) / p.w);
    Object.assign(el.style, { left: `${c * (colW + gap)}px`, top: `${bottoms[c]}px`, width: `${colW}px`, height: `${h}px` });
    bottoms[c] += h + gap;
  });
  wall.style.height = `${Math.max(...bottoms) - gap}px`;
}
let lastWidth = 0;
new ResizeObserver(() => {
  if (wall.clientWidth !== lastWidth) { lastWidth = wall.clientWidth; layout(); }
}).observe(wall);

const tile = (p, i) => `<li class="photo${picked.has(p.src) ? " is-picked" : ""}" data-i="${i}">
  <button type="button" aria-label="Billede ${i + 1} fra ${esc(p.by)}"${picking ? ` aria-pressed="${picked.has(p.src)}"` : ""}>
    <img src="${esc(p.thumb)}" width="${p.w}" height="${p.h}" alt="Billede fra ${esc(p.by)}" loading="lazy" decoding="async">
  </button></li>`;

function render() {
  const n = Math.min(shown, photos.length);
  wall.innerHTML = photos.length
    ? photos.slice(0, n).map(tile).join("")
    : `<li class="photos__empty">Ingen billeder endnu. Bliv den første til at lægge et op.</li>`;
  update();
}
function update() {
  layout();
  const rest = photos.length - Math.min(shown, photos.length);
  $("#photos-more").hidden = !rest;
  $("#photos-more button").textContent = `Vis flere (${rest} tilbage)`;
  $("#get-tools").hidden = !photos.length;
}
$("#photos-more button").addEventListener("click", () => {
  const from = shown;
  shown += STEP;
  wall.insertAdjacentHTML("beforeend", photos.slice(from, shown).map((p, i) => tile(p, from + i)).join(""));
  update();
  wall.children[from]?.querySelector("button").focus({ preventScroll: true });
});

export async function loadPhotos(api) {
  try {
    photos = await api("/api/photos");
    render();
  } catch {
    wall.innerHTML = `<li class="photos__empty">Billederne kunne ikke hentes. Genindlæs siden om lidt.</li>`;
    layout();
  }
}

// ── Stor visning. Den lille udgave vises straks, og den store tager over, når den er hentet.
const box = $("#lightbox");
const big = $("img", box);
let at = 0;
function show(i) {
  at = (i + photos.length) % photos.length;
  const p = photos[at];
  const now = at;
  big.width = p.w; big.height = p.h;
  big.style.setProperty("--ratio", p.w / p.h);
  big.src = p.thumb;
  big.alt = `Billede fra ${p.by}`;
  $(".lightbox__caption", box).textContent = `Lagt op af ${p.by}`;
  $(".lightbox__count", box).textContent = `${at + 1} af ${photos.length}`;
  const full = new Image();
  full.onload = () => { if (box.open && at === now) big.src = full.src; };
  full.src = p.src;
}
wall.addEventListener("click", (e) => {
  const li = e.target.closest(".photo");
  if (!li) return;
  if (picking) {
    const { src } = photos[+li.dataset.i];
    if (!picked.delete(src)) picked.add(src);
    return showPicked();
  }
  box.showModal();
  show(+li.dataset.i);
});
box.addEventListener("click", (e) => {
  if (e.target === box) box.close();
  const step = e.target.closest("[data-step]");
  if (step) show(at + +step.dataset.step);
});
box.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") show(at - 1);
  if (e.key === "ArrowRight") show(at + 1);
});
let touch = null;
box.addEventListener("touchstart", (e) => {
  touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
}, { passive: true });
box.addEventListener("touchend", (e) => {
  if (!touch || (window.visualViewport?.scale ?? 1) > 1.05) return;
  const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
  touch = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
}, { passive: true });

// ── Vælg billeder med flueben
const pickbar = $("#pickbar");
function showPicked() {
  wall.classList.toggle("is-picking", picking);
  document.body.classList.toggle("is-picking", picking);
  pickbar.hidden = !picking;
  for (const li of wall.querySelectorAll(".photo")) {
    const on = picked.has(photos[+li.dataset.i].src);
    li.classList.toggle("is-picked", on);
    const btn = li.firstElementChild;
    if (picking) btn.setAttribute("aria-pressed", on); else btn.removeAttribute("aria-pressed");
  }
  const n = picked.size;
  $(".pickbar__count", pickbar).textContent = n ? `${n} valgt` : "Tryk på billederne";
  $("#pick-all").textContent = n === photos.length ? "Fravælg alle" : "Vælg alle";
  $("#pick-get").disabled = !n;
}
function setPicking(on) {
  picking = on;
  picked.clear();
  showPicked();
}
$("#pick").addEventListener("click", () => {
  setPicking(true);
  wall.scrollIntoView({ block: "start" });
});
$("#pick-cancel").addEventListener("click", () => setPicking(false));
$("#pick-all").addEventListener("click", () => {
  if (picked.size === photos.length) picked.clear();
  else photos.forEach((p) => picked.add(p.src));
  showPicked();
});
$("#pick-get").addEventListener("click", () => download(photos.filter((p) => picked.has(p.src))));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && picking && !dl.open) setPicking(false); });

// ── Upload
export function initUpload(upload) {
  $("#upload").addEventListener("change", async (e) => {
    const input = e.target;
    const files = [...input.files];
    const status = $("#upload-status");
    let done = 0, failed = 0;
    for (const f of files) {
      status.textContent = `Lægger billede ${done + failed + 1} af ${files.length} op …`;
      try {
        const { photo } = await upload("/api/photos", f);
        photos.unshift(photo);
        done++;
      } catch { failed++; }
    }
    status.textContent = failed
      ? `${plural(done)} lagt op. ${failed} fejlede. Prøv dem igen.`
      : `${done === 1 ? "Billedet er" : `${done} billeder er`} lagt op.`;
    input.value = "";
    if (done) { render(); if (picking) showPicked(); }
  });
}

// ── Hent billeder (alle eller de valgte)
// iPhone/iPad: delearket kan gemme direkte i Fotos, men kun nogle stykker ad gangen.
// Alle andre: én ZIP-fil, der pakkes i browseren (et enkelt billede hentes som det er).
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const canShare = () => {
  try { return isIOS && navigator.canShare({ files: [new File(["x"], "x.jpg", { type: "image/jpeg" })] }); } catch { return false; }
};
const BATCH = 25;
const dl = $("#getall");
const bar = $("progress", dl), text = $(".getall__text", dl), go = $(".getall__go", dl), alt = $(".getall__alt", dl);
let job = null;

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const when = (p) => new Date(p.at.replace(/T(\d\d)-(\d\d)-(\d\d)-(\d+)Z/, "T$1:$2:$3.$4Z"));
async function fetchPhoto(p, n, signal) {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(p.src, { credentials: "same-origin", signal });
      if (!r.ok) throw new Error(r.status);
      const blob = await r.blob();
      const name = `nytaar-2027-${String(n).padStart(3, "0")}-${p.byId}.${EXT[blob.type] || "jpg"}`;
      return new File([blob], name, { type: blob.type, lastModified: +when(p) });
    } catch (e) {
      if (signal.aborted || attempt === 3) throw e;
      await new Promise((ok) => setTimeout(ok, 600 * attempt));
    }
  }
}
// Henter 4 ad gangen og beholder rækkefølgen
async function fetchMany(list, first, signal, onStep) {
  const out = [];
  let next = 0, done = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < list.length) {
      const i = next++;
      out[i] = await fetchPhoto(list[i], first + i, signal);
      onStep(++done);
    }
  }));
  return out;
}

const fail = (e, signal, retry) => {
  if (signal.aborted) return;
  console.error(e);
  text.textContent = "Forbindelsen røg undervejs. Prøv igen, så fortsætter vi.";
  ready("Prøv igen", retry);
};
function busy(label, max) {
  text.textContent = label;
  bar.hidden = false; bar.max = max; bar.value = 0;
  go.hidden = true;
}
function ready(label, fn) {
  bar.hidden = true;
  go.hidden = false; go.disabled = false; go.textContent = label; go.onclick = fn;
}

async function saveZip(list, signal) {
  alt.hidden = true;
  busy(`Henter ${plural(list.length)} …`, list.length);
  try {
    const files = await fetchMany(list, 1, signal, (n) => { bar.value = n; text.textContent = `Henter billede ${n} af ${list.length} …`; });
    const single = files.length === 1;
    if (!single) text.textContent = "Pakker billederne …";
    const url = URL.createObjectURL(single ? files[0] : await (await import("./zip.js")).zip(files));
    if (signal.aborted) return URL.revokeObjectURL(url);
    const save = () => {
      const a = document.createElement("a");
      a.href = url; a.download = single ? files[0].name : "nytaar-2027-billeder.zip";
      document.body.append(a); a.click(); a.remove();
    };
    signal.addEventListener("abort", () => setTimeout(() => URL.revokeObjectURL(url), 60000));
    save();
    text.textContent = `${single ? "Billedet er hentet." : `${plural(list.length)} er samlet i én ZIP-fil.`} Du finder den i din mappe med overførsler.`;
    ready("Gem filen igen", save);
  } catch (e) { fail(e, signal, () => saveZip(list, signal)); }
}

async function saveToPhotos(list, from, signal) {
  if (from >= list.length) {
    text.textContent = "Så er billederne gemt. God fornøjelse!";
    alt.hidden = true;
    return ready("Færdig", () => dl.close());
  }
  const part = list.slice(from, from + BATCH);
  const to = from + part.length;
  const range = list.length > BATCH ? `${from + 1}-${to} af ${list.length}` : plural(list.length);
  busy(`Gør ${range} klar …`, part.length);
  try {
    const files = await fetchMany(part, from + 1, signal, (n) => (bar.value = n));
    if (signal.aborted) return;
    text.textContent = `${list.length > BATCH ? `Billede ${range}` : range} er klar. Tryk på knappen, og vælg "Gem ${part.length === 1 ? "billede" : "billeder"}" i menuen.`;
    ready("Gem i Fotos", async () => {
      go.disabled = true;
      try {
        await navigator.share({ files });
        saveToPhotos(list, to, signal);
      } catch (e) {
        go.disabled = false;
        if (e.name !== "AbortError") { console.error(e); text.textContent = "Det gik ikke. Prøv igen, eller hent dem som ZIP-fil."; }
      }
    });
  } catch (e) { fail(e, signal, () => saveToPhotos(list, from, signal)); }
}

function download(chosen) {
  job = new AbortController();
  const { signal } = job;
  const list = [...chosen].reverse(); // ældste først, så aftenen ligger i rækkefølge
  $("#getall-title").textContent = list.length === photos.length ? "Hent alle billeder" : `Hent ${plural(list.length)}`;
  dl.showModal();
  if (canShare()) {
    alt.hidden = false;
    alt.textContent = list.length === 1 ? "Hent som fil i stedet" : "Hent som ZIP-fil i stedet";
    alt.onclick = () => { job.abort(); job = new AbortController(); saveZip(list, job.signal); };
    saveToPhotos(list, 0, signal);
  } else saveZip(list, signal);
}
$("#get-all").addEventListener("click", () => download(photos));
dl.addEventListener("close", () => job?.abort());
dl.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) dl.close(); });
