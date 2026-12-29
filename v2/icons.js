// Pixel tiles share the same grid in the move buttons and the rules dialog.
const tiles = {
  Shield: [
    "         ww         ",
    "       wwaaww       ",
    "    wwwaahhhaaww    ",
    " wwaaahhwwmmahaaaww ",
    " wwhhmmmmwwnnmmmmma ",
    " wahmmmbbwwbbbnmnma ",
    " wahmbbbbwwbbbnnnma ",
    " wahbbbbawwaabnnnma ",
    " wahbbbaawwhaannnma ",
    " wahbbaawwwwhhannma ",
    "  whbbbaawwhaannma  ",
    "  wahbbbaawhannnma  ",
    "   wahbbbwwnnnnma   ",
    "   wahmbbwwnnnbma   ",
    "    wahmmwwnnbma    ",
    "     wahmwwnbma     ",
    "      wahmwbma      ",
    "       wahmma       ",
    "        waha        ",
    "         wa         ",
  ],
  Magic: [
    "            w       ",
    "           wa    a  ",
    "       a  wah   wh  ",
    "      w  wah   wh   ",
    "     wh wahh  wh    ",
    "  w whhwwahhhwhh  a ",
    "  h ahhhaaaaahh  wh ",
    "   hhaawwwwwaah wh  ",
    "  hmawwaaahhwahhh   ",
    "  hawmhhwwahhmahh   ",
    " hmwhhhwwwwhhhmahm  ",
    " hmahhwwwwwwhhmah   ",
    " mhahhhwwwwhhhamhm  ",
    "  hmahhhwwhhhhamn   ",
    "  mhamhhahhhhmahm   ",
    "   mhahmmmmmaahm    ",
    "    mhaaaaaaahm     ",
    "     mmhhhhhmm      ",
    "       mmmmm        ",
    "                    ",
  ],
  Blade: [
    "                 www",
    "                wwaw",
    "               wwahm",
    "              wwahhm",
    "             wwahhm ",
    "            wwahhm  ",
    "           wwahhm   ",
    "          wwahhm    ",
    "         wwahhm     ",
    "   gg   wwahhm      ",
    "   ygg wwahhm       ",
    "     yggahhm        ",
    "      ygggm         ",
    "     wmyygg         ",
    "    wmhm yg         ",
    "   wmhmm ygg        ",
    "  gmhmm   yg        ",
    " wggmm              ",
    " ggy                ",
    " yy                 ",
  ],
  heart: [
    "  oooo  oooo  ",
    " oallloollllo ",
    "oawwlllllllalo",
    "oawlllllllaalo",
    "oalllllllaaaao",
    " oalllllaaaao ",
    "  oalllaaaao  ",
    "   oalaaaao   ",
    "    oaaaao    ",
    "     oaao     ",
    "      oo      ",
  ],
};
const palette = {
  Shield: {
    w: "#ebfcff",
    a: "#8deaff",
    h: "#43baff",
    m: "#1466cf",
    b: "#08409b",
    n: "#142566",
  },
  Magic: {
    w: "#fff7ff",
    a: "#ffbaff",
    h: "#c261ff",
    m: "#7823df",
    n: "#49128e",
  },
  Blade: {
    w: "#fffbee",
    a: "#ffd5c2",
    h: "#ff614c",
    m: "#ac2239",
    g: "#ffc760",
    y: "#c46321",
  },
  heart: { o: "#270c21", w: "#ffedef", l: "#ff425b", a: "#bd1f43" },
  empty: { o: "#080719", w: "#4f4767", l: "#38334c", a: "#2c263f" },
};
const symbols = {
  reset:
    "M4 3h2v4h2V5h3V4h6v2h3v3h2v7h-2v3h-3v2H9v-2H6v-3h3v2h7v-2h3v-6h-2V8h-6v2H8v1h3v2H3V3Z",
  book: "M2 4h8v1h4V4h8v15h-8v2h-4v-2H2Zm3 3v9h5v1h1V8h-1V7Zm9 0v1h-1v9h1v-1h5V7Z",
  speaker: "M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2Z",
  muted: "M15 8h2v2h2V8h2v3h-2v2h2v3h-2v-2h-2v2h-2v-3h2v-2h-2Z",
  sound: "M15 8h2v2h1v4h-1v2h-2zM18 4h2v2h2v3h1v6h-1v3h-2v2h-2v-3h2V7h-2Z",
};
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("shape-rendering", "crispEdges");
  if (name === "crest") {
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.innerHTML =
      '<g id="sword"><path fill="#b3b3d6" d="M2 1h5v2h2v2h2v2h2v2h2v2h2v3h-3v3h-3v-2H9v-2H7v-2H5V9H3V7H2Z"/><path fill="#fff9ec" d="M2 1h4v2h2v2h2v2h2v2h2v2h2v2h-3v-2h-2V9H9V7H7V5H5V3H2Z"/><path fill="#ca7842" d="M14 16h3v2h2v2h3v3h-4v-2h-2v-2h-2z"/><path fill="#ffce65" d="M10 17h2v-2h2v-2h2v-2h2V9h3v3h-2v2h-2v2h-2v2h-2v2h-3ZM19 20h4v3h-4Z"/></g><use href="#sword" transform="translate(24 0) scale(-1 1)"/>';
  } else if (symbols[name]) {
    svg.setAttribute("viewBox", "0 0 24 24");
    const speaker = ["sound", "muted"].includes(name) ? symbols.speaker : "";
    svg.innerHTML =
      '<path fill="currentColor" fill-rule="evenodd" d="' +
      speaker +
      symbols[name] +
      '"/>';
  } else {
    const rows = tiles[name === "empty" ? "heart" : name];
    svg.setAttribute("viewBox", "0 0 " + rows[0].length + " " + rows.length);
    const paths = {};
    rows.forEach((row, y) =>
      [...row].forEach((key, x) => {
        if (key !== " ")
          paths[key] = (paths[key] || "") + "M" + x + " " + y + "h1v1h-1Z";
      }),
    );
    svg.innerHTML = Object.entries(paths)
      .map(
        ([key, d]) => '<path fill="' + palette[name][key] + '" d="' + d + '"/>',
      )
      .join("");
  }
  return svg;
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => el.replaceChildren(icon(el.dataset.icon)));
