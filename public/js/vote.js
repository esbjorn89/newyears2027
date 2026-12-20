// ── Live-afstemning
// Én stemme pr. kategori, ikke på sig selv. Vinderne afsløres ved midnat
// og får en guldmedalje på deres gæstekort.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");

// På preview kan resultatet testes med ?reveal=1 i adressen.
const demo = new URLSearchParams(location.search).get("reveal") === "1" ? "?reveal=1" : "";

async function call(opts) {
  const r = await fetch("/api/votes" + demo, { credentials: "same-origin", ...opts });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Noget gik galt"), { status: r.status });
  return data;
}

export const medalSvg = (cls = "medal") => `<svg class="${cls}" viewBox="0 0 48 64" aria-hidden="true">
  <path d="M14 0h8l6 22h-8zM26 0h8l-6 22h-8z" class="medal__ribbon"/>
  <circle cx="24" cy="40" r="18" class="medal__disc"/>
  <circle cx="24" cy="40" r="13.5" class="medal__ring"/>
  <path d="M24 31.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" class="medal__star"/>
</svg>`;

const clock = (iso) =>
  new Date(iso).toLocaleTimeString("da-DK", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Copenhagen" }).replace(":", ".");

// guests: gæstelisten fra /api/guests. photoOf(g): billedets adresse.
// onMedals({ id: [kategorititler] }) kaldes, når vinderne er kendt.
export async function initVote(myId, guests, photoOf, onMedals) {
  const section = $("#afstemning");
  const stage = $("#vote-stage");
  if (!section || !stage) return;
  let s;
  try { s = await call(); } catch { return; }
  section.hidden = false;
  const byId = Object.fromEntries(guests.map((g) => [g.id, g]));
  const face = (g, cls) => {
    const src = photoOf(g);
    return `<span class="${cls}">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<span>${esc(initials(g.name))}</span>`}</span>`;
  };

  let adminOpen = false;
  render(s);

  function render(s) {
    if (s.state === "closed") renderResults(s);
    else if (s.state === "soon") renderSoon(s);
    else renderBallot(s);
    renderAdmin(s);
  }

  // Kun for admin: live-stilling og hvem der mangler at stemme.
  function renderAdmin(s) {
    if (!s.admin) return;
    const name = (id) => esc(byId[id]?.name || id);
    const missing = guests.filter((g) => !s.admin.voted.includes(g.id));
    stage.insertAdjacentHTML("beforeend", `
      <details class="admin">
        <summary>Admin: live-stilling <span>(kun du kan se dette)</span></summary>
        <div class="admin__body">
          <p class="admin__line"><strong>${s.admin.voted.length} af ${s.total} har stemt.</strong>
            ${missing.length ? `Mangler: ${missing.map((g) => esc(g.name)).join(", ")}.` : "Alle har stemt."}</p>
          <div class="admin__grid">${s.categories
            .map((c) => {
              const st = s.admin.standings[c.key];
              return `<div class="admin__cat"><h4>${esc(c.title)}</h4>
                ${st.ranking.length
                  ? `<ol>${st.ranking.map((r) => `<li><span>${name(r.id)}</span><b>${r.votes}</b></li>`).join("")}</ol>`
                  : `<p class="admin__empty">Ingen stemmer endnu.</p>`}
                ${st.notes.length ? `<ul class="admin__notes">${st.notes.map((n) => `<li>${name(n.about)}: “${esc(n.text)}”</li>`).join("")}</ul>` : ""}
              </div>`;
            })
            .join("")}</div>
          <button type="button" class="link" id="admin-refresh">Opdater stillingen</button>
        </div>
      </details>`);
    const det = stage.querySelector(".admin");
    if (adminOpen) det.open = true;
    det.addEventListener("toggle", () => (adminOpen = det.open));
    $("#admin-refresh").onclick = async () => { try { render(await call()); } catch {} };
  }

  function schedule(iso) {
    const wait = new Date(iso).getTime() - Date.now();
    if (wait > 0 && wait < 2 ** 31 - 1) setTimeout(async () => { try { render(await call()); } catch {} }, wait + 1500);
  }

  function renderSoon(s) {
    $("#vote-sub").textContent = `Afstemningen åbner kl. ${clock(s.opensAt)} nytårsaften. Vinderne afsløres ved midnat.`;
    stage.innerHTML = `<ul class="ballot ballot--soon">${s.categories
      .map((c) => `<li class="ballot__cat">${medalSvg("medal medal--ghost")}<h3 class="ballot__title">${esc(c.title)}</h3><p class="ballot__hint">${esc(c.hint)}</p></li>`)
      .join("")}</ul>`;
    schedule(s.opensAt);
  }

  function renderBallot(s, flash = "") {
    const mine = s.mine || {};
    const others = guests.filter((g) => g.id !== myId);
    $("#vote-sub").textContent = `Én stemme i hver kategori. Du kan ikke stemme på dig selv, men du kan ændre dine stemmer frem til kl. ${clock(s.closesAt)}.`;
    stage.innerHTML = `
      <form class="ballot" id="ballot">
        ${s.categories
          .map(
            (c) => `<fieldset class="ballot__cat">
          <legend class="ballot__title">${esc(c.title)}</legend>
          <p class="ballot__hint">${esc(c.hint)}</p>
          <div class="ballot__picks">${others
            .map(
              (g) => `<label class="pick">
              <input type="radio" name="${c.key}" value="${esc(g.id)}"${mine[c.key] === g.id ? " checked" : ""}>
              ${face(g, "pick__face")}
              <span class="pick__name">${esc(g.name)}</span>
            </label>`
            )
            .join("")}</div>
          ${c.note ? `<input class="ballot__note" name="${c.key}Note" maxlength="140" placeholder="Hvad skete der? (valgfrit)" value="${esc(mine[c.key + "Note"] || "")}">` : ""}
        </fieldset>`
          )
          .join("")}
        <div class="ballot__foot">
          <button class="btn btn--solid" type="submit">${s.mine ? "Opdater mine stemmer" : "Afgiv mine stemmer"}</button>
          <p class="ballot__status" role="status">${esc(flash)}</p>
          <p class="ballot__count">${s.voters} af ${s.total} gæster har stemt</p>
        </div>
      </form>`;
    const form = $("#ballot");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const body = Object.fromEntries([...fd.entries()].filter(([, v]) => v));
      if (!s.categories.some((c) => body[c.key])) {
        $(".ballot__status", form).textContent = "Vælg mindst én gæst.";
        return;
      }
      const btn = form.querySelector("button");
      btn.disabled = true;
      try {
        await call({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
        const fresh = await call();
        renderBallot(fresh, "Tak! Dine stemmer er gemt.");
        renderAdmin(fresh);
      } catch (x) {
        btn.disabled = false;
        $(".ballot__status", form).textContent = x.message;
        if (x.status === 403) render(await call().catch(() => s));
      }
    });
    schedule(s.closesAt);
  }

  function renderResults(s) {
    $("#vote-title").textContent = "Aftenens vindere";
    $("#vote-sub").textContent = `${s.voters} af ${s.total} gæster stemte. Vinderne bærer guldmedaljen på deres gæstekort.`;
    const medals = {};
    stage.innerHTML = `<ul class="podium">${s.categories
      .map((c, i) => {
        const r = s.results[c.key];
        const win = r.winners.map((id) => byId[id]).filter(Boolean);
        win.forEach((g) => (medals[g.id] ||= []).push(c.title));
        return `<li class="podium__cat${win.some((g) => g.id === myId) ? " is-me" : ""}" style="--i:${i}">
          ${medalSvg()}
          <h3 class="podium__title">${esc(c.title)}</h3>
          ${win.length
            ? `<div class="podium__winners">${win
                .map((g) => `<div class="podium__who">${face(g, "podium__face")}<p class="podium__name">${esc(g.name)}</p></div>`)
                .join("")}</div>
              <p class="podium__votes">${r.votes} ${r.votes === 1 ? "stemme" : "stemmer"}${win.length > 1 ? " hver" : ""}</p>
              ${r.notes.length ? `<ul class="podium__notes">${r.notes.map((n) => `<li>“${esc(n)}”</li>`).join("")}</ul>` : ""}`
            : `<p class="podium__none">Ingen stemmer i denne kategori.</p>`}
        </li>`;
      })
      .join("")}</ul>`;
    onMedals?.(medals);
  }
}
