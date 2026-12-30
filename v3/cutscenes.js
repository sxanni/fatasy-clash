// Decode only the chosen excerpt. Keep a small number of cuts warm for the next turn.
const cinema = document.querySelector("#cinema");
const screenArt = cinema.querySelector("canvas");
const finisher = document.querySelector("#finisher");
const credit = document.querySelector("#credit");
const mode = document.querySelector("#mode");
const cuts = new Map();
const rotations = new Map();
let playback = 0;
let animation;
let current;
let anime = true;
let shieldPreview = location.hash === "#shield";
const bucket = (move, result) =>
  highlights.filter(
    (c) => c.move === move && c.result.toLowerCase() === result,
  );

// Keep independent queues for all nine matchups, even across duels in this tab.
function rotation(move, result) {
  const key = move + result;
  if (rotations.has(key)) return rotations.get(key);
  const pool = bucket(move, result);
  const storeKey = "fc:shuffle:v1:" + key;
  let last,
    queue = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(storeKey));
    last = pool.find((c) => c.page === saved?.last);
    queue = (saved?.queue || []).map((id) => pool.find((c) => c.page === id));
    if (queue.some((c) => !c) || new Set(queue).size !== queue.length)
      queue = [];
  } catch {
    /* File previews may limit storage to this page. */
  }
  const state = { queue, last, storeKey };
  rotations.set(key, state);
  return state;
}

function nextCut(move, result) {
  const state = rotation(move, result);
  if (!state.queue.length) {
    const list = bucket(move, result);
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    if (list[0] === state.last) [list[0], list[1]] = [list[1], list[0]];
    state.queue = list;
  }
  return state.queue[0];
}

function markShown(clip) {
  const state = rotation(clip.move, clip.result.toLowerCase());
  state.queue = state.queue.filter((c) => c !== clip);
  state.last = clip;
  try {
    sessionStorage.setItem(
      state.storeKey,
      JSON.stringify({
        last: clip.page,
        queue: state.queue.map((c) => c.page),
      }),
    );
  } catch {
    /* The in-memory queue still works. */
  }
  return state.queue.length;
}

function availableCut(clip) {
  if (!clip || cuts.get(clip)?.ready) return clip;
  const state = rotation(clip.move, clip.result.toLowerCase());
  return state.queue.find((c) => c !== state.last && cuts.get(c)?.ready);
}

function dispose(entry) {
  entry.controller.abort();
  entry.frames.forEach((f) => f.image.close());
  entry.frames.length = 0;
}
function warm(clip) {
  if (
    !anime ||
    !clip ||
    !window.ImageDecoder ||
    !navigator.onLine ||
    reduced.matches
  )
    return;
  if (cuts.has(clip)) return cuts.get(clip);
  const entry = { controller: new AbortController(), frames: [], ready: false };
  cuts.set(clip, entry);
  const { signal } = entry.controller;
  const timeout = setTimeout(() => entry.controller.abort(), 9500);
  entry.pending = (async () => {
    let decoder;
    try {
      const response = await fetch(clip.media, {
        signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      if (!response.ok) throw new Error("Source unavailable");
      const data = await response.arrayBuffer();
      signal.throwIfAborted();
      decoder = new ImageDecoder({ data, type: "image/gif" });
      await decoder.tracks.ready;
      let time = 0;
      for (
        let i = 0;
        i < decoder.tracks.selectedTrack.frameCount && time < clip.end;
        i++
      ) {
        signal.throwIfAborted();
        const { image } = await decoder.decode({ frameIndex: i });
        const duration = (image.duration || 70000) / 1000;
        if (!signal.aborted && time + duration > clip.start) {
          entry.frames.push({ image, at: time - clip.start });
        } else image.close();
        time += duration;
      }
      if (!entry.frames.length || time < clip.cue || signal.aborted)
        throw new Error("Short clip");
      entry.ready = true;
    } catch {
      if (cuts.get(clip) === entry) cuts.delete(clip);
      dispose(entry);
    } finally {
      clearTimeout(timeout);
      decoder?.close();
    }
  })();
  return entry;
}

function trimCuts(keep = null, backup = null) {
  for (const [key, entry] of cuts) {
    if (cuts.size <= 4) break;
    if (
      key === current ||
      key === keep ||
      key === backup ||
      (shieldPreview && key === highlights[0])
    )
      continue;
    dispose(entry);
    cuts.delete(key);
  }
}
function closeCard() {
  cancelAnimationFrame(animation);
  playback++;
  current = null;
  cinema.hidden = true;
  cinema.querySelector("button").hidden = true;
  screenArt.hidden = true;
  finisher.hidden = true;
  credit.removeAttribute("href");
  credit.textContent = "";
  trimCuts();
}
function runCard(duration, impactAt, draw, impact, end, loop = false) {
  const key = ++playback;
  let start,
    hit = false,
    unlocked = false;
  cinema.hidden = false;
  function tick(now) {
    if (key !== playback) return;
    start ??= now;
    const elapsed = now - start;
    draw(loop ? elapsed % duration : elapsed);
    if (elapsed >= impactAt && !hit) {
      hit = true;
      impact();
    }
    // Replay the art without replaying the game state.
    if (loop && !unlocked && elapsed >= Math.min(duration, impactAt + 480)) {
      unlocked = true;
      end(true);
    }
    if (loop || elapsed < duration) animation = requestAnimationFrame(tick);
    else {
      closeCard();
      end();
    }
  }
  animation = requestAnimationFrame(tick);
}
function playHighlight(clip, impact, end, onShown) {
  const entry = cuts.get(clip);
  if (!anime || !entry?.ready || !navigator.onLine || reduced.matches)
    return false;
  current = clip;

  const frames = entry.frames;
  const context = screenArt.getContext("2d");
  screenArt.width = frames[0].image.displayWidth;
  screenArt.height = frames[0].image.displayHeight;
  credit.href = clip.page;
  credit.textContent = clip.title + " · " + clip.provider + " ↗";
  screenArt.hidden = false;
  let frame = -1;
  runCard(
    clip.end - clip.start,
    clip.cue - clip.start,
    (t) => {
      let next = frame;
      if (next < 0 || frames[next].at > t) next = 0;
      while (next + 1 < frames.length && frames[next + 1].at <= t) next++;
      if (frame === next) return;
      frame = next;
      context.drawImage(frames[frame].image, 0, 0);
      if (onShown) {
        onShown();
        onShown = null;
      }
    },
    impact,
    end,
    true,
  );
  return true;
}
function knockout(result, impact, end) {
  finisher.hidden = false;
  finisher.style.setProperty("--row", result === "win" ? "0%" : "100%");
  credit.textContent = "Fantasy Clash · Final strike";
  runCard(
    1880,
    510,
    (t) => {
      finisher.style.setProperty(
        "--col",
        t < 510 ? "0%" : t < 1030 ? "50%" : "100%",
      );
    },
    impact,
    end,
  );
}
