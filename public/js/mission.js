// ── Hemmelige missioner
// Før midnat: gæsten taster sin kode og ser sin egen mission.
// Efter midnat: alle missioner afsløres for alle.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const KEY = "ny_mcode";

// På preview kan afsløringen testes med ?reveal=1 i adressen.
const demo = new URLSearchParams(location.search).get("reveal") === "1" ? "?reveal=1" : "";

async function call(opts) {
  const r = await fetch("/api/missions" + demo, { credentials: "same-origin", ...opts });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "Noget gik galt"), { status: r.status });
  return data;
}

const seal = `<svg class="seal" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle cx="32" cy="32" r="21" class="seal__ring"/><path d="M32 17 45 32 32 47 19 32Z" class="seal__diamond"/><text x="32" y="32" dy=".36em">M</text></svg>`;

export async function initMission(myId) {
  const section = $("#mission");
  const stage = $("#mission-stage");
  if (!section || !stage) return;
  let status;
  try { status = await call(); } catch { return; }
  if (!status.hasMission && !status.revealed) return;
  section.hidden = false;

  if (status.revealed) return renderReveal(status.all, myId);

  const saved = localStorage.getItem(KEY);
  if (saved) {
    try { return renderMission(await unlock(saved)); } catch { localStorage.removeItem(KEY); }
  }
  renderLocked();

  // Skift til afsløringen af sig selv, hvis siden står åben ved midnat.
  const wait = new Date(status.revealAt).getTime() - Date.now();
  if (wait > 0 && wait < 2 ** 31 - 1) {
    setTimeout(async () => {
      try { const s = await call(); if (s.revealed) renderReveal(s.all, myId); } catch {}
    }, wait + 1500);
  }

  function unlock(code) {
    return call({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
  }

  function renderLocked(error = "") {
    stage.innerHTML = `
      <form class="envelope" id="mission-form" autocomplete="off">
        <div class="envelope__flap" aria-hidden="true"></div>
        ${seal}
        <p class="envelope__lead">Fortroligt</p>
        <label class="envelope__label" for="mission-code">Indtast din personlige kode</label>
        <input class="envelope__code" id="mission-code" name="code" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="····" required>
        <button class="btn btn--solid" type="submit">Bryd seglet</button>
        <p class="envelope__error" role="alert">${esc(error)}</p>
      </form>`;
    const form = $("#mission-form");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector("button");
      const code = form.code.value.trim();
      btn.disabled = true;
      try {
        const m = await unlock(code);
        localStorage.setItem(KEY, code);
        renderMission(m, true);
      } catch (x) {
        renderLocked(x.status === 403 ? "Forkert kode. Prøv igen, old sport." : "Noget gik galt. Prøv igen.");
        $("#mission-code").focus();
      }
    });
  }

  function renderMission(m, fresh = false) {
    stage.innerHTML = `
      <article class="dossier${fresh ? " is-fresh" : ""}">
        <p class="dossier__stamp">Strengt fortroligt</p>
        <p class="dossier__kicker">Operation</p>
        <h3 class="dossier__title">${esc(m.title)}</h3>
        <p class="dossier__text">${esc(m.text)}</p>
        <p class="dossier__foot">Fortæl det ikke til nogen. Alle missioner afsløres kl. 24.</p>
        <button type="button" class="link dossier__hide" id="mission-hide">Skjul missionen</button>
      </article>`;
    $("#mission-hide").onclick = () => {
      localStorage.removeItem(KEY);
      renderLocked();
    };
  }

  function renderReveal(list = [], me) {
    $("#mission-title").textContent = "Missionerne afsløret";
    $("#mission-sub").textContent = "Godt nytår! Her er, hvad alle gik rundt og pønsede på i aftes.";
    stage.innerHTML = `<ol class="reveal">${list
      .map(
        (m, i) => `<li class="reveal__card${m.id === me ? " is-me" : ""}" style="--i:${i}">
          <p class="reveal__who">${esc(m.name)}</p>
          <h3 class="reveal__title">${esc(m.title)}</h3>
          <p class="reveal__text">${esc(m.text)}</p>
        </li>`
      )
      .join("")}</ol>`;
  }
}
