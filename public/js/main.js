import { event, menu, menuInfo, heroImages, heroVideos, schedule, practical, questions, guestPhotos } from "./content.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isPlaceholder = (s = "") => /^\[.*\]$/.test(s.trim());
const ph = (s) => (isPlaceholder(s) ? ` class="is-placeholder"` : "");

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

// ── Faste tekster
const binds = {
  "host-line": "Nytårsfesten",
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
const pay = practical.pay;
// MobilePay afviser forudfyldte links til private numre, så knappen kopierer
// nummeret og åbner appen. Har man en MobilePay Box, kan dens betalingslink sættes i pay.link.
const payUrl = pay ? pay.link || "mobilepay://" : "";
const prettyPhone = pay ? pay.phone.replace(/(\d{2})(?=\d)/g, "$1 ") : "";
$("#practical").innerHTML = `
  <h3 class="info__head script">Det får du</h3>
  <ul class="info__list">${practical.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  <p class="info__text">${esc(practical.bring)}</p>
  ${practical.price ? `<p class="price"><span class="price__label">I alt</span><span class="price__num">${esc(practical.price)}</span> <span class="price__unit">${esc(practical.priceUnit)}</span></p>` : ""}
  ${pay ? `<div class="pay">
    <a class="btn btn--solid pay__btn" href="${esc(payUrl)}"${pay.link ? "" : ` data-open-pay="${esc(pay.phone)}"`}>${esc(pay.label)}</a>
    <p class="pay__manual">${pay.link ? "" : "Knappen kopierer Katrines nummer og åbner MobilePay. "}Send ${esc(String(pay.amount))} kr. til <button type="button" class="link pay__copy" data-copy="${esc(pay.phone)}">${esc(prettyPhone)}</button> med beskeden <button type="button" class="link pay__copy" data-copy="${esc(pay.comment)}">${esc(pay.comment)}</button>. Tryk på nummer eller besked for at kopiere.</p>
  </div>` : ""}
  ${practical.signup ? `<h3 class="info__head script">Tilmelding</h3>
  <p class="info__text">${esc(practical.signup)}</p>` : ""}
  <h3 class="info__head script">Husregler</h3>
  <ul class="info__list">${practical.rules.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
$("#practical").addEventListener("click", async (e) => {
  const open = e.target.closest("[data-open-pay]");
  if (open) {
    e.preventDefault();
    try { await navigator.clipboard.writeText(open.dataset.openPay); } catch {}
    location.href = open.getAttribute("href");
    return;
  }
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  try {
    await navigator.clipboard.writeText(b.dataset.copy);
    const old = b.textContent;
    b.textContent = "Kopieret";
    setTimeout(() => (b.textContent = old), 1500);
  } catch {}
});

// ── Menu
$("#menu-sub").textContent = menuInfo.title;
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

// ── API
async function api(path, opts = {}) {
  const r = await fetch(path, { credentials: "same-origin", ...opts });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Noget gik galt"), { status: r.status });
  return data;
}

// Gør et billede mindre i browseren før upload (lange side maks. `max` px).
async function shrink(file, max = 2000, quality = 0.85) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!bmp) return file;
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b || file), "image/jpeg", quality));
}
const upload = async (path, file) => {
  const blob = await shrink(file);
  return api(path, { method: "POST", headers: { "content-type": blob.type || "image/jpeg" }, body: blob });
};

// ── Lightbox
const box = $("#lightbox");
function openBox(src, caption = "") {
  $("img", box).src = src;
  $("img", box).alt = caption;
  $(".lightbox__caption", box).textContent = caption;
  box.showModal();
}
box.addEventListener("click", (e) => { if (e.target === box) box.close(); });

// ── Billeder fra aftenen
let photoList = [];
export function renderPhotos(list) {
  photoList = list;
  $("#photos").innerHTML = list.length
    ? list
        .map((p, i) => `<li class="photo">
        <button type="button" data-i="${i}" aria-label="Vis større billede fra ${esc(p.by)}">
          <img src="${esc(p.src)}" alt="Billede fra ${esc(p.by)}" loading="lazy" decoding="async">
        </button></li>`)
        .join("")
    : `<li class="photos__empty">Ingen billeder endnu. Bliv den første til at lægge et op.</li>`;
}
$("#photos").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-i]");
  if (!btn) return;
  const p = photoList[+btn.dataset.i];
  openBox(p.src, `Lagt op af ${p.by}`);
});
const loadPhotos = () => api("/api/photos").then(renderPhotos).catch(() => renderPhotos([]));

$("#upload").addEventListener("change", async (e) => {
  const files = [...e.target.files];
  const status = $("#upload-status");
  let done = 0, failed = 0;
  for (const f of files) {
    status.textContent = `Lægger billede ${done + failed + 1} af ${files.length} op …`;
    try { await upload("/api/photos", f); done++; } catch { failed++; }
  }
  status.textContent = failed
    ? `${done} billede(r) lagt op. ${failed} fejlede. Prøv dem igen.`
    : `${done === 1 ? "Billedet er" : `${done} billeder er`} lagt op.`;
  e.target.value = "";
  loadPhotos();
});

// ── Gæster
const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");
const photoOf = (g) => g.avatar || guestPhotos[g.id] || "";
const cardFacts = questions.filter((q) => q.key !== "line");

let guestList = [];
let myId = null;
function renderGuests(list) {
  guestList = list;
  $("#people").innerHTML = list
    .map((g, i) => {
      const a = g.answers || {};
      const src = photoOf(g);
      return `
    <li class="person${g.answers ? "" : " person--pending"}">
      <div class="person__portrait">
        ${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<span class="person__mono" aria-hidden="true">${esc(initials(g.name))}</span>`}
        ${g.answers ? `<button type="button" class="person__more" data-guest="${i}" aria-label="Læs om ${esc(g.name)}"><span>Om ${esc(g.name)}</span></button>` : ""}
      </div>
      <h3 class="person__name">${esc(g.name)}</h3>
      ${g.answers
        ? `<p class="person__line">${esc(a.line || "")}</p>`
        : `<p class="person__line person__line--wait">Har ikke svaret endnu</p>`}
    ${g.id === myId ? `<button type="button" class="person__edit" data-edit-me><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.5 2.5l2 2L6 12l-2.8.8L4 10z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>Ret mine svar</button>` : ""}
    </li>`;
    })
    .join("");
}

// Gallakort: svarene åbner i et kort i stedet for at stå under billedet
const guestBox = document.getElementById("guestbox");
const HERO_FACT = "drink";
let cardGuest = null;
$("#people").addEventListener("click", (e) => {
  if (e.target.closest("[data-edit-me]")) { $("#edit-answers").click(); return; }
  const b = e.target.closest("[data-guest]");
  if (!b) return;
  const g = guestList[+b.dataset.guest];
  if (!g) return;
  cardGuest = g;
  const a = g.answers || {};
  const src = photoOf(g);
  const hero = cardFacts.find((q) => q.key === HERO_FACT && a[q.key]);
  const rest = cardFacts.filter((q) => a[q.key] && q.key !== "nickname" && q !== hero);
  guestBox.querySelector(".guestbox__body").innerHTML = `
    <div class="gala${src ? "" : " gala--nophoto"}">
      ${src ? `<div class="gala__photo"><img src="${esc(src)}" alt=""></div>` : ""}
      <div class="gala__text">
        <p class="gala__kicker script">Gallakort</p>
        <h3 class="gala__name">${esc(g.name)}</h3>
        ${a.nickname ? `<p class="gala__alias"><span>også kendt som</span> ${esc(a.nickname)}</p>` : ""}
        ${a.line ? `<p class="gala__line">${esc(a.line)}</p>` : ""}
        ${hero ? `<div class="gala__hero"><span class="script">${esc(hero.short)}</span><strong>${esc(a[hero.key])}</strong></div>` : ""}
        <dl class="gala__facts">${rest.map((q) => `<div><dt class="script">${esc(q.short)}</dt><dd>${esc(a[q.key])}</dd></div>`).join("")}</dl>
      </div>
      <button type="button" class="gala__dl" data-download><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8m-3.5-3.5L8 10l3.5-3.5M3 13h10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Download dit gallakort</button>
    </div>`;
  guestBox.showModal();
});
guestBox.addEventListener("click", (e) => {
  if (e.target.closest("[data-download]")) downloadGala(cardGuest, e.target.closest("[data-download]"));
});
guestBox.addEventListener("click", (e) => { if (e.target === guestBox) guestBox.close(); });

// ── Stamtræ: tråde mellem gæsterne
function renderWeb(list) {
  const svg = $("#web");
  const info = $("#web-info");
  const N = list.length, C = 320, R = 240, r = 34;
  const pos = Object.fromEntries(
    list.map((g, i) => {
      const t = -Math.PI / 2 + (i / N) * Math.PI * 2;
      return [g.id, { x: C + R * Math.cos(t), y: C + R * Math.sin(t) }];
    })
  );
  // Saml tråde (begge retninger tæller som én)
  const edges = new Map();
  for (const g of list) {
    for (const k of g.answers?.knows || []) {
      if (!pos[k.id]) continue;
      const key = [g.id, k.id].sort().join("|");
      const e = edges.get(key) || { a: key.split("|")[0], b: key.split("|")[1], how: new Set() };
      if (k.how) e.how.add(k.how);
      edges.set(key, e);
    }
  }
  const byId = Object.fromEntries(list.map((g) => [g.id, g]));
  const curve = (e) => {
    const A = pos[e.a], B = pos[e.b];
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const qx = mx + (C - mx) * 0.55, qy = my + (C - my) * 0.55; // bøj ind mod midten
    return `M${A.x.toFixed(1)},${A.y.toFixed(1)} Q${qx.toFixed(1)},${qy.toFixed(1)} ${B.x.toFixed(1)},${B.y.toFixed(1)}`;
  };
  svg.innerHTML = `
    <defs>${list.map((g) => `<clipPath id="clip-${g.id}"><circle cx="${pos[g.id].x}" cy="${pos[g.id].y}" r="${r}"/></clipPath>`).join("")}</defs>
    <circle class="web__ring" cx="${C}" cy="${C}" r="${R}"/>
    <g class="web__edges">${[...edges.values()].map((e) => `<path d="${curve(e)}" data-a="${e.a}" data-b="${e.b}"/>`).join("")}</g>
    <g class="web__nodes">${list
      .map((g) => {
        const p = pos[g.id], src = photoOf(g);
        return `<g class="web__node${g.answers ? "" : " is-pending"}" data-id="${g.id}" tabindex="0" role="button" aria-label="${esc(g.name)}">
          <circle class="web__halo" cx="${p.x}" cy="${p.y}" r="${r + 6}"/>
          ${src
            ? `<image href="${esc(src)}" x="${p.x - r}" y="${p.y - r}" width="${r * 2}" height="${r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip-${g.id})"/>`
            : `<circle class="web__mono-bg" cx="${p.x}" cy="${p.y}" r="${r}"/><text class="web__mono" x="${p.x}" y="${p.y}" dy=".35em">${esc(initials(g.name))}</text>`}
          <circle class="web__rim" cx="${p.x}" cy="${p.y}" r="${r}"/>
          <text class="web__name" x="${p.x}" y="${p.y + r + 22}">${esc(g.name)}</text>
        </g>`;
      })
      .join("")}</g>`;

  const all = [...edges.values()];
  const line = (e, from) => {
    const other = byId[e.a === from ? e.b : e.a];
    const how = [...e.how].join(" · ");
    return `<li><span class="web__who">${esc(other.name)}</span>${how ? ` <span class="web__how">${esc(how)}</span>` : ""}</li>`;
  };
  function show(id) {
    svg.classList.toggle("is-focused", !!id);
    svg.querySelectorAll(".web__node").forEach((n) => n.classList.toggle("is-on", n.dataset.id === id));
    svg.querySelectorAll(".web__edges path").forEach((p) => p.classList.toggle("is-on", p.dataset.a === id || p.dataset.b === id));
    if (!id) {
      info.innerHTML = all.length
        ? `<p class="web__lead script">Alle forbindelser</p><ul class="web__list">${all
            .map((e) => `<li><span class="web__who">${esc(byId[e.a].name)} og ${esc(byId[e.b].name)}</span>${e.how.size ? ` <span class="web__how">${esc([...e.how].join(" · "))}</span>` : ""}</li>`)
            .join("")}</ul>`
        : `<p class="web__lead script">Ingen forbindelser endnu</p><p class="web__empty">De dukker op, efterhånden som gæsterne svarer.</p>`;
      return;
    }
    const mine = all.filter((e) => e.a === id || e.b === id);
    info.innerHTML = `<p class="web__lead script">${esc(byId[id].name)} kender</p>${
      mine.length ? `<ul class="web__list">${mine.map((e) => line(e, id)).join("")}</ul>` : `<p class="web__empty">Ingen forbindelser endnu.</p>`
    }<button type="button" class="link web__reset">Vis alle forbindelser</button>`;
  }
  let current = null;
  const pick = (id) => { current = current === id ? null : id; show(current); };
  svg.onclick = (e) => { const n = e.target.closest(".web__node"); pick(n ? n.dataset.id : null); };
  svg.onkeydown = (e) => { const n = e.target.closest(".web__node"); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(n.dataset.id); } };
  info.onclick = (e) => { if (e.target.closest(".web__reset")) { current = null; show(null); } };
  show(null);
}

const loadGuests = () =>
  api("/api/guests").then((list) => { renderGuests(list); renderWeb(list); }).catch(() => {});

// ── Formular (vises indtil gæsten har svaret)
function showForm(me, { editing = false } = {}) {
  const a = me.answers || {};
  const knows = Object.fromEntries((a.knows || []).map((k) => [k.id, k.how]));
  const others = (me.guests || []).filter((g) => g.id !== me.id);
  const field = (q) => {
    const id = `q-${q.key}`;
    if (q.options) {
      const chosen = String(a[q.key] || "").split(", ");
      return `<fieldset class="field field--choice"><legend>${esc(q.label)}${q.multi ? ' <span class="opt">vælg gerne flere</span>' : ""}</legend><div class="chips">${q.options
        .map((o) => `<label class="chip"><input type="${q.multi ? "checkbox" : "radio"}" name="${q.key}" value="${esc(o)}"${chosen.includes(o) ? " checked" : ""}><span>${esc(o)}</span></label>`)
        .join("")}</div></fieldset>`;
    }
    return `<div class="field"><label for="${id}">${esc(q.label)}${q.required ? "" : ' <span class="opt">valgfri</span>'}</label>
      <input id="${id}" name="${q.key}" maxlength="${q.max || 300}" value="${esc(a[q.key] || "")}"${q.placeholder ? ` placeholder="${esc(q.placeholder)}"` : ""}${q.required ? " required" : ""} autocomplete="off"></div>`;
  };
  const el = $("#onboard");
  el.innerHTML = `
    <form class="onboard__card" id="onboard-form" novalidate>
      <p class="onboard__hello script">Hej ${esc(me.name)}</p>
      <h1 class="onboard__title">${editing ? "Ret dine svar" : "Før du kommer ind"}</h1>
      <p class="onboard__intro">${editing ? "Ret det, du vil, og gem." : "Fortæl lidt om dig selv. Svarene bliver til dit gæstekort på siden, så de andre ved, hvad de skal spørge dig om. Det tager et par minutter."}</p>

      <div class="field field--photo">
        <span class="field__label">Dit profilbillede <span class="opt">valgfri</span></span>
        <div class="photo-pick">
          <div class="photo-pick__preview" id="avatar-preview">${photoOf(me) ? `<img src="${esc(photoOf(me))}" alt="">` : `<span>${esc(initials(me.name))}</span>`}</div>
          <label class="btn btn--small"><input type="file" id="avatar-file" accept="image/*">${photoOf(me) ? "Skift billede" : "Vælg billede"}</label>
        </div>
      </div>

      ${questions.map(field).join("")}

      <fieldset class="field field--knows">
        <legend>Hvem af gæsterne kender du, og hvorfra?</legend>
        <p class="field__help">Sæt flueben ved dem, du kender, og skriv kort hvorfra. Det bliver til stamtræet på siden.</p>
        <ul class="knows">${others
          .map((g) => `<li class="knows__row">
            <label class="knows__who"><input type="checkbox" name="k-${g.id}"${g.id in knows ? " checked" : ""}><span>${esc(g.name)}</span></label>
            <input class="knows__how" name="h-${g.id}" maxlength="80" placeholder="Fx: gymnasiet, naboer, via Mark" value="${esc(knows[g.id] || "")}" aria-label="Hvorfra kender du ${esc(g.name)}">
          </li>`)
          .join("")}</ul>
      </fieldset>

      <p class="onboard__error" id="onboard-error" role="alert"></p>
      <div class="onboard__actions">
        ${editing ? `<button type="button" class="link" id="onboard-cancel">Annullér</button>` : ""}
        <button class="btn btn--solid" type="submit">${editing ? "Gem" : "Gem og gå ind"}</button>
      </div>
    </form>`;
  el.hidden = false;
  document.body.classList.add("is-onboarding");
  document.body.classList.remove("is-loading");
  window.scrollTo(0, 0);

  const form = $("#onboard-form");
  // Skriver man et "hvorfra", krydses personen af automatisk
  form.addEventListener("input", (e) => {
    if (e.target.classList.contains("knows__how")) {
      const box = form.elements["k-" + e.target.name.slice(2)];
      if (box && e.target.value.trim()) box.checked = true;
    }
  });
  let avatarFile = null;
  $("#avatar-file").addEventListener("change", (e) => {
    avatarFile = e.target.files[0] || null;
    if (avatarFile) $("#avatar-preview").innerHTML = `<img src="${URL.createObjectURL(avatarFile)}" alt="">`;
  });
  $("#onboard-cancel")?.addEventListener("click", closeForm);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#onboard-error");
    const missing = questions.find((q) => q.required && !String(form.elements[q.key].value).trim());
    if (missing) { err.textContent = `Udfyld lige: ${missing.label.toLowerCase()}.`; form.elements[missing.key].focus(); return; }
    const body = {};
    for (const q of questions) {
      body[q.key] = q.options
        ? [...form.querySelectorAll(`input[name="${q.key}"]:checked`)].map((i) => i.value).join(", ")
        : form.elements[q.key].value;
    }
    body.knows = others.filter((g) => form.elements["k-" + g.id].checked).map((g) => ({ id: g.id, how: form.elements["h-" + g.id].value }));
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Gemmer …"; err.textContent = "";
    try {
      if (avatarFile) await upload("/api/avatar", avatarFile);
      await api("/api/profile", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      closeForm();
      loadGuests();
    } catch (x) {
      err.textContent = x.message || "Det gik ikke. Prøv igen.";
      btn.disabled = false; btn.textContent = editing ? "Gem" : "Gem og gå ind";
    }
  });
}
function closeForm() {
  $("#onboard").hidden = true;
  $("#onboard").innerHTML = "";
  document.body.classList.remove("is-onboarding", "is-loading");
}

async function boot() {
  try {
    const [me, list] = await Promise.all([api("/api/me"), api("/api/guests")]);
    me.guests = list;
    myId = me.id;
    renderGuests(list);
    renderWeb(list);
    loadPhotos();
    $("#edit-answers").onclick = async () => {
      const fresh = await api("/api/me");
      fresh.guests = list;
      showForm(fresh, { editing: true });
    };
    if (!me.completed) showForm(me);
    else document.body.classList.remove("is-loading");
  } catch (x) {
    // Sessionen er udløbet: genindlæs én gang, så låsen tager over
    if (x.status === 401 && !sessionStorage.getItem("ny_reload")) { sessionStorage.setItem("ny_reload", "1"); location.reload(); return; }
    document.body.classList.remove("is-loading");
  }
}
boot();

// ── Stemningsbilleder i toppen
const media = $("#hero-media");
media.innerHTML = heroImages
  .map((src, i) => `<img src="${esc(src)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} class="${i ? "" : "is-on"}">`)
  .join("");
const slides = [...media.querySelectorAll("img")];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (heroVideos?.length && !still) {
  const v = document.createElement("video");
  Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, preload: "auto" });
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
  v.innerHTML = heroVideos.map((src) => `<source src="${esc(src)}" type="video/mp4">`).join("");
  v.addEventListener("playing", () => v.classList.add("is-on"), { once: true });
  media.appendChild(v);
  v.play?.().catch(() => {});
}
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

/* Mobilmenu */
(() => {
  const btn = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  if (!btn || !nav) return;
  const set = (open) => {
    document.body.classList.toggle("nav-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Luk menu" : "Åbn menu");
  };
  btn.addEventListener("click", () => set(!document.body.classList.contains("nav-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
})();

/* Højden på den faste menubar, så sidemønstret starter under den */
(() => {
  const nav = document.getElementById("nav");
  if (!nav || !("ResizeObserver" in window)) return;
  new ResizeObserver(() => {
    if (getComputedStyle(nav).position === "fixed" && nav.offsetHeight < innerHeight / 2)
      document.documentElement.style.setProperty("--nav-h", nav.offsetHeight + "px");
  }).observe(nav);
})();

/* Fade-in-up, efterhånden som man scroller */
(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const SEL = [
    ".intro > *", ".section-title", ".section-head > :not(.section-title)",
    ".schedule > li", ".info", ".menu__card", ".courses > li",
    ".photos > li", ".people > li", ".web__stage", ".footer > *",
  ].join(",");
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  const scan = () => {
    document.querySelectorAll(SEL).forEach((el) => {
      if (el.classList.contains("rv")) return;
      // Forskyd søskende lidt, så lister glider ind én ad gangen
      const sibs = [...el.parentElement.children].filter((c) => c.matches(SEL));
      const i = Math.max(0, sibs.indexOf(el));
      el.style.setProperty("--rv-d", `${Math.min(i, 6) * 70}ms`);
      el.classList.add("rv");
      io.observe(el);
    });
  };
  scan();
  // Nederst på siden: vis det sidste, som aldrig når over kanten
  addEventListener("scroll", () => {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4)
      document.querySelectorAll(".rv:not(.is-in)").forEach((el) => { el.classList.add("is-in"); io.unobserve(el); });
  }, { passive: true });
  let t;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 50); })
    .observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
})();


/* Gallakortet som PNG: tegnes på et canvas i samme stil som kortet */
async function downloadGala(g, btn) {
  if (!g) return;
  const old = btn.textContent;
  btn.textContent = "Laver billede …";
  try {
    await document.fonts.ready;
    const W = 1600, H = 1000, S = 2;
    const c = document.createElement("canvas");
    c.width = W * S; c.height = H * S;
    const x = c.getContext("2d");
    x.scale(S, S);
    const GOLD = "#c8a45a", PALE = "#ead7a4", PAPER = "#ece6da", BG = "#191919";
    x.fillStyle = BG; x.fillRect(0, 0, W, H);
    const a = g.answers || {};
    const src = photoOf(g);
    const PW = 640;
    let textX = 90;
    if (src) {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
      const r = Math.max(PW / img.width, H / img.height);
      const w = img.width * r, h = img.height * r;
      x.save(); x.beginPath(); x.rect(0, 0, PW, H); x.clip();
      x.drawImage(img, (PW - w) / 2, (H - h) * 0.2, w, h);
      x.restore();
      const fade = x.createLinearGradient(PW * 0.4, 0, PW, 0);
      fade.addColorStop(0, "rgba(25,25,25,0)"); fade.addColorStop(1, BG);
      x.fillStyle = fade; x.fillRect(0, 0, PW + 1, H);
      textX = PW + 30;
    }
    // Dobbelt guldramme
    x.strokeStyle = "rgba(200,164,90,.5)"; x.lineWidth = 2; x.strokeRect(1, 1, W - 2, H - 2);
    x.strokeStyle = GOLD; x.lineWidth = 4; x.strokeRect(18, 18, W - 36, H - 36);

    const maxW = W - textX - 90;
    const wrap = (text, font, lh, y, color) => {
      x.font = font; x.fillStyle = color;
      const words = String(text).split(/\s+/); let line = "";
      for (const wd of words) {
        const t = line ? line + " " + wd : wd;
        if (x.measureText(t).width > maxW && line) { x.fillText(line, textX, y); y += lh; line = wd; }
        else line = t;
      }
      if (line) { x.fillText(line, textX, y); y += lh; }
      return y;
    };
    let y = 115;
    wrap("Gallakort", '400 44px "Pinyon Script"', 50, y, GOLD);
    y += 112;
    y = wrap(g.name, 'italic 700 110px "Bodoni Moda"', 112, y, PALE) - 112; // y = sidste navnelinjes baseline
    if (a.nickname) {
      y += 80;
      x.font = '400 20px "Jost"'; x.fillStyle = "#8d877c"; x.fillText("også kendt som", textX, y);
      const lw = x.measureText("også kendt som ").width;
      x.font = 'italic 500 30px "Bodoni Moda"'; x.fillStyle = PAPER; x.fillText(a.nickname, textX + lw + 6, y);
    } else y += 40;
    if (a.line) y = wrap(a.line, 'italic 600 36px "Bodoni Moda"', 46, y + 66, GOLD) - 46;
    const hero = cardFacts.find((q) => q.key === HERO_FACT && a[q.key]);
    if (hero) {
      y += 50;
      x.strokeStyle = "rgba(200,164,90,.6)"; x.lineWidth = 1;
      x.beginPath(); x.moveTo(textX, y); x.lineTo(W - 90, y); x.stroke();
      y = wrap(hero.short, '400 40px "Pinyon Script"', 46, y + 58, GOLD) - 46;
      y = wrap(a[hero.key], 'italic 700 54px "Bodoni Moda"', 62, y + 62, PAPER) - 62;
      y += 36;
      x.strokeStyle = "rgba(200,164,90,.6)"; x.lineWidth = 1;
      x.beginPath(); x.moveTo(textX, y); x.lineTo(W - 90, y); x.stroke();
      y -= 20;
    }
    const rest = cardFacts.filter((q) => a[q.key] && q.key !== "nickname" && q !== hero);
    y += 70;
    const colW = maxW / 2 - 20;
    let col = 0, rowY = y, rowMax = y;
    for (const q of rest) {
      if (rowY > H - 80) break;
      const cx = textX + col * (colW + 40);
      x.font = '400 27px "Pinyon Script"'; x.fillStyle = GOLD; x.fillText(q.short, cx, rowY);
      x.font = '400 21px "Jost"'; x.fillStyle = PAPER;
      let ly = rowY + 30, line = "";
      for (const wd of String(a[q.key]).split(/\s+/)) {
        const t = line ? line + " " + wd : wd;
        if (x.measureText(t).width > colW && line) { x.fillText(line, cx, ly); ly += 27; line = wd; } else line = t;
      }
      if (line) { x.fillText(line, cx, ly); ly += 27; }
      rowMax = Math.max(rowMax, ly);
      if (col === 1) { rowY = rowMax + 22; col = 0; } else col = 1;
    }
    x.font = 'italic 500 22px "Bodoni Moda"'; x.fillStyle = "rgba(234,215,164,.7)";
    x.textAlign = "right"; x.fillText("Nytårsfesten 2027", W - 90, 105);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `gallakort-${g.id}.png`;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    btn.textContent = old;
  } catch {
    btn.textContent = "Kunne ikke lave billedet";
    setTimeout(() => (btn.textContent = old), 2500);
  }
}
