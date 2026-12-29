// Bordplanen: oversigt, gæstekort og flytning af pladser.
// Selve 3D-bordet ligger i table3d.js og hentes først, når man nærmer sig sektionen.
const $ = (id) => document.getElementById(id);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export async function initTable({ api, myId, guests, photoOf }) {
  const plan = await api("/api/seating");
  const N = plan.seats.length;
  let seats = [...plan.seats]; // det, der vises
  let saved = [...plan.seats]; // det, der er gemt
  let picked = null; // valgt plads
  let editing = false;
  let scene = null;

  const guest = (id) => guests().find((g) => g.id === id) || { id, name: id };
  const name = (id) => guest(id).name;
  const dirty = () => seats.some((id, i) => id !== saved[i]);
  const isEnd = (i) => i === 0 || i === N / 2;

  $("bordplan").hidden = false;

  // ── Oversigten (virker også uden 3D)
  function drawPlan() {
    $("seating-plan").innerHTML = seats
      .map((id, i) => `<li style="--s:${i}" class="seat seat--${i}"><button type="button" data-seat="${i}" aria-pressed="${picked === i}"${id === myId ? ' class="is-me"' : ""}>${esc(name(id))}${id === myId ? "<small>Din plads</small>" : ""}</button></li>`)
      .join("") + `<li class="seating__top" aria-hidden="true"></li>`;
  }

  // ── Kortet om den valgte gæst
  function drawCard() {
    const el = $("seating-card");
    $("seating-home").hidden = picked === null;
    el.hidden = picked === null || editing;
    if (el.hidden) return;
    const g = guest(seats[picked]);
    const left = name(seats[(picked + N - 1) % N]), right = name(seats[(picked + 1) % N]);
    const src = photoOf(g), ask = g.answers?.ask_me;
    el.innerHTML = `
      ${src ? `<img src="${esc(src)}" alt="">` : ""}
      <div>
        <p class="seating__name">${esc(g.name)}</p>
        <p>${isEnd(picked) ? "For bordenden, mellem" : "Mellem"} ${esc(left)} og ${esc(right)}${isEnd(picked) ? "" : `, over for ${esc(name(seats[N - picked]))}`}</p>
        ${ask ? `<p class="seating__ask"><span>Spørg om</span> ${esc(ask)}</p>` : ""}
      </div>`;
  }

  // ── Flyt pladser (kun admin)
  function drawAdmin(msg = "") {
    const el = $("seating-admin");
    el.hidden = !plan.canEdit;
    if (!plan.canEdit) return;
    const hint = msg || (!editing ? "" : picked === null ? "Tryk på to gæster for at bytte deres pladser." : `${name(seats[picked])} bytter plads med …`);
    el.innerHTML = `
      <p role="status">${esc(hint)}</p>
      <div>${editing
        ? `<button type="button" class="btn btn--small btn--solid" data-do="save"${dirty() ? "" : " disabled"}>Gem bordplan</button>
           <button type="button" class="link" data-do="cancel">Annullér</button>`
        : `<button type="button" class="btn btn--small" data-do="edit">Flyt pladser</button>`}</div>`;
  }

  function draw(msg) { drawPlan(); drawCard(); drawAdmin(msg); scene?.select(picked, { fly: !editing }); }

  function pick(i) {
    if (editing && picked !== null && i !== null && i !== picked) {
      [seats[picked], seats[i]] = [seats[i], seats[picked]];
      picked = null;
      scene?.setSeats(seats);
    } else picked = i === picked ? null : i;
    draw();
  }

  $("seating-plan").addEventListener("click", (e) => {
    const b = e.target.closest("[data-seat]");
    if (!b) return;
    const i = +b.dataset.seat;
    pick(i);
    $("seating-plan").querySelector(`[data-seat="${i}"]`)?.focus({ preventScroll: true });
    if (!editing && picked !== null) $("seating-stage").scrollIntoView({ block: "center", behavior: "smooth" });
  });
  $("seating-home").addEventListener("click", () => { picked = null; draw(); scene?.home(); });
  $("seating-admin").addEventListener("click", async (e) => {
    const what = e.target.closest("[data-do]")?.dataset.do;
    if (!what) return;
    if (what === "edit") { editing = true; picked = null; draw(); scene?.home(); return; }
    if (what === "cancel") { editing = false; picked = null; seats = [...saved]; scene?.setSeats(seats); draw(); return; }
    e.target.disabled = true;
    try {
      const sending = [...seats];
      await api("/api/seating", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ seats: sending }) });
      saved = sending; editing = false; picked = null;
      draw("Bordplanen er gemt.");
    } catch (x) { draw(x.message || "Det gik ikke. Prøv igen."); }
  });

  draw();

  // ── 3D
  const load = async () => {
    try {
      const { createTable } = await import("./table3d.js");
      scene = await createTable({
        canvas: $("seating-canvas"), stage: $("seating-stage"), seats, myId, name, onPick: pick,
        onMove: () => { $("seating-home").hidden = false; },
      });
      scene.setSeats(seats, false);
      scene.select(picked, { fly: !editing });
      $("seating-stage").classList.add("is-ready");
    } catch (x) {
      console.error(x); // ingen WebGL: oversigten står tilbage
      $("seating-stage").hidden = true;
    }
  };
  new IntersectionObserver((en, io) => { if (en.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "900px" }).observe($("seating-stage"));
}
