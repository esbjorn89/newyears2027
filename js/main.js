import { event, menu, menuInfo, photos, guests, heroImages, schedule, practical } from "./content.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isPlaceholder = (s = "") => /^\[.*\]$/.test(s.trim());
const ph = (s) => (isPlaceholder(s) ? ` class="is-placeholder"` : "");

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

// ── Faste tekster
const binds = {
  "host-line": `Nytårsaften hos ${event.host}`,
  signoff: event.signoff,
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

// ── Program og praktisk
$("#schedule").innerHTML = schedule
  .map((s) => `<li class="slot">
      <span class="slot__time">${esc(s.time)}</span>
      <div class="slot__body"><p class="slot__title">${esc(s.title)}</p>${s.note ? `<p class="slot__note">${esc(s.note)}</p>` : ""}</div>
    </li>`)
  .join("");
$("#practical").innerHTML = `
  <p class="price"><span class="price__num">${esc(practical.price)}</span> <span class="price__unit">${esc(practical.priceUnit)}</span></p>
  <h3 class="info__head script">Prisen dækker</h3>
  <ul class="info__list">${practical.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  <p class="info__text">${esc(practical.bring)}</p>
  <h3 class="info__head script">Tilmelding</h3>
  <p class="info__text">${esc(practical.signup)}</p>
  <h3 class="info__head script">Husregler</h3>
  <ul class="info__list">${practical.rules.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

// ── Menu
$("#menu-sub").textContent = menuInfo.title;
// Madbilleder lagt rundt om menukortet (bue + to cirkler).
const SHAPES = ["arch", "dot", "dot plate--low"];
$("#menu-photo").innerHTML = (menuInfo.images || []).slice(0, 3)
  .map((src, i) => `<button type="button" class="plate plate--${SHAPES[i]}" data-src="${esc(src)}" aria-label="Vis større billede af buffeten">
      <img src="${esc(src)}" alt="${esc(menuInfo.imageAlt)}" loading="lazy" decoding="async">
    </button>`)
  .join("");
$("#courses").innerHTML = menu
  .map(
    (c, i) => `
    <li class="course">
      <span class="course__num" aria-hidden="true">${ROMAN[i] ?? i + 1}</span>
      <h3 class="course__name">${esc(c.course)}</h3>
      <ul class="course__dishes">
        ${c.dishes
          .map((d) => `<li><p class="course__dish">${esc(d.dish)}</p>${d.note ? `<p class="course__note">${esc(d.note)}</p>` : ""}</li>`)
          .join("")}
      </ul>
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
$("#menu-photo").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-src]");
  if (!btn) return;
  $("img", box).src = btn.dataset.src;
  $("img", box).alt = menuInfo.imageAlt;
  $(".lightbox__caption", box).textContent = "";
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

// ── Stemningsbilleder i toppen
const media = $("#hero-media");
media.innerHTML = heroImages
  .map((src, i) => `<img src="${esc(src)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} class="${i ? "" : "is-on"}">`)
  .join("");
const slides = [...media.querySelectorAll("img")];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (slides.length > 1 && !still) {
  let cur = 0;
  setInterval(() => {
    slides[cur].classList.remove("is-on");
    cur = (cur + 1) % slides.length;
    slides[cur].classList.add("is-on");
  }, 7000);
}

// ── Nedtælling
const target = new Date(event.start).getTime();
const cd = $("#countdown");
const nums = Object.fromEntries([...cd.querySelectorAll("[data-unit]")].map((el) => [el.dataset.unit, el]));
const labels = Object.fromEntries([...cd.querySelectorAll("[data-label]")].map((el) => [el.dataset.label, el]));
const names = { d: ["dag", "dage"], h: ["time", "timer"], m: ["minut", "minutter"], s: ["sekund", "sekunder"] };
const pad = (n) => String(n).padStart(2, "0");
function tick() {
  const ms = target - Date.now();
  if (ms <= 0) {
    const since = -ms;
    $(".countdown__title", cd).hidden = true;
    $(".countdown__units", cd).hidden = true;
    const done = $(".countdown__done", cd);
    done.hidden = false;
    done.textContent = since < 7 * 3600e3 ? "Festen er i gang" : since < 14 * 3600e3 ? "Godt nytår" : "Tak for en fantastisk aften";
    return;
  }
  const v = {
    d: Math.floor(ms / 864e5),
    h: Math.floor((ms % 864e5) / 36e5),
    m: Math.floor((ms % 36e5) / 6e4),
    s: Math.floor((ms % 6e4) / 1e3),
  };
  for (const k in v) {
    const txt = pad(v[k]);
    if (nums[k].textContent !== txt) {
      nums[k].textContent = txt;
      if (!still) { nums[k].classList.remove("tick"); void nums[k].offsetWidth; nums[k].classList.add("tick"); }
    }
    labels[k].textContent = names[k][v[k] === 1 ? 0 : 1];
  }
}
tick();
setInterval(tick, 1000);
