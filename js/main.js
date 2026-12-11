import { event, menu, photos, guests } from "./content.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isPlaceholder = (s = "") => /^\[.*\]$/.test(s.trim());
const ph = (s) => (isPlaceholder(s) ? ` class="is-placeholder"` : "");

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

// ── Faste tekster
const binds = {
  "host-line": `Nytårsaften hos ${event.host}`,
  "host-sign": `Kærlig hilsen ${event.host}`,
  arrival: event.arrival,
  place: event.place,
  dresscode: event.dresscode,
  intro: event.intro,
};
document.querySelectorAll("[data-bind]").forEach((el) => {
  const v = binds[el.dataset.bind];
  if (v == null) return;
  el.textContent = v;
  el.classList.toggle("is-placeholder", /\[.*\]/.test(v));
});

// ── Menu
$("#courses").innerHTML = menu
  .map(
    (c, i) => `
    <li class="course">
      <span class="course__num" aria-hidden="true">${ROMAN[i] ?? i + 1}</span>
      <p class="course__name">${esc(c.course)}</p>
      <p class="course__dish"><span${ph(c.dish)}>${esc(c.dish)}</span></p>
      ${c.note ? `<p class="course__note"><span${ph(c.note)}>${esc(c.note)}</span></p>` : ""}
      ${c.pairing ? `<p class="course__pairing">Serveres med <span${ph(c.pairing)}>${esc(c.pairing)}</span></p>` : ""}
    </li>`
  )
  .join("");

// ── Billeder
export function renderPhotos(list) {
  $("#photos").innerHTML = list
    .map((p, i) => {
      const shape = p.shape ? ` photo--${p.shape}` : "";
      if (!p.src) {
        return `<li class="photo photo--empty${shape}"><span>${esc(p.alt || "Billede kommer")}</span></li>`;
      }
      return `<li class="photo${shape}">
        <button type="button" data-i="${i}" aria-label="Vis større: ${esc(p.alt)}">
          <img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" decoding="async">
        </button></li>`;
    })
    .join("");
}
renderPhotos(photos);

const box = $("#lightbox");
$("#photos").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-i]");
  if (!btn) return;
  const p = photos[+btn.dataset.i];
  $("img", box).src = p.src;
  $("img", box).alt = p.alt;
  $(".lightbox__caption", box).textContent = p.alt;
  box.showModal();
});
box.addEventListener("click", (e) => { if (e.target === box) box.close(); });

// ── Gæster
const initials = (name) =>
  isPlaceholder(name) ? "?" : name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");

$("#people").innerHTML = guests
  .map(
    (g) => `
    <li class="person">
      <div class="person__portrait">
        ${g.photo
          ? `<img src="${esc(g.photo)}" alt="" loading="lazy">`
          : `<span class="person__mono" aria-hidden="true">${esc(initials(g.name))}</span>`}
      </div>
      <h3 class="person__name"><span${ph(g.name)}>${esc(g.name)}</span></h3>
      <p class="person__line"><span${ph(g.line)}>${esc(g.line)}</span></p>
      <p class="person__text"><span${ph(g.text)}>${esc(g.text)}</span></p>
    </li>`
  )
  .join("");

// ── Nedtælling
const target = new Date(event.start).getTime();
const cd = $("#countdown");
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function tick() {
  const ms = target - Date.now();
  if (ms <= 0) {
    const since = -ms;
    cd.textContent = since < 7 * 3600e3 ? "Festen er i gang." : since < 14 * 3600e3 ? "Godt nytår." : "Tak for en fantastisk aften.";
    return;
  }
  const d = Math.floor(ms / 864e5);
  const h = Math.floor((ms % 864e5) / 36e5);
  const m = Math.floor((ms % 36e5) / 6e4);
  const parts = d > 0
    ? [plural(d, "dag", "dage"), plural(h, "time", "timer"), plural(m, "minut", "minutter")]
    : [plural(h, "time", "timer"), plural(m, "minut", "minutter"), plural(Math.floor((ms % 6e4) / 1e3), "sekund", "sekunder")];
  cd.textContent = `Om ${parts.slice(0, -1).join(", ")} og ${parts.at(-1)}`;
}
tick();
setInterval(tick, 1000);
