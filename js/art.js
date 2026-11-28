// Cupid OS art: original SVG icons, app tiles and the flapping pigeon.
// Everything here is drawn in code for this game, so there are no licences or credits to worry about.

/* ---------- line icons (24x24, drawn with the current text colour) ---------- */
const ICON_PATHS = {
  heartArrow: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M3 21 21 3"/><path d="M17 3h4v4"/><path d="M3 21l1-3 2 2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  pie: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  trash: '<path d="M4 7h16"/><path d="M10 7V4h4v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.5-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.1 0-2-.5-2.5-1.5"/><path d="M12 6.5V8M12 16v1.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  max: '<rect x="5" y="5" width="14" height="14" rx="3"/>',
  restore: '<rect x="4" y="8" width="12" height="12" rx="2.5"/><path d="M8 8V6.5A2.5 2.5 0 0 1 10.5 4H17.5A2.5 2.5 0 0 1 20 6.5V13.5A2.5 2.5 0 0 1 17.5 16H16"/>',
  soundOn: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  soundOff: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="m16 10 4 4M20 10l-4 4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
};
function icon(name, size) {
  const s = size || 20;
  return `<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
}

/* ---------- app tiles: rounded squares with a soft gradient and a white icon ---------- */
const APP_ART = {
  cupiddesk: { icon: "heartArrow", from: "#ff8fb1", to: "#e0567e" },
  mailbox:   { icon: "mail",       from: "#a99cff", to: "#6d6af0" },
  chart:     { icon: "pie",        from: "#ffc27a", to: "#f08a4b" },
  browser:   { icon: "globe",      from: "#7cc8ff", to: "#3d8bf0" },
  shop:      { icon: "bag",        from: "#7fe0c0", to: "#2fae8f" },
  trash:     { icon: "trash",      from: "#c9c6d4", to: "#8f8aa3" },
  about:     { icon: "info",       from: "#9fb0c8", to: "#5d6f8c" },
  overtime:  { icon: "coin",       from: "#ffd76e", to: "#e9a531" },
  coupon:    { icon: "coin",       from: "#ffe27a", to: "#f0b400" }
};
function appTile(id, size) {
  if (isRetro()) return pixelTile(id, size);
  const a = APP_ART[id] || APP_ART.about, s = size || 48;
  return `<span class="tile" style="width:${s}px;height:${s}px;border-radius:${Math.round(s * 0.28)}px;background:linear-gradient(150deg,${a.from},${a.to})">${icon(a.icon, Math.round(s * 0.52))}</span>`;
}

/* ---------- the pigeon (flaps its wings while flying) ---------- */
function pigeonSvg() {
  if (isRetro()) return pixelPigeon();
  return `<svg class="pigeon-svg" width="108" height="90" viewBox="0 0 84 70" aria-hidden="true">
    <g class="p-wing p-wing2">
      <path d="M26 33C28 20 38 9 52 6c-2 6-4 10-9 14 4 0 7-1 10-3-3 7-9 12-17 15z" fill="#9f9ab8"/>
    </g>
    <g class="p-body">
      <path d="M8 34c4-2 10-2 14 0l-4 6c-4 0-7-2-10-6z" fill="#8d89a6"/>
      <ellipse cx="34" cy="36" rx="20" ry="13" fill="#b9b5cc"/>
      <path d="M22 40c8 6 20 6 28 0-6 7-22 8-28 0z" fill="#a39fbb"/>
      <path d="M46 28c3-6 6-9 10-9 5 0 8 4 8 8 0 3-1 5-3 7l-9 3z" fill="#b9b5cc"/>
      <path d="M48 32c4-2 8-2 12 0-3 4-8 6-12 4z" fill="#7ac9a8" opacity=".85"/>
      <path d="M49 34c4-1 7 0 10 1-3 2-7 3-10 1z" fill="#a983d6" opacity=".8"/>
      <circle cx="58" cy="25" r="2.6" fill="#fff"/><circle cx="58.6" cy="25" r="1.4" fill="#2b2238"/>
      <path d="M63 26.5l7 1.5-7 2z" fill="#f2a65a"/>
      <path d="M32 48v5M38 48v5" stroke="#f2a65a" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g class="p-letter">
      <path d="M35 53v4" stroke="#c9b9c9" stroke-width="1.2"/>
      <rect x="27" y="56" width="16" height="11" rx="2" fill="#fff" stroke="#f0a7bf" stroke-width="1.2"/>
      <path d="m27.5 57 7.5 5 7.5-5" fill="none" stroke="#f0a7bf" stroke-width="1.2"/>
      <path d="M35 64.3s-2.6-1.6-2.6-3.2a1.4 1.4 0 0 1 2.6-.7 1.4 1.4 0 0 1 2.6.7c0 1.6-2.6 3.2-2.6 3.2z" fill="#e0567e"/>
    </g>
    <g class="p-wing">
      <path d="M26 33C28 20 38 9 52 6c-2 6-4 10-9 14 4 0 7-1 10-3-3 7-9 12-17 15z" fill="#d6d3e3"/>
      <path d="M34 26c4-6 9-10 15-12M33 30c5-3 10-5 15-6" stroke="#a9a5bf" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    </g>
  </svg>`;
}
function featherSvg() {
  return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 4C11 5 6 10 5 19l1 1c3-1 5-2 7-4-2 0-3 0-4-1 3 0 5-1 7-3-2 0-3 0-4-1 4-1 6-3 7-7z" fill="#cfcbe0" stroke="#9e99b8" stroke-width="1"/><path d="M5 20 15 9" stroke="#9e99b8" stroke-width="1"/></svg>`;
}

/* ---------- RETRO THEME pixel art (Cupid OS 3.0 "Retro Remastered") ----------
   Pixel images are drawn from little text maps: each letter is a colour, "." is empty. */
function isRetro() { return typeof trophies !== "undefined" && trophies.theme === "retro"; }
const PX_COLORS = { X: "#ffffff", K: "#3b0f2a", G: "#b9b1c8", D: "#8a819d", L: "#e2dcea", W: "#ffffff", O: "#f0a040", T: "#4fbf95",
  P: "#ffffff", H: "#e0567e", V: "#7be04b", N: "#2b5a1a", R: "#ff4d6d" };
function pixelSvg(rows, size, cls) {
  const w = rows[0].length, h = rows.length;
  let o = "";
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (PX_COLORS[c]) o += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PX_COLORS[c]}"/>`; }));
  return `<svg class="px ${cls || ""}" width="${size}" height="${Math.round(size * h / w)}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`;
}
const PX_ICONS = {
  cupiddesk: [".XX.XX..", "XXXXXXX.", "XXXXXXX.", "XXXXXXX.", ".XXXXX..", "..XXX...", "...X....", "........"],
  mailbox:   ["........", "XXXXXXXX", "XX....XX", "X.X..X.X", "X..XX..X", "X......X", "XXXXXXXX", "........"],
  chart:     ["..XXXX..", ".XXX..X.", "XXXX...X", "XXXX...X", "XXXXXXXX", "XXXXXXXX", ".XXXXXX.", "..XXXX.."],
  browser:   ["..XXXX..", ".X.XX.X.", "X..XX..X", "XXXXXXXX", "X..XX..X", "X..XX..X", ".X.XX.X.", "..XXXX.."],
  shop:      ["..XXXX..", ".X....X.", ".X....X.", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX", ".XXXXXX."],
  trash:     ["..XXXX..", "XXXXXXXX", ".X.X.X..", ".X.X.X..", ".X.X.X..", ".X.X.X..", ".XXXXX..", "........"],
  about:     ["...XX...", "...XX...", "........", "..XXX...", "...XX...", "...XX...", "...XX...", "..XXXX.."],
  overtime:  ["..XXXX..", ".X....X.", "X..XX..X", "X.X....X", "X..XX..X", "X....X.X", ".X.XX.X.", "..XXXX.."],
  coupon:    ["........", "XXXXXXXX", "X.X..X.X", "XX.XX..X", "X..XX.XX", "X.X..X.X", "XXXXXXXX", "........"]
};
const PX_TILE_BG = { cupiddesk: "#b8336a", mailbox: "#6d6af0", chart: "#e8952e", browser: "#3d8bf0", shop: "#2fae8f",
  trash: "#8f8aa3", about: "#5d6f8c", overtime: "#e9a531", coupon: "#e0b000" };
function pixelTile(id, size) {
  const s = size || 48;
  return `<span class="tile ptile" style="width:${s}px;height:${s}px;background:${PX_TILE_BG[id] || "#5d6f8c"}">${pixelSvg(PX_ICONS[id] || PX_ICONS.about, Math.round(s * 0.62))}</span>`;
}
const PX_PIGEON_UP = ["...LL.....GGG...", "..LLLL...GGWKG..", "..LLLL...GGGGOO.", ".LLLLL...TTGG...", ".LLLLLL.GTTG....", "DDLLLLGGGGGG....",
  "DDDGGGGGGGGG....", "...GGGGGGGG.....", "....GGGGGG......", ".....O..O.......", "....PPPPP.......", "....PHHHP.......", "....PPPPP......."];
const PX_PIGEON_DOWN = ["..........GGG...", ".........GGWKG..", ".........GGGGOO.", ".........TTGG...", "........GTTG....", "DD.....GGGGG....",
  "DDDGGGGGGGGG....", "..LLLLLLGGG.....", "..LLLLLLGG......", "....LLLL.O......", "....PPPPP.......", "....PHHHP.......", "....PPPPP......."];
function pixelPigeon() {
  return `<span class="pxpig">${pixelSvg(PX_PIGEON_UP, 80, "pf1")}${pixelSvg(PX_PIGEON_DOWN, 80, "pf2")}</span>`;
}

/* ---------- the virus (after opening the "coupon" app). It roams around and can't be touched. ---------- */
const PX_VIRUS_A = ["..N....N..", "...N..N...", "..VVVVVV..", ".VVVVVVVV.", "VVWKVVWKVV", "VVVVVVVVVV", "VVRVVVVRVV", ".VVRRRRVV.", "..VVVVVV..", ".N.N..N.N."];
const PX_VIRUS_B = ["...N..N...", "..N....N..", "..VVVVVV..", ".VVVVVVVV.", "VVKWVVKWVV", "VVVVVVVVVV", "VVVRRRRVVV", ".VVVVVVVV.", "..VVVVVV..", "N..N..N..N"];
function virusSvg() { return `<span class="pxvirus">${pixelSvg(PX_VIRUS_A, 44, "pf1")}${pixelSvg(PX_VIRUS_B, 44, "pf2")}</span>`; }
