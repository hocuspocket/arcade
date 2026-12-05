// Goal Seek teams, kits and AI profiles. Read by tools/build-goal-seek.js only.
//
// A kit is six colours in this order: shirt highlight, shirt, shirt shade, shorts,
// shorts shade, socks. gk lists the keeper kits of src/palette.js the team's keeper will
// wear, in order of preference; the tool picks the first that stands out in each fixture.
// rating (1 to 15) drives the simulated results of fixtures the player is not in.
// shot names the team super shot in src/shots.js; Hocus uses each player's own.
//
// Profile knobs, all integers:
//   pace      added to every player's speed stat (-2 to 2)
//   passRate  out of 16, the chance a carrier passes when a better placed mate is open
//   shootDist px from the goal line inside which a carrier shoots
//   dirty     out of 16, the chance a tackle is taken from behind or on a man without the ball
//   press     px at which the nearest defender commits to a tackle
//   line      px the formation sits further up (plus) or back (minus)
//   rush      px the keeper stands off his line
//   superUse  out of 16, the chance a carrier in range spends the allowance
module.exports = {
  teams: [
    { key: "hocus", name: "HOCUS FC", short: "HOC", rating: 9, venue: "carpark", shot: null, profile: "hocus",
      home: ["#8CFFD1", "#3FD3A0", "#1E8C68", "#1C2C48", "#101828", "#3FD3A0"],
      away: ["#FFFFFF", "#E4ECEA", "#A8B8B4", "#3FD3A0", "#1E8C68", "#FFFFFF"],
      gk: ["yellow", "pink", "black", "red"] },
    { key: "shell", name: "SHELL CO", short: "SHL", rating: 6, venue: "sandbanks", shot: "shellgame", profile: "shell",
      home: ["#FFD870", "#F2B830", "#B07A10", "#6A4428", "#4A2C18", "#F2B830"],
      away: ["#A87A50", "#7A5434", "#523420", "#F2B830", "#B07A10", "#7A5434"],
      gk: ["cyan", "pink", "black", "red"] },
    { key: "nondoms", name: "NON DOMS", short: "NDM", rating: 7, venue: "hurlingham", shot: "remittance", profile: "nondoms",
      home: ["#B07AE0", "#7A3AB8", "#4E2080", "#F2F2EA", "#C8C8C0", "#7A3AB8"],
      away: ["#FFFFFF", "#ECEAF2", "#B8B4C8", "#7A3AB8", "#4E2080", "#FFFFFF"],
      gk: ["lime", "yellow", "red", "black"] },
    { key: "crypto", name: "CRYPTO", short: "CRY", rating: 6, venue: "canary", shot: "pumpdump", profile: "crypto",
      home: ["#FFC070", "#F7931A", "#B05E00", "#1C1C24", "#0C0C10", "#F7931A"],
      away: ["#4C4C5C", "#2C2C38", "#16161E", "#F7931A", "#B05E00", "#2C2C38"],
      gk: ["pink", "cyan", "lime", "yellow", "red"] },
    { key: "umbrella", name: "UMBRELLA CO", short: "UMB", rating: 7, venue: "richmond", shot: "umbrella", profile: "umbrella",
      home: ["#A8DCFF", "#6AB4F0", "#3A7EC0", "#F2F4F8", "#C4CAD4", "#6AB4F0"],
      away: ["#4A5A8A", "#2C3A68", "#1A2448", "#6AB4F0", "#3A7EC0", "#2C3A68"],
      gk: ["red", "yellow", "black", "pink", "lime"] },
    { key: "cash", name: "CASH IN HAND", short: "CSH", rating: 5, venue: "hackney", shot: "offbooks", profile: "cash",
      home: ["#B8BCC0", "#8C9094", "#5C6064", "#24282C", "#121416", "#8C9094"],
      away: ["#6AA05A", "#3E7A34", "#24521E", "#24282C", "#121416", "#3E7A34"],
      gk: ["yellow", "pink", "cyan", "black"] },
    { key: "film", name: "FILM SCHEME", short: "FLM", rating: 8, venue: "somerset", shot: "boxoffice", profile: "film",
      home: ["#F07078", "#D02830", "#8C1018", "#F2C440", "#B88A20", "#D02830"],
      away: ["#FFE88A", "#F2C440", "#B88A20", "#D02830", "#8C1018", "#F2C440"],
      gk: ["cyan", "lime", "black", "yellow", "pink"] },
    { key: "vat", name: "VAT CAROUSEL", short: "VAT", rating: 8, venue: "hydepark", shot: "carousel", profile: "vat",
      home: ["#FF90CC", "#E050A0", "#A02870", "#1C2448", "#101430", "#E050A0"],
      away: ["#FFFFFF", "#F2E8EE", "#C8B4C0", "#E050A0", "#A02870", "#FFFFFF"],
      gk: ["lime", "cyan", "yellow", "black", "red"] },
    { key: "hmrc", name: "HMRC", short: "HMR", rating: 13, venue: "roof", shot: "discovery", profile: "hmrc",
      home: ["#4C5260", "#2C3038", "#16181E", "#F2F2F2", "#C4C4C4", "#2C3038"],
      away: ["#FFFFFF", "#E8E8EC", "#B4B4BC", "#2C3038", "#16181E", "#FFFFFF"],
      gk: ["red", "yellow", "lime", "pink", "cyan"] }
  ],

  profiles: {
    hocus: { pace: 0, passRate: 8, shootDist: 200, dirty: 2, press: 30, line: 0, rush: 16, superUse: 8 },
    shell:    { pace: 0, passRate: 12, shootDist: 170, dirty: 3, press: 26, line: -8, rush: 14, superUse: 6 },
    nondoms:  { pace: 2, passRate: 7, shootDist: 190, dirty: 1, press: 22, line: 8, rush: 18, superUse: 7 },
    crypto:   { pace: 0, passRate: 5, shootDist: 260, dirty: 4, press: 28, line: 16, rush: 12, superUse: 10 },
    umbrella: { pace: 0, passRate: 9, shootDist: 190, dirty: 6, press: 30, line: 0, rush: 16, superUse: 7 },
    cash:     { pace: 1, passRate: 6, shootDist: 180, dirty: 11, press: 34, line: 4, rush: 14, superUse: 6 },
    film:     { pace: -1, passRate: 7, shootDist: 220, dirty: 5, press: 30, line: -4, rush: 18, superUse: 9 },
    vat:      { pace: 1, passRate: 13, shootDist: 180, dirty: 4, press: 28, line: 8, rush: 16, superUse: 8 },
    hmrc:     { pace: 1, passRate: 10, shootDist: 220, dirty: 3, press: 32, line: 12, rush: 20, superUse: 11 }
  }
};
