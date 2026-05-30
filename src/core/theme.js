export const LIGHT = Object.freeze({
  bg:            "#fdf0ec",
  card:          "#fff8f5",
  cardBorder:    "#f2d5cc",
  accent:        "#f4a0b0",
  accentSoft:    "#fde8ee",
  accentDark:    "#d4607a",
  lavender:      "#c9a8e0",
  lavenderSoft:  "#f0e8f8",
  lavenderDark:  "#8a5cb0",
  text:          "#3d2020",
  textMid:       "#8a5060",
  textLight:     "#c09090",
  success:       "#7ab888",
  danger:        "#e07070",
  shadow:        "rgba(200,100,120,0.13)",
  inputBg:       "#fff4f7",
  headerBg:      "rgba(253,240,236,0.92)",
  night:         false,
});

export const DARK = Object.freeze({
  bg:            "#2e1e22",
  card:          "#3d2730",
  cardBorder:    "#5a3840",
  accent:        "#f4a0b0",
  accentSoft:    "#4a2835",
  accentDark:    "#f8c0cc",
  lavender:      "#c9a8e0",
  lavenderSoft:  "#3a2845",
  lavenderDark:  "#d8b8f0",
  text:          "#fce8ec",
  textMid:       "#e0b0bc",
  textLight:     "#b08090",
  success:       "#90c8a0",
  danger:        "#f09090",
  shadow:        "rgba(0,0,0,0.28)",
  inputBg:       "#352028",
  headerBg:      "rgba(46,30,34,0.92)",
  night:         true,
});

export function getTheme(nightMode) {
  return nightMode ? DARK : LIGHT;
}
