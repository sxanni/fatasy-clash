// Decode only the chosen excerpt. Keep a small number of cuts warm for the next turn.
const cinema = document.querySelector("#cinema");
const screenArt = cinema.querySelector("canvas");
const finisher = document.querySelector("#finisher");
const credit = document.querySelector("#credit");
const mode = document.querySelector("#mode");
const cuts = new Map();
const previous = new Map();
let playback = 0;
let animation;
let current;
let anime = true;
let shieldPreview = location.hash === "#shield";
const bucket = (move, result) =>
  highlights.filter(
    (c) => c.move === move && c.result.toLowerCase() === result,
  );

function nextCut(move, result) {
  const pool = bucket(move, result);
  if (move === "Shield" && result === "win" && !previous.has(move + result))
    return highlights[0];
  const fresh = pool.filter((c) => c !== previous.get(move + result));
  const list = fresh.length ? fresh : pool;
  return list[Math.floor(Math.random() * list.length)];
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

function trimCuts(keep = null) {
  for (const [key, entry] of cuts) {
    if (cuts.size <= 4) break;
    if (key === current || key === keep || key === highlights[0]) continue;
    dispose(entry);
    cuts.delete(key);
  }
}
function closeCard() {
  cancelAnimationFrame(animation);
  playback++;
  current = null;
  cinema.hidden = true;
  screenArt.hidden = true;
  finisher.hidden = true;
  credit.removeAttribute("href");
  credit.textContent = "";
  trimCuts();
}
function runCard(duration, impactAt, draw, impact, end) {
  const key = ++playback;
  let start,
    hit = false;
  cinema.hidden = false;
  function tick(now) {
    if (key !== playback) return;
    start ??= now;
    const elapsed = now - start;
    draw(elapsed);
    if (elapsed >= impactAt && !hit) {
      hit = true;
      impact();
    }
    if (elapsed < duration) animation = requestAnimationFrame(tick);
    else {
      closeCard();
      end();
    }
  }
  animation = requestAnimationFrame(tick);
}
function playHighlight(clip, impact, end) {
  const entry = cuts.get(clip);
  if (!anime || !entry?.ready || !navigator.onLine || reduced.matches)
    return false;
  current = clip;
  previous.set(clip.move + clip.result.toLowerCase(), clip);
  const frames = entry.frames;
  const context = screenArt.getContext("2d");
  screenArt.width = frames[0].image.displayWidth;
  screenArt.height = frames[0].image.displayHeight;
  credit.href = clip.page;
  credit.textContent = clip.title + " · " + clip.provider + " ↗";
  screenArt.hidden = false;
  let frame = 0;
  runCard(
    clip.end - clip.start,
    clip.cue - clip.start,
    (t) => {
      while (frame + 1 < frames.length && frames[frame + 1].at <= t) frame++;
      context.drawImage(frames[frame].image, 0, 0);
    },
    impact,
    end,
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
