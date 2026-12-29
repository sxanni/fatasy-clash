const find = (selector) => document.querySelector(selector);
const arena = find(".arena");
const choices = [...document.querySelectorAll(".move")];
const strikes = { Shield: "Blade", Magic: "Shield", Blade: "Magic" };
const statusLine = find("#outcome");
const again = find("#again");
const guide = find("#guide");
const confirmReset = find("#confirm");
const audioButton = find("#sound");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let audio;
let sound = false;
let life, round, busy, revealTimer, readyTimer;

function effect(type) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  const pulse = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  const [start, end, length] = {
    Shield: [550, 130, 0.16],
    Magic: [280, 1400, 0.25],
    Blade: [1200, 85, 0.16],
    win: [370, 950, 0.28],
    loss: [160, 42, 0.35],
    draw: [220, 190, 0.14],
    on: [440, 790, 0.12],
  }[type];
  pulse.type = type === "loss" ? "sawtooth" : "triangle";
  pulse.frequency.setValueAtTime(start, now);
  pulse.frequency.exponentialRampToValueAtTime(end, now + length);
  volume.gain.setValueAtTime(0.13, now);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + length);
  pulse.connect(volume).connect(audio.destination);
  pulse.start(now);
  pulse.stop(now + length);
}
function renderLife() {
  for (const side of ["you", "rival"]) {
    const meter = find("#" + side);
    meter.setAttribute("role", "img");
    meter.setAttribute(
      "aria-label",
      (side === "you" ? "You" : "Rival") + " · " + life[side] + " of 3 hearts",
    );
    meter.replaceChildren(
      ...Array.from({ length: 3 }, (_, i) =>
        icon(i < life[side] ? "heart" : "empty"),
      ),
    );
  }
}
function showRound() {
  find("#round").textContent = String(round).padStart(2, "0");
}
let activePlay = 0;
function reset() {
  activePlay++;
  shieldPreview = false;
  closeCard();
  clearTimeout(revealTimer);
  arena.removeAttribute("data-action");
  choices.forEach((b) => b.removeAttribute("aria-disabled"));
  clearTimeout(readyTimer);
  life = { you: 3, rival: 3 };
  round = 1;
  busy = false;
  arena.className = "arena";
  statusLine.replaceChildren();
  find(".moves").hidden = false;
  again.hidden = true;
  find("#prompt").textContent = "Choose your move";
  choices.forEach((button) => button.classList.remove("chosen"));
  renderLife();
  showRound();
}
function badge(side, move) {
  const el = find("." + side + " .reveal");
  el.replaceChildren(icon(move), document.createTextNode(move));
}
function play(move) {
  if (busy || !again.hidden || document.querySelector("dialog[open]")) return;
  busy = true;
  const id = ++activePlay;
  const practice = shieldPreview && move === "Shield";
  shieldPreview = false;
  const rival = practice
    ? "Blade"
    : choices[Math.floor(Math.random() * choices.length)].dataset.move;
  const result =
    move === rival ? "draw" : strikes[move] === rival ? "win" : "loss";
  const finished =
    (result === "win" && life.rival === 1) ||
    (result === "loss" && life.you === 1);
  const clip = finished
    ? null
    : practice
      ? highlights[0]
      : nextCut(move, result);
  const entry = warm(clip);
  if (entry) trimCuts(clip);
  showRound();
  statusLine.replaceChildren();
  arena.dataset.action = move;
  arena.className = "arena attacking";
  badge("left", move);
  badge("right", rival);
  choices.forEach((button) => {
    button.classList.toggle("chosen", button.dataset.move === move);
    button.setAttribute("aria-disabled", "true");
  });
  find("#prompt").textContent = move + "!";
  effect(move);
  let scored = false;
  function impact() {
    if (scored) return;
    scored = true;
    if (result === "win") life.rival--;
    if (result === "loss") life.you--;
    renderLife();
    find("#prompt").textContent = move + " vs. " + rival;
    const title = finished
      ? life.you
        ? "Victory!"
        : "Defeat!"
      : { win: "You win!", loss: "You lose!", draw: "Draw!" }[result];
    const details =
      move === rival
        ? "Both chose " + move
        : (result === "win" ? move : rival) +
          " beats " +
          (result === "win" ? rival : move);
    const headline = document.createElement("strong");
    const reason = document.createElement("span");
    headline.textContent = title;
    reason.textContent = details;
    statusLine.replaceChildren(headline, reason);
    arena.classList.add("resolved", result);
    effect(result);
  }
  function returnToBridge() {
    impact();
    arena.className = "arena resolved " + result + (finished ? " final" : "");
    find("#prompt").textContent = finished
      ? life.you
        ? "Duel won"
        : "Duel lost"
      : "Choose your next move";
    readyTimer = setTimeout(
      () => {
        choices.forEach((button) => {
          button.classList.remove("chosen");
          button.removeAttribute("aria-disabled");
        });
        if (finished) {
          find(".moves").hidden = true;
          again.hidden = false;
          again.focus({ preventScroll: true });
        } else round++;
        busy = false;
      },
      reduced.matches ? 0 : 240,
    );
  }
  function reveal() {
    if (reduced.matches) {
      returnToBridge();
      return;
    }
    arena.className = "arena showing";
    find("#prompt").textContent = "Moves locked";
    if (finished) {
      knockout(result, impact, returnToBridge);
    } else if (!playHighlight(clip, impact, returnToBridge)) {
      arena.className = "arena bridge";
      revealTimer = setTimeout(() => {
        impact();
        readyTimer = setTimeout(returnToBridge, 550);
      }, 260);
    }
  }
  // The move animation starts immediately. Never queue a second score for a late clip.
  revealTimer = setTimeout(
    () => {
      if (
        !entry ||
        entry.ready ||
        !anime ||
        reduced.matches ||
        !navigator.onLine
      ) {
        reveal();
        return;
      }
      if (practice) find("#prompt").textContent = "Preparing Shield test…";
      const MAX_EXTRA_WAIT = practice ? 2200 : 400;
      const proceed = () => {
        if (
          activePlay !== id ||
          !busy ||
          !arena.classList.contains("attacking")
        )
          return;
        clearTimeout(revealTimer);
        reveal();
      };
      revealTimer = setTimeout(proceed, MAX_EXTRA_WAIT);
      entry.pending.then(proceed);
    },
    reduced.matches ? 0 : 340,
  );
}
choices.forEach((button) => (button.onclick = () => play(button.dataset.move)));
document.addEventListener("keydown", (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (["1", "2", "3"].includes(event.key))
    play(choices[Number(event.key) - 1].dataset.move);
});
again.onclick = () => {
  reset();
  choices[0].focus({ preventScroll: true });
};
function previewShield() {
  reset();
  shieldPreview = true;
  updateMode(true);
  find("#prompt").textContent = "Try Shield vs. Blade";
  choices[0].focus({ preventScroll: true });
}
find("#tryShield").onclick = () => {
  guide.close();
  previewShield();
};
function updateMode(value) {
  anime = value && !!window.ImageDecoder && !reduced.matches;
  mode.setAttribute("aria-pressed", String(anime));
  mode.title = anime
    ? "Anime on · Switch to pixel battles"
    : "Pixel battles · Turn anime on";
  if (anime) warm(highlights[0]);
  else
    for (const [clip, entry] of cuts) {
      if (clip !== current) {
        dispose(entry);
        cuts.delete(clip);
      }
    }
}
mode.onclick = () => {
  updateMode(!anime);
  if (!busy && again.hidden) {
    find("#prompt").textContent = reduced.matches
      ? "Reduced motion is on"
      : !window.ImageDecoder
        ? "Pixel mode · Try Chrome for clips"
        : anime
          ? "Anime on · Choose a move"
          : "Pixel mode · Choose a move";
  }
};
find("#help").onclick = () => guide.showModal();
find("#restart").onclick = () => {
  if (!again.hidden) reset();
  else if (round > 1 || busy) confirmReset.showModal();
  else {
    reset();
    arena.animate([{ opacity: 0.65 }, { opacity: 1 }], {
      duration: reduced.matches ? 0 : 280,
    });
  }
};
confirmReset.onclose = () => {
  if (confirmReset.returnValue === "restart") reset();
  confirmReset.returnValue = "";
};
audioButton.onclick = () => {
  sound = !sound;
  audioButton.setAttribute("aria-pressed", String(sound));
  audioButton.title = sound ? "Turn sound off" : "Turn sound on";
  audioButton.firstElementChild.replaceChildren(
    icon(sound ? "sound" : "muted"),
  );
  effect("on");
};
for (let i = 0; i < 30; i++) {
  const spark = document.createElement("i");
  spark.style.cssText =
    "left:" +
    ((i * 37) % 100) +
    "%;top:" +
    (44 + ((i * 17) % 42)) +
    "%;animation-duration:" +
    (3 + (i % 5)) +
    "s;animation-delay:-" +
    i * 0.71 +
    "s";
  find("#sparks").append(spark);
}

reduced.addEventListener("change", () => {
  if (reduced.matches) updateMode(false);
});
if (shieldPreview) previewShield();
else {
  reset();
  updateMode(!!window.ImageDecoder && !reduced.matches && navigator.onLine);
}
