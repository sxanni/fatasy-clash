const $ = (selector) => document.querySelector(selector);
const game = $("#game"),
  field = $(".field"),
  hand = $("#hand"),
  inspect = $("#inspect"),
  panel = $("#panel");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const records = {
  shield:
    "M12 1 3 5v8h2v3h2v3h3v2h2v2h2v-2h2v-2h2v-3h2v-3h1V5L12 1ZM12 4l6 3v6h-2v3h-2v2h-2V4Z",
  blade:
    "M22 1h-5v2h-2v2h-2v2h-2v2H9v2H7v3H5v-2H2v3h2v2h2v2H4v2H2v2h4v-2h2v-2h2v2h2v2h3v-3h-2v-2h-2v-3h2v-2h2v-2h2V9h2V7h2V5h1z",
  flame:
    "M12 1h2v3h2v4h2V6h2v6h2v6h-2v3h-4v2H8v-2H5v-2H3v-8h2V8h2V6h2v6h2V8h2V4h-1ZM12 13h-2v2H8v4h2v2h4v-2h2v-3h-2v2h-2Z",
  sand: "M7 2h10v3h-2v2h2v2h2v3h2v7h-2v2H5v-2H3v-7h2V9h2V7h2V5H7zM7 7v2h10V7ZM9 11H7v2H5v4h2v-4h2Z",
  fist: "M4 6h1v-3h4v7H6V8H4Zm6-5h4v8h-4Zm5 1h4v8h-4Zm5 3h3v7h-3ZM2 8h2v2h4v2h6v3H9v2h6v-2h1v-4h3v2h3v4h-2v2h-3v4H7v-4H4v-3H2z",
  eye: "M1 11h2V9h3V7h3V5h6v2h3v2h3v2h2v3h-2v2h-3v2h-3v2H9v-2H6v-2H3v-2H1Zm4 1v2h3v2h2V9H8v2H5Zm10-3v7h2v-2h2v-3h-2V9ZM11 9v2h2V9Z",
  rewind: "M12 4v16L2 12ZM22 4v16l-10-8Z",
  hero: "M6 1h5v2h5V1h4v5h-2v2h4v4h-3v3h-3v3h2v4h-5v-4h-3v3H8v2H4v-4h2v-3H4v-3H1v-2h5V9h3V7H6V5H4V2h2ZM12 6v2h3V6Zm4 4v2h2v-2Z",
  boss: "M2 1h3v4h3V3h8v2h3V1h3v7h-3v2h-1v8h-3v3h-2v2h-2v-2H9v-3H6v-8H5V8H2ZM6 9v3h3v2h2v-4H9V9Zm7 1v4h2v-2h3V9h-3v1ZM11 15v5h2v-5Z",
  restart:
    "M3 3h2v4h2V5h3V3h7v2h3v3h2v9h-2v2h-3v2H8v-2H5v-4h3v2h8v-2h2V9h-2V7h-6v2H8v1h4v2H2V3Z",
  journal:
    "M3 3h8v1h2V3h8v2h2v15h-9v2h-4v-2H1V5h2ZM4 6v11h5v1h1V7H9V6ZM14 7v11h1v-1h5V6h-5v1Z",
  help: "M7 2h10v2h3v7h-3v2h-3v3h-4v-5h3V9h3V6H8v3H4V4h3ZM10 18h4v4h-4Z",
  sound:
    "M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2ZM14 7h2v2h1v6h-1v2h-2ZM18 3h2v3h2v12h-2v3h-2v-4h2V7h-2Z",
  mute: "M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2ZM15 8h2v2h2V8h2v3h-2v2h2v3h-2v-2h-2v2h-2v-3h2v-2h-2Z",
  star: "M10 1h4v6h3v3h6v4h-6v3h-3v6h-4v-6H7v-3H1v-4h6V7h3Z",
  bolt: "M13 1h7l-6 8h7L6 23l4-10H3Z",
  flag: "M4 2h2v1h6v2h7v-2h3v11h-7v-2H6v10H3V2Z",
  deck: "M3 2h14v3H6v13H3zM8 7h13v15H8ZM11 10v9h7v-9Z",
  clock:
    "M4 3h16v3h-2v4h-2v4h2v4h2v3H4v-3h2v-4h2v-4H6V6H4zm5 3v3h2v2h2V9h2V6zm2 7v2H9v3h6v-3h-2v-2Z",
};
function ico(n) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges"><path fill-rule="evenodd" d="' +
    records[n] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-ico]")
  .forEach((el) => (el.innerHTML = ico(el.dataset.ico)));
for (const [id, key] of Object.entries({
  heroInfo: "hero",
  bossInfo: "boss",
  help: "help",
  journal: "journal",
  sound: "mute",
  restart: "restart",
}))
  $("#" + id).innerHTML = ico(key);
for (let i = 0; i < 27; i++) {
  const dot = document.createElement("i");
  dot.style.cssText =
    "--x:" +
    ((i * 37) % 100) +
    "%;--y:" +
    (43 + ((i * 71) % 56)) +
    "%;--time:" +
    (3 + (i % 6)) +
    "s;--delay:-" +
    i * 0.73 +
    "s";
  $(".motes").append(dot);
}
const paletteByCard = [
  "#ff6633",
  "#45ceff",
  "#ffbd43",
  "#c94aff",
  "#54eb8b",
  "#f8385c",
  "#50adff",
  "#47f699",
  "#ff952c",
  "#ff3656",
  "#6ab8ff",
  "#f8ac20",
  "#894dff",
  "#ff84c9",
  "#e82c52",
  "#ff9940",
  "#57f7ff",
  "#ffba32",
  "#427bff",
  "#cb6aff",
];
const tones = {
  Shield: "#7aeaff",
  Blade: "#ff9e85",
  Magic: "#deabff",
  Scout: "#ffd478",
};
const emblem = (m) =>
  m.id === 0
    ? "flame"
    : m.id === 2
      ? "sand"
      : m.type === "Shield"
        ? "shield"
        : m.type === "Magic"
          ? "bolt"
          : "blade";
const still = (i) => "assets/art" + i + ".webp";
const motion = (i) => (reduced.matches ? still(i) : "assets/move" + i + ".gif");
const colors = (i) =>
  "--tint:" +
  paletteByCard[i] +
  ";--bright:color-mix(in srgb,var(--tint) 39%,#fff);--deep:color-mix(in srgb,var(--tint) 40%,#11062f)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const who = (k) => (k === "you" ? "Summoner" : "Iron Knight");
const avatar = (k) => (k === "you" ? $(".summoner") : $(".knight"));
let state,
  selected = null,
  busy = false,
  sequence = 0,
  trigger = "next",
  dismissScene,
  noticeTimer,
  duelStart;
let audio,
  sound = false;
const handArt = new Map();
function sfx(k) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume().catch(() => {});
  const tone = audio.createOscillator(),
    vol = audio.createGain(),
    t = audio.currentTime;
  const [a, b, len] = {
    open: [780, 1080, 0.06],
    close: [660, 400, 0.06],
    Blade: [840, 64, 0.18],
    Magic: [180, 1320, 0.24],
    Shield: [930, 380, 0.21],
    Scout: [400, 1270, 0.15],
    counter: [260, 1600, 0.32],
    hit: [140, 39, 0.21],
    bell: [950, 390, 0.4],
  }[k] || [430, 160, 0.1];
  tone.frequency.setValueAtTime(a, t);
  tone.frequency.exponentialRampToValueAtTime(b, t + len);
  tone.type = k === "Blade" ? "triangle" : "sine";
  vol.gain.setValueAtTime(0.1, t);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + len);
  tone.connect(vol).connect(audio.destination);
  tone.start();
  tone.stop(t + len);
}
function flash(text, ms = 1800) {
  const n = $("#notice");
  clearTimeout(noticeTimer);
  n.hidden = false;
  n.textContent = text;
  noticeTimer = setTimeout(() => (n.hidden = true), ms);
}
function clipInto(img, id, play = true) {
  img.onerror = () => {
    img.onerror = null;
    img.src = still(id);
    img.classList.add("stillfx");
  };
  img.src = play ? motion(id) : still(id);
}
function makeHand() {
  hand.replaceChildren();
  for (let slot = 0; slot < 4; slot++) {
    let id = state.hand[slot],
      c = Duel.cards[id];
    let btn = document.createElement(c ? "button" : "div");
    if (!c) {
      btn.className = "slot";
      btn.innerHTML = ico("deck");
      hand.append(btn);
      continue;
    }
    btn.dataset.id = id;
    btn.className = "card" + (state.saved === id ? " saved" : "");
    btn.style.cssText = colors(id);
    btn.setAttribute(
      "aria-label",
      c.name + " · " + c.type + " · " + c.description,
    );
    btn.innerHTML =
      '<img class="art" alt=""><span class="gem">' +
      ico(emblem(c)) +
      '</span><i class="shine"></i><b class="cardname ' +
      (c.name.length >= 11 ? "long" : "") +
      '">' +
      c.name +
      "</b>" +
      (state.saved === id ? '<span class="echo">Echo</span>' : "");
    let art = btn.querySelector("img");
    clipInto(art, id, false);
    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" && !busy && !reduced.matches)
        clipInto(art, id);
    });
    btn.addEventListener("pointerleave", () => clipInto(art, id, false));
    btn.onclick = () => pick(id);
    hand.append(btn);
  }
}
function meter(k) {
  const a = state[k],
    isPlayer = k === "you";
  $("#" + k + "hp").textContent = a.hp + " / 30";
  $("#" + k + "bar").style.width = (100 * a.hp) / 30 + "%";
  const flags = [];
  if (a.armor) flags.push(["shield", a.armor + " Armor"]);
  if (a.counter)
    flags.push(["shield", a.counter === "next" ? "Next hit" : "Heavy only"]);
  if (a.dodge) flags.push(["star", "Dodge"]);
  if (a.sand) flags.push(["sand", "Blinded"]);
  if (a.weak) flags.push(["blade", "−" + a.weak + " attack"]);
  if (a.riposte) flags.push(["blade", "Riposte"]);
  if (isPlayer && state.boost) flags.push(["bolt", "+" + state.boost + " hit"]);
  if (!isPlayer && a.charge >= 4) flags.push(["bolt", a.charge + "/6"]);
  $("#" + k + "state").innerHTML = flags
    .map((a) => '<span tabindex="0">' + ico(a[0]) + a[1] + "</span>")
    .join("");
}
function paint() {
  const s = state,
    keep = s.turn === "keep",
    foe = s.turn === "foe";
  game.classList.toggle("keeping", keep);
  game.classList.toggle("busy", busy);
  game.dataset.side = s.turn;
  $("#round").textContent = String(s.round).padStart(2, "0");
  $("#phase span").textContent = s.winner
    ? s.winner === "you"
      ? "Victory"
      : "Defeat"
    : keep
      ? "Keep one"
      : foe
        ? "Rival Turn"
        : "Your Turn";
  $("#phase").classList.toggle("enemy", foe || s.winner === "foe");
  meter("you");
  meter("foe");
  $("#picker").hidden = !keep;
  const tell = Duel.intent(s);
  $("#tell").innerHTML = s.winner
    ? ""
    : foe
      ? ""
      : s.scouted
        ? '<button class="seen">' + ico("eye") + tell.hint + "</button>"
        : "";
  $("#clue").textContent = s.scouted
    ? "Scout · " + tell.hint
    : "Carry it over with Echo";
  $("#actionLabel").textContent =
    s.actions + (s.actions === 1 ? " Action" : " Actions");
  document.querySelectorAll("#pips i").forEach((p, i) => {
    p.classList.toggle("out", i >= s.actions);
    p.classList.toggle("rival", foe);
  });
  $("#charge").textContent = s.you.charge + "/6";
  $("#encore").classList.toggle("ready", Duel.canUse(s, "encore"));
  $("#encore").setAttribute(
    "aria-label",
    "Encore · " + s.you.charge + " of 6 charge",
  );
  for (const n of ["attack", "scout", "encore"])
    $("#" + n).disabled = busy || s.turn !== "you";
  for (let btn of hand.querySelectorAll("button")) {
    btn.disabled = busy || !["you", "keep"].includes(s.turn);
    btn.classList.toggle("picked", Number(btn.dataset.id) === selected);
    btn.setAttribute(
      "aria-pressed",
      String(Number(btn.dataset.id) === selected),
    );
  }
  $(".knight").dataset.plan = s.plan;
  $(".knight").classList.toggle("warded", s.foe.armor > 0);
  $(".summoner").classList.toggle("warded", s.you.armor > 0 || !!s.you.counter);
  $(".summoner").classList.toggle("charged", s.you.charge === 6);
}
function dismiss() {
  selected = null;
  $("#veil").hidden = inspect.hidden = true;
  inspect.replaceChildren();
  hand.querySelectorAll(".picked").forEach((b) => {
    b.classList.remove("picked");
    b.setAttribute("aria-pressed", "false");
  });
}
function pick(id) {
  if (busy || panel.open || !state.hand.includes(id)) return;
  if (state.turn === "keep") return pass(id);
  if (!Duel.canUse(state, id)) return;
  if (selected === id && !Duel.cards[id].counter) return play(id);
  if (selected === id) return;
  sfx("open");
  selected = id;
  trigger = "next";
  $("#notice").hidden = true;
  const m = Duel.playerMove(state, id);
  const { power, guard, heal, advantage } = Duel.prepare(state, "you", m);
  const info = [];
  if (m.hit) info.push(power + " power");
  if (guard) info.push("+" + guard + " armor");
  if (heal) info.push("+" + Math.min(30 - state.you.hp, heal) + " HP");
  if (advantage) info.push("Advantage");
  if (m.echo) info.push("Echo");
  if (state.foe.counter && m.hit) info.push("Parry armed!");
  const options = m.counter
    ? '<div class="trigger"><button aria-pressed="true" data-guard="next">Next Hit</button><button aria-pressed="false" data-guard="heavy">Heavy Hit Only</button></div><button class="buy">Play Card</button>'
    : '<span class="playhint">Tap again to play</span><button class="commit" aria-label="Play ' +
      m.name +
      '"></button>';
  inspect.innerHTML =
    '<div class="preview card" style="' +
    colors(id) +
    '"><button class="dismiss" aria-label="Close preview">×</button><div class="movie"><img alt=""><span class="gem">' +
    ico(emblem(m)) +
    '</span></div><div class="copy"><h2>' +
    m.name +
    '</h2><div class="badges">' +
    m.type +
    " <i>◆</i> 1 action</div><p>" +
    m.description +
    "</p>" +
    (info.length ? "<small>" + info.join(" · ") + "</small>" : "") +
    options +
    "</div></div>";
  $("#veil").hidden = inspect.hidden = false;
  clipInto($(".movie img"), id);
  $(".dismiss").onclick = dismiss;
  for (let b of inspect.querySelectorAll("[data-guard]"))
    b.onclick = () => {
      trigger = b.dataset.guard;
      inspect
        .querySelectorAll("[data-guard]")
        .forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      sfx("open");
    };
  inspect.querySelector(".buy,.commit").onclick = () => play(id);
  paint();
}
function start(seed = 0, avoid = -1, opening = null) {
  sequence++;
  busy = false;
  panel.oncancel = null;
  panel.close();
  dismiss();
  dismissScene?.cancel();
  $("#highlight").hidden = true;
  $("#moment").hidden = true;
  document.querySelectorAll("#moment .cutin").forEach((node) => node.remove());
  $("#notice").hidden = true;
  $("#fx").replaceChildren();
  $("#floaters").replaceChildren();
  state = Duel.create(seed, avoid);
  if (opening !== null) state.first = state.plan = opening;
  duelStart = performance.now();
  makeHand();
  paint();
  $("#game").focus({ preventScroll: true });
}
function runBack() {
  start(state.seed, -1, state.first);
}
function shuffleFight() {
  start(Math.floor(Math.random() * 2147483646) + 1, state.first);
}

function motionFx(e) {
  const actor = e.counter || e.evaded ? e.enemy : e.side;
  const defender = e.returned ? e.side : e.enemy;
  const target = avatar(defender),
    caster = avatar(actor);
  const color = tones[e.category] || "#fff0ad";
  const portrait = matchMedia("(orientation:portrait)").matches;
  function locate(key) {
    let bounds = field.getBoundingClientRect(),
      rect = avatar(key).getBoundingClientRect();
    const x = key === "you" ? (portrait ? 0.34 : 0.56) : 0.52;
    return (
      "--left:" +
      ((rect.x - bounds.x + rect.width * x) / bounds.width) * 100 +
      "%;--top:" +
      ((rect.y - bounds.y + rect.height * 0.49) / bounds.height) * 100 +
      "%;"
    );
  }
  function number(key, msg, c) {
    const el = document.createElement("span");
    el.className = "pop";
    el.style.cssText = locate(key) + "--color:" + c;
    el.textContent = msg;
    $("#floaters").append(el);
    setTimeout(() => el.remove(), 990);
  }
  const incoming = e.damage || e.returned;
  if (incoming)
    number(defender, "−" + incoming, e.counter ? "#7effff" : "#fff6bf");
  if (e.armor) number(e.enemy, e.armor + " blocked", "#75ecff");
  if (e.heal) number(e.side, "+" + e.heal, "#7affb7");
  if (e.guard && !e.heal) number(e.side, "+" + e.guard + " Armor", "#75e3ff");
  if (e.evaded) number(e.enemy, "Miss", "#92f9ff");
  for (const a of [target, caster]) a.classList.remove("moving", "hurt");
  void field.offsetWidth;
  caster.classList.add("moving");
  if (incoming) target.classList.add("hurt");
  if (!reduced.matches) {
    const at = locate(
      e.evaded || e.damage || e.counter || e.armor ? defender : e.side,
    );
    const nodes = document.createDocumentFragment();
    for (let i = 0; i < 19; i++) {
      let p = document.createElement(i ? "i" : "b");
      p.style.cssText =
        at +
        "--color:" +
        color +
        ";--dx:" +
        Math.round(Math.sin(i * 1.74) * (28 + i * 5)) +
        "px;--dy:" +
        Math.round(Math.cos(i * 1.74) * (31 + i * 5)) +
        "px";
      nodes.append(p);
    }
    $("#fx").replaceChildren(nodes);
  }
  if (e.category === "Scout") {
    $(".summoner").classList.remove("reading");
    void field.offsetWidth;
    $(".summoner").classList.add("reading");
  }
  sfx(e.counter ? "counter" : e.category);
}
const motionBank = new Map();
function preload(id) {
  if (motionBank.has(id) || reduced.matches) return;
  const img = new Image();
  motionBank.set(id, img);
  img.src = motion(id);
  img.onerror = () => motionBank.delete(id);
}
function readyImage(img, id) {
  img.className = "";
  clipInto(img, id);
}
function beforeMove() {
  return { you: { ...state.you }, foe: { ...state.foe }, boost: state.boost };
}

function moveResult(e, before) {
  const results = [];
  for (const side of [e.enemy, e.side]) {
    const prev = before[side], now = state[side];
    const name = side === "you" ? "You" : "Knight";
    const changes = [];
    if (prev.hp !== now.hp) changes.push("HP " + prev.hp + " → " + now.hp);
    if (prev.armor !== now.armor) changes.push("Armor " + prev.armor + " → " + now.armor);
    if (changes.length) results.push(name + "  " + changes.join(" · "));
    if (now.weak > prev.weak) results.push(name + "  −" + now.weak + " on next attack");
  }
  if (state.boost > before.boost) results.push("Your next attack gets +" + state.boost + " this turn");
  if (state.you.counter && !before.you.counter)
    results.push(state.you.counter === "heavy" ? "Reflect the next heavy hit" : "Reflect the next hit");
  if (state.foe.counter && !before.foe.counter) results.push("Knight will reflect your next hit");
  if (state.foe.sand && !before.foe.sand) results.push("The next heavy strike will miss");
  if (state.you.dodge && !before.you.dodge) results.push("You’ll dodge the next strike");
  if (e.counter) results.unshift(e.source + " reflected");
  if ((e.evaded || !results.length) && !e.armor) results.push(e.details.join(" · "));
  if (e.armor) results.push(e.armor + " damage blocked");
  return results.join("\n");
}

function showMove(e, before) {
  paint();
  motionFx(e);
  const major = e.counter || e.special || e.finish;
  const box = $(major ? "#highlight" : "#moment");
  const owner = e.side;
  const label = (owner === "you" ? "You" : "Iron Knight") +
    " · " + (4 - state.actions) + " of 4";
  const result = moveResult(e, before);
  const next = state.winner ? "See result" : state.actions
    ? e.side === "foe" ? "Next enemy move" : "Continue"
    : e.side === "foe" ? "Your turn" : state.hand.length ? "Choose a card to keep" : "Knight’s turn";
  box.style.setProperty("--flash", tones[e.category] || "#ffdb86");
  if (major) {
    $("#cinename").textContent = e.name;
    $("#cinemsg").textContent = label + (e.counter ? " · Countered" : "") + "\n" + result;
    readyImage($("#clip"), e.art);
  } else {
    $("#moment span").textContent = label;
    $("#moment strong").textContent = e.name;
    $("#moment small").textContent = result;
    if (!reduced.matches && !["Attack", "Jab"].includes(e.name)) {
      const effect = document.createElement("img");
      effect.alt = "";
      readyImage(effect, e.art);
      effect.classList.add("cutin");
      box.prepend(effect);
    }
  }
  box.querySelector(".continue").textContent = next + "  »";
  box.setAttribute("aria-label", [label, e.name, result, next].join(". "));
  box.hidden = false;
  box.focus({ preventScroll: true });
  return new Promise((resolve) => {
    function finish() {
      dismissScene = null;
      box.onclick = null;
      box.hidden = true;
      box.querySelector(".cutin")?.remove();
      $("#clip").removeAttribute("src");
      resolve();
    }
    // Ignore the second tap of a double tap that played the previous move.
    const opened = performance.now();
    dismissScene = () => {
      if (performance.now() - opened >= 350) finish();
    };
    box.onclick = dismissScene;
    dismissScene.cancel = finish;
  });
}
function keepPrompt() {
  Duel.endTurn(state);
  paint();
  if (!state.hand.length) pass(null);
}
async function play(id) {
  if (busy || panel.open || state.turn !== "you") return;
  if (id === "encore" && !Duel.canUse(state, id)) {
    dismiss();
    return flash(
      state.you.charge < 6
        ? "Encore · " + state.you.charge + "/6 · Charge with turns and hits"
        : "Play an attack card first",
    );
  }
  if (!Duel.canUse(state, id)) return;
  const token = sequence,
    option = trigger;
  dismiss();
  $("#notice").hidden = true;
  busy = true;
  const before = beforeMove();
  const event = Duel.action(state, id, option);
  makeHand();
  await showMove(event, before);
  if (token !== sequence) return;
  busy = false;
  if (state.winner) return results();
  if (!state.actions) return keepPrompt();
  paint();
}
async function pass(id) {
  if (busy || state.turn !== "keep" || panel.open) return;
  const token = sequence;
  busy = true;
  Duel.keep(state, id);
  makeHand();
  paint();
  state.steps.forEach((t) => preload(Duel.knightMoves[t].art));
  await sleep(420);
  while (sequence === token && state.actions > 0 && !state.winner) {
    const before = beforeMove();
    let event = Duel.enemyMove(state);
    await showMove(event, before);
    if (sequence !== token) return;
    await sleep(95);
  }
  if (sequence !== token) return;
  if (state.winner) {
    busy = false;
    return results();
  }
  Duel.nextTurn(state);
  busy = false;
  makeHand();
  paint();
  sfx("open");
  if (state.round === 8) flash("Bridge bell · Heavy hits gain +2 damage", 3200);
}
function modal(title, body) {
  dismiss();
  $("#paneltitle").textContent = title;
  $("#contents").innerHTML = body;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  panel.oncancel = null;
}
function replayButtons() {
  return (
    '<button class="modalbtn primary" id="repeat">' +
    ico("restart") +
    ' Run It Back</button><button class="modalbtn" id="mix">' +
    ico("deck") +
    ' Shuffle and Fight</button><p class="hint">Repeat the same deal and opening, or draw a different hand against a new opening.</p>'
  );
}
function bindReplay() {
  $("#repeat").onclick = runBack;
  $("#mix").onclick = shuffleFight;
}
function results() {
  const victory = state.winner === "you";
  const t = Math.floor((performance.now() - duelStart) / 1000);
  const elapsed = Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2);
  const ko = state.log.at(-1);
  const line = victory
    ? "The Iron Knight yields the bridge."
    : state.reflected
      ? "You read the knight. Try saving a strike to replay after his armor breaks."
      : "Try Mirror Guard on Heavy Hit Only. A jab can bait your counter.";
  modal(
    victory ? "Victory!" : "Defeat",
    '<div class="resultbox"><img src="assets/' +
      (victory ? "summoner" : "knight") +
      '.webp" alt=""><strong>' +
      who(state.winner) +
      " wins</strong><p>" +
      line +
      '</p></div><div class="stats"><span>Round<strong>' +
      state.round +
      "</strong></span><span>Time<strong>" +
      elapsed +
      "</strong></span><span>Finish<strong>" +
      ko.name +
      "</strong></span></div>" +
      replayButtons() +
      '<button class="modalbtn" id="recap">Battle log</button>',
  );
  bindReplay();
  $("#recap").onclick = historyView;
  sfx("bell");
}
function historyView() {
  let entries = state.log
    .toReversed()
    .map(
      (e, i, arr) =>
        (i === 0 || arr[i - 1].round !== e.round
          ? "<h3>Round " + e.round + "</h3>"
          : "") +
        '<div class="record"><img alt="" src="' +
        still(e.art) +
        '"><div>' +
        e.name +
        "<span>" +
        e.details.join(" · ") +
        '</span></div><span class="whose ' +
        ((e.side === "foe" && !e.counter) || (e.side === "you" && e.counter)
          ? "rival"
          : "") +
        '">' +
        who(e.counter ? e.enemy : e.side) +
        "</span></div>",
    )
    .join("");
  modal(
    "Battle log",
    "<p><b>" +
      state.deck.length +
      "</b> to draw · <b>" +
      state.discard.length +
      "</b> discarded · <b>" +
      state.hand.length +
      '</b> in hand</p><button class="modalbtn" id="showDeck">' +
      ico("deck") +
      " View deck</button>" +
      (entries ||
        '<p class="hint">The bridge is quiet. Your first move will appear here.</p>'),
  );
  $("#showDeck").onclick = deckView;
}
function deckView() {
  modal(
    "Summoner deck",
    "<p>18 shared moves · 2 exclusives</p>" +
      Duel.cards
        .map(
          (c) =>
            '<div class="record"><img src="' +
            still(c.id) +
            '" alt=""><div><b>' +
            c.name +
            (c.exclusive ? " ★" : "") +
            "</b><span>" +
            c.description +
            "</span></div></div>",
        )
        .join("") +
      '<button class="modalbtn" id="logback">Battle log</button>',
  );
  $("#logback").onclick = historyView;
}
function instructions() {
  modal(
    "How to play",
    '<p class="helptext">You’re the <b>Summoner</b>. Bring the Iron Knight from 30 health to zero. Read his stance and plan around four moves.</p><h3>Play four actions</h3><p class="helptext">Tap a card to inspect it. Tap the enlarged card again to play. For Mirror Guard, choose which hit to reflect and press Play Card. You can switch previews freely. Attack costs one action and never uses a card.</p><h3>Watch and respond</h3><p class="helptext">Use Scout to read the main threat. At the end of your four actions, tap a remaining card to keep it for a boost next turn, or choose Draw Four. The knight takes four actions. Each move waits for you. Read the result and tap it or press Enter to continue. An empty draw pile reshuffles automatically.</p><h3>Matchups</h3><p class="helptext">Shield beats Blade. Blade beats Magic. Magic beats Shield. An advantage adds 1 damage or 1 armor. Armor absorbs damage until your next turn. Look for the heavy bonus after the round-eight bell.</p><h3>Encore</h3><p class="helptext">Gain 1 charge per turn and 1 for the first hit that draws blood each turn. At 6/6, replay your latest attack card from this turn for one action. The hit checks the knight’s defenses again.</p><h3>Shortcuts</h3><p class="helptext">1–4 · Choose a card. Enter · Play a preview or continue a highlight. Escape · Close a preview. A · Attack. S · Scout. E · Encore. The book opens your move history and deck.</p><button class="modalbtn primary" id="gotit">Back to the bridge</button>',
  );
  $("#gotit").onclick = closePanel;
}
function closePanel() {
  panel.close();
  if (state.winner) results();
}
function resetMenu() {
  modal(
    "Restart duel?",
    "<p>The current fight will end. Choose your next opening hand.</p>" +
      replayButtons() +
      '<button class="modalbtn" id="resume">Keep playing</button>',
  );
  bindReplay();
  $("#resume").onclick = closePanel;
}
function functionsInfo(side) {
  const hero = side === "you";
  modal(
    who(side),
    hero
      ? "<h3>Echo · Passive</h3><p>Save one card. Play it next turn for +2 attack or guard. A saved heal recovers 2 more if it grants no guard.</p><h3>Scout · Foresight</h3><p>Spend one action to see the main threat. Keep a defense that suits the warning.</p><h3>Encore · " +
          state.you.charge +
          "/6</h3><p>Replay your last attack card this turn at its boosted strength for one action and six charge.</p>"
      : "<h3>Riposte · Passive</h3><p>If he parries your move, his next jab gets +2 damage. Watch for the Parry badge.</p><h3>Judgment · " +
          state.foe.charge +
          "/6</h3><p>A heavy blow adds up to 4 damage from the armor he used to block on your turn. Save Mirror Guard for the big strike.</p><h3>Stance · " +
          Duel.intent(state).tell +
          "</h3><p>Use Scout to reveal what this stance means.</p>",
  );
}
$("#attack").onclick = () => play("attack");
$("#encore").onclick = () => play("encore");
$("#scout").onclick = () => play("scout");
$("#veil").onclick = dismiss;
$("#discard").onclick = () => pass(null);
$("#journal").onclick = historyView;
$("#restart").onclick = resetMenu;
$("#heroInfo").onclick = () => functionsInfo("you");
$("#bossInfo").onclick = () => functionsInfo("foe");
$("#help").onclick = instructions;
$("#close").onclick = closePanel;
panel.addEventListener("click", (event) => {
  if (event.target === panel) {
    const box = panel.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      closePanel();
  }
});
panel.addEventListener("cancel", (event) => {
  event.preventDefault();
  closePanel();
});
$("#sound").onclick = () => {
  sound = !sound;
  const btn = $("#sound");
  btn.innerHTML = ico(sound ? "sound" : "mute");
  btn.setAttribute("aria-pressed", sound);
  btn.setAttribute("aria-label", sound ? "Turn sound off" : "Turn sound on");
  sfx("open");
};
document.addEventListener("keydown", (e) => {
  if (panel.open || e.repeat || e.altKey || e.metaKey || e.ctrlKey) return;
  if (dismissScene) {
    if (["Enter", " ", "Escape"].includes(e.key)) {
      e.preventDefault();
      dismissScene?.();
    }
    return;
  }
  if (e.key === "Escape") {
    dismiss();
    return;
  }
  if (
    e.key === "Enter" &&
    selected !== null &&
    !e.target.closest(".trigger,.dismiss")
  ) {
    e.preventDefault();
    play(selected);
    return;
  }
  if (/^[1-4]$/.test(e.key)) {
    const id = state.hand[Number(e.key) - 1];
    if (id !== undefined) pick(id);
  }
  const move = { a: "attack", s: "scout", e: "encore" }[e.key.toLowerCase()];
  if (move) play(move);
});
start();

// One tooltip for the changing hand, HUD and action buttons.
function moveTip(id) {
  const move = Duel.playerMove(state, id);
  const { power, guard, heal, advantage } = Duel.prepare(state, "you", move);
  const stats = [];
  if (move.hit) stats.push(power + " power");
  if (guard) stats.push("+" + guard + " armor");
  if (heal) stats.push("+" + Math.min(30 - state.you.hp, heal) + " HP");
  if (move.echo) stats.push("Echo");
  if (advantage) stats.push("Advantage");
  if (move.hit && state.foe.counter) stats.push("Parry armed!");
  return stats.join(" · ");
}

function tipFor(el) {
  if (el.matches(".hand .card")) {
    const id = Number(el.dataset.id);
    const card = Duel.cards[id];
    if (state.turn === "keep")
      return [card.name, card.description, "Keep for next turn · Echo"];
    return [card.name, card.description, [card.type, moveTip(id)].filter(Boolean).join(" · ")];
  }
  if (el.matches(".traits span")) {
    const name = el.textContent.trim();
    const effects = {
      "Next hit": "Reflects the next incoming hit back at the attacker.",
      "Heavy only": "Reflects the next heavy hit. Light hits pass through.",
      Dodge: "The next strike misses, even if it’s heavy.",
      Blinded: "The next heavy strike misses.",
      Riposte: "The knight’s next jab deals 2 extra damage.",
    };
    const info = effects[name] ||
      (name.includes("Armor") ? "Absorbs damage before health. Unused armor expires at the start of this fighter’s next turn."
      : name.includes("/6") ? "At full charge the knight can use Judgment. A heavy counter can reflect it."
      : name.includes("attack") ? "The next attack deals less damage."
      : "Bonus damage on your next attack this turn.");
    return [name, info];
  }
  switch (el.id) {
    case "attack": return ["Attack", "Strike without using a card.", moveTip("attack") + " · A"];
    case "scout": return ["Scout", "Reveal the knight’s main threat before you decide which card to keep.", "1 action · S"];
    case "encore": {
      const charge = state.you.charge;
      const last = state.last;
      const hint = charge < 6 ? "Gain charge each turn and on your first damaging hit."
        : last ? "Replay " + last.name + " against the knight’s current defenses."
        : "Play an attack card this turn to unlock the replay.";
      return ["Encore · " + charge + "/6", hint, "Replay an attack · 1 action · E"];
    }
    case "heroInfo": return ["Summoner", "View Echo, Scout and Encore."];
    case "bossInfo": return ["Iron Knight", "Check his stance, Riposte and Judgment charge."];
    case "discard": return ["Draw four", "Discard your remaining hand and draw four fresh cards next turn."];
    case "journal": return ["Battle log", "Review past moves and your deck.", state.deck.length + " cards left to draw"];
    case "restart": return ["Rematch", "Repeat the deal or shuffle for a new opening."];
    case "sound": return ["Sound effects", sound ? "Click to mute." : "Click to turn sound on."];
    case "help": return ["How to play", "Review matchups, turn order and keyboard shortcuts."];
  }
  if (el.matches(".energy"))
    return [state.turn === "foe" ? "Knight’s actions" : "Your actions", "Each move costs one action. Each fighter gets four per turn."];
  if (el.matches("[data-guard]"))
    return el.dataset.guard === "heavy"
      ? ["Heavy hit only", "Let lighter blows through and reflect the first heavy strike."]
      : ["Next hit", "Reflect the first strike, even a jab."];
}

function bindTips() {
  const tip = document.createElement("div");
  tip.id = "duel-tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  document.body.append(tip);
  const selector = ".hand .card, .traits span, .energy, [data-guard], .sigil, nav button, #attack, #scout, #encore, #discard";
  let anchor, timer;
  function hideTip() {
    clearTimeout(timer);
    anchor?.removeAttribute("aria-describedby");
    anchor = null;
    tip.hidden = true;
  }
  function reveal(el, delay) {
    if (el === anchor) return;
    hideTip();
    if (!el || el.disabled || panel.open) return;
    anchor = el;
    timer = setTimeout(() => {
      if (!el.isConnected || el.disabled || panel.open) return hideTip();
      const info = tipFor(el);
      if (!info) return hideTip();
      tip.replaceChildren();
      for (const [index, line] of info.entries()) {
        if (!line) continue;
        const part = document.createElement(["strong", "span", "small"][index]);
        part.textContent = line;
        tip.append(part);
      }
      tip.hidden = false;
      el.setAttribute("aria-describedby", tip.id);
      const r = el.getBoundingClientRect();
      const x = r.left + (r.width - tip.offsetWidth) / 2;
      const above = r.top - tip.offsetHeight - 12;
      const y = above >= 8 ? above : r.bottom + 12;
      tip.style.left = Math.max(8, Math.min(x, innerWidth - tip.offsetWidth - 8)) + "px";
      tip.style.top = Math.max(8, Math.min(y, innerHeight - tip.offsetHeight - 8)) + "px";
    }, delay);
  }
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType === "mouse") reveal(e.target.closest(selector), 240);
  });
  document.addEventListener("pointerout", (e) => {
    if (anchor?.contains(e.target) && !anchor.contains(e.relatedTarget)) hideTip();
  });
  document.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) reveal(e.target.closest(selector), 0);
  });
  document.addEventListener("focusout", hideTip);
  document.addEventListener("pointerdown", hideTip, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !tip.hidden) e.stopImmediatePropagation();
    hideTip();
  }, true);
  window.addEventListener("blur", hideTip);
  window.addEventListener("resize", hideTip);
  window.addEventListener("scroll", hideTip, true);
}
bindTips();
