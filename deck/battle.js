// Standalone combat rules. Each command resolves once, regardless of media playback.
const Duel = (() => {
  const cards = [
    ["Firebolt", "Magic", "Deal 3 damage.", { hit: 3 }],
    [
      "Mirror Guard",
      "Shield",
      "Reflect the first matching hit.",
      { counter: true },
    ],
    [
      "Pocket Sand",
      "Magic",
      "Make the next heavy strike miss.",
      { sand: true },
    ],
    [
      "Quick Slash",
      "Blade",
      "Deal 2 damage. Hit for 4 if the knight has no armor.",
      { hit: 2, open: 2 },
    ],
    [
      "Gale Cut",
      "Blade",
      "Deal 2 damage and gain 2 armor.",
      { hit: 2, guard: 2 },
    ],
    ["Iron Fist", "Blade", "Heavy · Deal 4 damage.", { hit: 4, heavy: true }],
    [
      "Moonshot",
      "Magic",
      "Deal 3 damage through armor.",
      { hit: 3, pierce: true },
    ],
    ["Mend", "Shield", "Recover 4 health.", { heal: 4 }],
    [
      "Bonk",
      "Blade",
      "Deal 2 damage and weaken the next strike by 2.",
      { hit: 2, weaken: 2 },
    ],
    [
      "Crosscut",
      "Blade",
      "Deal 3 damage. Gain 2 armor if it hurts the knight.",
      { hit: 3, leech: 2 },
    ],
    [
      "Frostbite",
      "Magic",
      "Deal 2 damage and weaken the next strike by 3.",
      { hit: 2, weaken: 3 },
    ],
    ["Sun Wall", "Shield", "Gain 6 armor for the knight’s turn.", { guard: 6 }],
    [
      "Gravity Well",
      "Magic",
      "Deal 2 damage. Your next attack this turn gets +3.",
      { hit: 2, boost: 3 },
    ],
    [
      "Just Kidding",
      "Shield",
      "Gain 2 armor and recover 2 health.",
      { heal: 2, guard: 2 },
    ],
    [
      "Lunge",
      "Blade",
      "Deal 3 damage, or 5 on your last action.",
      { hit: 3, final: 2 },
    ],
    [
      "Hammerfall",
      "Blade",
      "Heavy · Break all armor, then deal 3 damage.",
      { hit: 3, smash: true, heavy: true },
    ],
    [
      "Afterstep",
      "Shield",
      "Dodge the next strike, even a heavy one.",
      { dodge: true },
    ],
    [
      "Storm Spear",
      "Magic",
      "Heavy · Deal 5 damage. Lose 1 health on cast.",
      { hit: 5, heavy: true, recoil: 1 },
    ],
    [
      "Star Dragon",
      "Magic",
      "Heavy · Deal 4 damage and gain 2 armor.",
      { hit: 4, heavy: true, guard: 2, exclusive: true },
    ],
    [
      "Astral Tide",
      "Magic",
      "Gain 4 armor and 1 extra special charge.",
      { guard: 4, extra: 1, exclusive: true },
    ],
  ].map(([name, type, description, fx], id) => ({
    id,
    name,
    type,
    description,
    ...fx,
  }));
  const knightMoves = {
    jab: { name: "Jab", type: "Blade", hit: 1, art: 4 },
    slash: { name: "Cleave", type: "Blade", hit: 3, art: 14 },
    heavy: { name: "Heavy Slash", type: "Blade", hit: 5, heavy: true, art: 9 },
    brace: { name: "Brace", type: "Shield", guard: 3, art: 11 },
    ward: { name: "Iron Wall", type: "Shield", guard: 5, art: 1 },
    spark: { name: "Ember", type: "Magic", hit: 2, art: 0 },
    riposte: { name: "Parry", type: "Shield", counter: "next", art: 1 },
    judge: {
      name: "Judgment",
      type: "Blade",
      hit: 5,
      heavy: true,
      art: 15,
      special: true,
    },
  };
  // The same tell always describes the threat. The rest of the sequence stays hidden.
  const patterns = [
    {
      tell: "Sword raised",
      hint: "Heavy strike",
      steps: ["jab", "heavy", "brace", "jab"],
    },
    {
      tell: "Shield high",
      hint: "Counter ready",
      steps: ["brace", "slash", "jab", "riposte"],
    },
    {
      tell: "Flaming hand",
      hint: "Magic barrage",
      steps: ["spark", "jab", "spark", "brace"],
    },
    {
      tell: "Blade lowered",
      hint: "Quick blades",
      steps: ["slash", "jab", "brace", "slash"],
    },
    {
      tell: "Both hands high",
      hint: "Two heavy strikes",
      steps: ["heavy", "brace", "heavy", "jab"],
    },
    {
      tell: "Feet planted",
      hint: "Thick armor",
      steps: ["ward", "jab", "spark", "brace"],
    },
  ];
  function rng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function shuffle(arr, random) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function create(seed = 0, avoid = -1) {
    const fixed = seed === 0,
      random = rng(seed);
    const order = fixed
      ? [0, 1, 2, 3, 11, 12, 4, 6, 5, 18, 7, 19, 8, 13, 10, 15, 17, 9, 16, 14]
      : shuffle(
          cards.map((c) => c.id),
          random,
        );
    const pattern = fixed ? 0 : Math.floor(random() * patterns.length);
    const first = pattern === avoid ? (pattern + 1) % patterns.length : pattern;
    const fighter = () => ({
      hp: 30,
      armor: 0,
      charge: 0,
      hit: false,
      counter: null,
      blocked: 0,
      lastBlock: 0,
      riposte: 0,
      weak: 0,
    });
    const s = {
      seed,
      first,
      round: 1,
      actions: 4,
      turn: "you",
      you: fighter(),
      foe: fighter(),
      deck: order,
      discard: [],
      hand: [],
      saved: null,
      last: null,
      boost: 0,
      scouted: false,
      random,
      plan: first,
      steps: [],
      log: [],
      winner: null,
      played: 0,
      reflected: 0,
    };
    deal(s);
    return s;
  }
  function deal(s) {
    while (s.hand.length < 4) {
      if (!s.deck.length) s.deck = shuffle(s.discard.splice(0), s.random);
      s.hand.push(s.deck.shift());
    }
    s.you.charge = Math.min(6, s.you.charge + 1);
    s.you.hit = false;
    s.actions = 4;
    s.turn = "you";
    s.boost = 0;
    s.scouted = false;
    s.last = null;
  }
  const beats = { Blade: "Magic", Magic: "Shield", Shield: "Blade" };
  function intent(s) {
    let p = patterns[s.plan];
    const judgment =
      s.foe.charge >= 5 ||
      (s.foe.charge === 4 && p.steps.some((t) => knightMoves[t].hit));
    return {
      type: judgment
        ? "Blade"
        : knightMoves[p.steps.find((t) => knightMoves[t].hit)].type,
      tell: judgment ? "Sword ablaze" : p.tell,
      hint: judgment ? "Judgment possible" : p.hint,
    };
  }
  function canUse(s, id) {
    if (s.winner || s.turn !== "you" || s.actions <= 0) return false;
    if (id === "attack" || id === "scout") return true;
    if (id === "encore") return s.you.charge === 6 && !!s.last;
    return s.hand.includes(id);
  }
  function playerMove(s, id) {
    if (id === "attack")
      return { name: "Attack", type: "Blade", hit: 1, art: 5 };
    if (id === "scout") return { name: "Scout", type: "Scout", art: 18 };
    if (id === "encore")
      return s.last
        ? { ...s.last, name: "Encore", original: s.last.name, special: true }
        : null;
    let card = cards[id];
    return { ...card, art: card.id, echo: s.saved === card.id };
  }
  function prepare(s, fighter, m) {
    const f = s[fighter],
      target = fighter === "you" ? s.foe : s.you;
    const against =
      fighter === "you"
        ? target.armor > 0 || target.counter
          ? "Shield"
          : intent(s).type
        : target.armor > 0 || target.counter
          ? "Shield"
          : s.last?.type;
    const advantage = beats[m.type] === against;
    const echo = m.echo ? 2 : 0;
    let power =
      (m.hit || 0) +
      (m.hit ? echo + s.boost : 0) +
      (m.open && !target.armor ? m.open : 0) +
      (m.final && s.actions === 1 ? m.final : 0) +
      (m.heavy && s.round >= 8 ? 2 : 0) +
      (m.judgment || 0);
    if (m.hit && advantage) power++;
    if (m.basic) power += f.riposte;
    let guard =
      (m.guard || 0) +
      (m.guard || m.counter || m.dodge ? echo : 0) +
      (advantage && m.type === "Shield" ? 1 : 0);
    return {
      power,
      guard,
      advantage,
      heal: (m.heal || 0) + (m.heal && !m.guard ? echo : 0),
      target,
      f,
    };
  }
  function action(s, id, trigger = "next") {
    if (!canUse(s, id)) throw new Error("Illegal action");
    let m = playerMove(s, id);
    if (m.counter && !["next", "heavy"].includes(trigger))
      throw new Error("Unknown guard");
    if (m.counter) m.counter = trigger;
    let evt = resolve(s, "you", m);
    if (typeof id === "number") {
      s.hand.splice(s.hand.indexOf(id), 1);
      s.discard.push(id);
      if (m.hit) s.last = m;
      if (s.saved === id) s.saved = null;
    }
    if (id === "scout") s.scouted = true;
    return evt;
  }
  function resolve(s, side, m) {
    const enemy = side === "you" ? "foe" : "you";
    const { power, guard, heal, advantage, target, f } = prepare(s, side, m);
    const e = {
      side,
      enemy,
      name: m.name,
      art: m.art,
      category: m.type,
      heavy: !!m.heavy,
      special: !!m.special,
      details: [],
      damage: 0,
      returned: 0,
      armor: 0,
      guard: 0,
      heal: 0,
    };
    s.actions--;
    s.played++;
    if (m.special) f.charge = 0;
    if (m.hit) {
      if (side === "you") s.boost = 0;
      if (m.basic) f.riposte = 0;
      const amount = Math.max(0, power - f.weak);
      f.weak = 0;
      if (
        target.counter === "next" ||
        (target.counter === "heavy" && m.heavy)
      ) {
        target.counter = null;
        if (enemy === "foe") target.riposte = 2;
        else s.reflected++;
        e.counter = true;
        e.art = 1;
        e.name = enemy === "you" ? "Mirror Guard" : "Parry";
        e.source = m.name;
        e.category = "Shield";
        const blocked = Math.min(f.armor, amount);
        f.armor -= blocked;
        f.blocked += blocked;
        e.returned = Math.min(f.hp, amount - blocked);
        f.hp -= e.returned;
        e.details.push("Reflected " + m.name + " · " + e.returned + " damage");
        if (enemy === "you" && m.type === "Blade") {
          target.armor++;
          e.guard = 1;
          e.details.push("+1 guard");
        }
      } else if (target.dodge || (target.sand && m.heavy)) {
        e.evaded = true;
        e.name = target.dodge ? "Afterstep" : "Pocket Sand";
        e.art = target.dodge ? 16 : 2;
        if (target.dodge) target.dodge = false;
        else target.sand = false;
        e.details.push(m.name + " missed");
      } else {
        if (m.smash && target.armor) {
          e.details.push("Guard shattered");
          target.armor = 0;
        }
        e.armor = m.pierce ? 0 : Math.min(target.armor, amount);
        target.armor -= e.armor;
        target.blocked += e.armor;
        e.damage = Math.min(target.hp, amount - e.armor);
        target.hp -= e.damage;
        if (e.armor) e.details.push(e.armor + " blocked");
        if (e.damage) e.details.push(e.damage + " damage");
        if (!e.armor && !e.damage) e.details.push("No damage");
        if (e.damage && !f.hit) {
          f.hit = true;
          f.charge = Math.min(6, f.charge + 1);
        }
        if (m.weaken) target.weak = m.weaken;
        if (advantage) e.details.push("Advantage");
        if (m.echo) e.details.push("Echo");
        if (m.original) e.details.push(m.original);
      }
      if (m.recoil && target.hp > 0) {
        f.hp = Math.max(0, f.hp - m.recoil);
        e.details.push("1 recoil");
      }
    }
    const gained = guard + (e.damage && m.leech ? m.leech : 0);
    if (gained) {
      f.armor += gained;
      e.guard += gained;
      e.details.push("+" + gained + " guard");
    }
    if (heal) {
      e.heal = Math.min(30 - f.hp, heal);
      f.hp += e.heal;
      e.details.push("+" + e.heal + " health");
    }
    if (m.counter && !m.hit) {
      f.counter = m.counter;
      e.details.push(m.counter === "next" ? "Next hit" : "Heavy hit only");
    }
    if (m.dodge) {
      f.dodge = true;
      e.details.push("Dodge armed");
    }
    if (m.sand) {
      target.sand = true;
      e.details.push("Heavy strike blinded");
    }
    if (m.extra) {
      f.charge = Math.min(6, f.charge + 1);
      e.details.push("+1 charge");
    }
    if (m.boost) s.boost = m.boost;
    if (m.type === "Scout") e.details.push(intent(s).hint);
    if (!s.foe.hp || !s.you.hp) {
      s.winner = s.you.hp ? "you" : "foe";
      s.turn = "end";
      e.finish = true;
    }
    s.log.push({ ...e, round: s.round, number: s.played });
    return e;
  }
  function endTurn(s) {
    if (s.turn !== "you" || s.actions !== 0)
      throw Error("Spend your actions first");
    s.turn = "keep";
  }
  function keep(s, id) {
    if (s.turn !== "keep" || (id !== null && !s.hand.includes(id)))
      throw Error("Invalid keep");
    s.saved = id;
    s.discard.push(...s.hand.filter((c) => c !== id));
    s.hand = id === null ? [] : [id];
    s.turn = "foe";
    s.actions = 4;
    s.foe.lastBlock = s.foe.blocked;
    s.foe.blocked = 0;
    s.foe.armor = 0;
    s.foe.counter = null;
    s.foe.hit = false;
    s.foe.charge = Math.min(6, s.foe.charge + 1);
    s.steps = patterns[s.plan].steps.slice();
  }
  function enemyMove(s) {
    if (s.turn !== "foe" || s.actions < 1) throw Error("Invalid rival action");
    const key = s.steps.shift();
    let m = { ...knightMoves[key] };
    if (
      s.foe.charge === 6 &&
      m.hit &&
      (s.actions <= 2 || !s.steps.some((k) => knightMoves[k].hit))
    ) {
      m = { ...knightMoves.judge, judgment: Math.min(4, s.foe.lastBlock) };
    } else if (key === "jab") {
      m.basic = true;
      if (s.foe.riposte) m.name = "Riposte";
    }
    return resolve(s, "foe", m);
  }
  function nextTurn(s) {
    if (s.turn !== "foe" || s.actions || s.winner)
      throw Error("Rival is still moving");
    s.round++;
    s.you.lastBlock = s.you.blocked;
    s.you.blocked = 0;
    s.you.armor = 0;
    s.you.counter = null;
    s.you.dodge = false;
    s.foe.sand = false;
    let next =
      (s.plan + 1 + Math.floor(s.random() * (patterns.length - 1))) %
      patterns.length;
    if (!s.seed && s.round <= 3) next = s.round === 2 ? 5 : 3;
    s.plan = next;
    deal(s);
  }
  return {
    create,
    cards,
    canUse,
    playerMove,
    prepare,
    action,
    endTurn,
    keep,
    enemyMove,
    nextTurn,
    intent,
    patterns,
    knightMoves,
  };
})();
if (typeof module !== "undefined") module.exports = Duel;
