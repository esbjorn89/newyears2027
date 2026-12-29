// Musikønsker: søg et nummer frem, og læg det på nytårsplaylisten.
const $ = (s) => document.querySelector(s);
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const input = $("#music-q");
const results = $("#music-results");
const status = $("#music-status");
const SHOWN = 12;
let api, state = { wishes: [] }, found = [], showAll = false, mySong = "";

const song = (t, end, sub = "") => `<li class="song">
    ${t.image ? `<img class="song__cover" src="${esc(t.image)}" alt="" width="56" height="56" loading="lazy">` : `<span class="song__cover"></span>`}
    <div class="song__text"><p class="song__name">${esc(t.name)}</p><p class="song__artist">${esc(t.artists)}</p>${sub}</div>
    ${end}
  </li>`;

function renderWishes() {
  const { wishes, connected, admin, max } = state;
  const mine = wishes.filter((w) => w.mine).length;
  $("#music-search").hidden = !connected;
  $("#music-closed").hidden = connected;
  $("#music-count").textContent = connected ? `Du har brugt ${mine} af dine ${max} ønsker.` : "";
  $("#music-suggest").innerHTML = connected && mySong && !mine
    ? `<button type="button" class="link" data-suggest>Søg efter din dansegulvssang: ${esc(mySong)}</button>` : "";
  $("#music-admin").innerHTML = !admin ? ""
    : !admin.configured ? `<p class="music__note">Kun du ser dette: Spotify-koderne mangler stadig i Vercel.</p>`
    : !connected ? `<a class="btn btn--solid" href="/api/spotify">Forbind Spotify</a><p class="music__note">Kun du ser denne knap.</p>`
    : admin.playlist ? `<a class="btn" href="${esc(admin.playlist)}" target="_blank" rel="noopener">Åbn playlisten i Spotify</a><p class="music__note">Kun du ser denne knap.</p>` : "";
  const visible = showAll ? wishes : wishes.slice(0, SHOWN);
  $("#music-list").innerHTML = visible.length
    ? visible.map((w) => song(w,
        w.canRemove ? `<button type="button" class="song__remove" data-remove="${esc(w.id)}" aria-label="Fjern ${esc(w.name)}">&times;</button>` : "",
        `<p class="song__by">Ønsket af ${esc(w.byName)}</p>`)).join("")
    : connected ? `<li class="photos__empty">Ingen ønsker endnu. Vælg aftenens første nummer.</li>` : "";
  $("#music-more").hidden = showAll || wishes.length <= SHOWN;
  $("#music-more").textContent = `Vis alle ${wishes.length} numre`;
}

function renderResults() {
  const taken = new Map(state.wishes.map((w) => [w.id, w]));
  results.innerHTML = found.map((t) => song(t, taken.has(t.id)
    ? `<span class="song__taken">På listen</span>`
    : `<button type="button" class="btn btn--small" data-add="${esc(t.id)}" aria-label="Ønsk ${esc(t.name)} med ${esc(t.artists)}">Ønsk</button>`)).join("");
}

const load = () => api("/api/music").then((s) => { state = s; renderWishes(); });

let timer, run = 0;
async function search() {
  const q = input.value.trim();
  const me = ++run;
  if (q.length < 2) { found = []; renderResults(); status.textContent = ""; return; }
  status.textContent = "Søger …";
  try {
    const list = await api("/api/music?q=" + encodeURIComponent(q));
    if (me !== run) return; // en nyere søgning er i gang
    found = list;
    status.textContent = list.length ? "" : "Ingen numre fundet. Prøv med titel og kunstner.";
  } catch (x) {
    if (me !== run) return;
    found = [];
    status.textContent = x.message;
  }
  renderResults();
}

export function initMusic(apiFn, me) {
  api = apiFn;
  mySong = me.answers?.song || "";
  const back = new URLSearchParams(location.search).get("spotify");
  if (back) {
    history.replaceState(null, "", location.pathname + "#musik");
    $("#music-closed").textContent = back === "ok" ? "" : "Spotify blev ikke forbundet. Prøv igen.";
    // Siden var skjult, mens den loadede, så hop ned til sektionen nu.
    setTimeout(() => $("#musik").scrollIntoView(), 300);
  }

  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(search, 350); });
  $("#music-search").addEventListener("submit", (e) => { e.preventDefault(); clearTimeout(timer); search(); });
  $("#music-suggest").addEventListener("click", (e) => {
    if (e.target.closest("[data-suggest]")) { input.value = mySong; search(); }
  });
  $("#music-more").addEventListener("click", () => { showAll = true; renderWishes(); });

  results.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    const t = found.find((x) => x.id === b.dataset.add);
    b.disabled = true;
    status.textContent = "Lægger nummeret på listen …";
    try {
      await api("/api/music", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: t.id }) });
      status.textContent = `${t.name} er på playlisten.`;
      found = []; input.value = "";
    } catch (x) {
      status.textContent = x.message;
    }
    await load().catch(() => {});
    renderResults();
  });

  $("#music-list").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-remove]");
    if (!b) return;
    b.disabled = true;
    try {
      await api("/api/music?id=" + encodeURIComponent(b.dataset.remove), { method: "DELETE" });
      status.textContent = "Nummeret er fjernet.";
    } catch (x) {
      status.textContent = x.message;
    }
    await load().catch(() => {});
    renderResults();
  });

  load().catch(() => {});
}
