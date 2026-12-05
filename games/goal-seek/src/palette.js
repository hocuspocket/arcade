// Goal Seek palette. Read by tools/build-goal-seek.js only.
//
// 256 entries in fixed bands. 0 is transparent in a blit and black in a fill.
//   ui       1 to 15     panels, text, the baked sprite outline (ink)
//   scenery  16 to 63    one block per venue, loaded at kickoff; base fills any key a venue leaves out
//   ph       64 to 79    placeholders the body and head sheets are drawn in; a kit remap replaces them
//   kits     80 to 187   six colours per kit, home and away, in the order of src/teams.js
//   gk       188 to 214  six keeper kits of three shirt colours; each team lists the ones it will wear
//   skin     215 to 226  four tones of three
//   hair     227 to 238  six colours of two
//   fx       239 to 255  ball, trails, weather, the stamina bar
module.exports = {
  bands: { ui: [1, 15], scenery: [16, 63], ph: [64, 79], kits: [80, 187], gk: [188, 214], skin: [215, 226], hair: [227, 238], fx: [239, 255] },

  ui: {
    ink: "#101418", white: "#F2F4EE", panel: "#18202A", panelHi: "#2A3644", grey: "#8C96A2", greyD: "#4C5662",
    mint: "#8CFFD1", amber: "#FFD866", red: "#E85048", gold: "#F2C440", blue: "#5AA2F2", black: "#06080A", cream: "#F6E8C8",
    green: "#3FD3A0"
  },

  // The defaults are Hocus's home kit and a light skin, so a sheet drawn without a remap still reads.
  ph: {
    shirtHi: "#8CFFD1", shirt: "#3FD3A0", shirtLo: "#1E8C68", shorts: "#1C2C48", shortsLo: "#101828", socks: "#3FD3A0",
    skinHi: "#F6D2B0", skin: "#E8B890", skinLo: "#C89068", hair: "#6A4428", hairLo: "#4A2C18",
    boot: "#24282E", eye: "#FFFFFF"
  },

  keepers: {
    yellow: ["#FFE88A", "#F2C440", "#B88A20"],
    lime:   ["#C8F080", "#9CE040", "#5C9C18"],
    cyan:   ["#A0F0FF", "#40D0E8", "#1888A8"],
    pink:   ["#FFB0D8", "#FF60B0", "#B82C78"],
    black:  ["#50505A", "#2A2A30", "#141418"],
    red:    ["#FF8080", "#E03838", "#A01818"]
  },

  skin: [
    ["#F6D2B0", "#E8B890", "#C89068"],
    ["#E6B286", "#CC9262", "#A86E42"],
    ["#C4865A", "#A46A40", "#7E4C28"],
    ["#8E5C36", "#6E4426", "#4E2E18"]
  ],
  hair: [
    ["#2E2824", "#16120E"],
    ["#6A4428", "#4A2C18"],
    ["#F0D070", "#C8A040"],
    ["#D8682A", "#A84818"],
    ["#C0C0C0", "#8A8A8A"],
    ["#C83040", "#902030"]
  ],

  fx: {
    ballHi: "#FFFFFF", ball: "#E4E6E0", ballLo: "#9AA0A8", ballSpot: "#22262C",
    fire: "#F07020", fireHi: "#FFD040", ice: "#80D0FF", iceHi: "#E0F8FF", spark: "#FFF080",
    dust: "#C8B898", dustD: "#9A8A6C", rain: "#A8C8E8", snow: "#FFFFFF", bolt: "#FFFFA0",
    stam: "#40D080", stamLo: "#E04040", ghost: "#8090A0"
  },

  sceneryKeys: [
    "ground0", "ground1", "ground2", "ground3", "line", "lineD", "apron", "apronD",
    "wall", "wallD", "wallHi", "stand0", "stand1", "stand2", "seat0", "seat1",
    "crowd0", "crowd1", "crowd2", "crowd3", "crowd4", "crowd5", "crowd6", "crowd7",
    "board0", "board1", "board2", "board3", "net", "netD", "post", "postD",
    "puddle", "puddleHi", "shade", "sky0", "sky1", "tex0", "tex1", "tex2"
  ],

  scenery: {
    base: {
      ground0: "#3C8C3C", ground1: "#47A044", ground2: "#2F7430", ground3: "#58B050", line: "#F0F4EC", lineD: "#C8D0C4",
      apron: "#2E6A30", apronD: "#255A28",
      wall: "#2A3442", wallD: "#1C2430", wallHi: "#3E4A5A", stand0: "#5A6470", stand1: "#48505C", stand2: "#3A424C",
      seat0: "#3050A0", seat1: "#243C78",
      crowd0: "#E8C8A0", crowd1: "#A87850", crowd2: "#E04040", crowd3: "#4070E0", crowd4: "#F0D040", crowd5: "#F0F0F0",
      crowd6: "#303030", crowd7: "#40C080",
      board0: "#101820", board1: "#8CFFD1", board2: "#F0F0F0", board3: "#E85048",
      net: "#E8ECEC", netD: "#A0A8A8", post: "#FFFFFF", postD: "#B8C0C0",
      puddle: "#4A7090", puddleHi: "#8AB0D0", shade: "#24502A", sky0: "#7AB8E8", sky1: "#A8D4F4",
      tex0: "#2F7430", tex1: "#58B050", tex2: "#6CC060"
    },
    carpark: {
      ground0: "#4A4E56", ground1: "#50545C", ground2: "#3A3E44", ground3: "#60646C", line: "#E8E8E0", lineD: "#B8B8B0",
      apron: "#3A3E44", apronD: "#30343A", shade: "#2A2C30",
      wall: "#8A94A0", wallD: "#6A7480", wallHi: "#B8D0E0", sky0: "#88B4D8", sky1: "#B0D0EC",
      tex0: "#34383E", tex1: "#6C7078", tex2: "#C8B040"
    },
    sandbanks: {
      ground0: "#E8D098", ground1: "#E0C88C", ground2: "#C8B078", ground3: "#F4E0B0", line: "#FFFFFF", lineD: "#E8E0D0",
      apron: "#D8BC80", apronD: "#C8AC70", shade: "#B89C64",
      wall: "#3A88C8", wallD: "#2A6AA8", wallHi: "#8CCCF0", stand0: "#E85048", stand1: "#F0D040", stand2: "#5AA2F2",
      sky0: "#78B8F0", sky1: "#A8D8F8", tex0: "#B89C68", tex1: "#FFF4D0", tex2: "#A08858"
    },
    hurlingham: {
      ground0: "#3E9A44", ground1: "#4CB050", ground2: "#348A3A", ground3: "#5CC060", shade: "#2A6A30",
      wall: "#2C6A30", wallD: "#1E5024", wallHi: "#3E8040", stand0: "#F2F2EA", stand1: "#D0D0C8", stand2: "#7A3AA0",
      sky0: "#80C0F0", sky1: "#B0DCF8"
    },
    canary: {
      ground0: "#6A7078", ground1: "#747A82", ground2: "#5A6068", ground3: "#868C94", line: "#F0F0F0", lineD: "#C0C4C8",
      apron: "#5A6068", apronD: "#4C5258", shade: "#4A4E54",
      wall: "#4A6A8A", wallD: "#34506C", wallHi: "#9CC0E0", sky0: "#8AA0B8", sky1: "#A8B8C8",
      tex0: "#5A6068", tex1: "#9298A0", tex2: "#7A8088"
    },
    richmond: {
      ground0: "#3A7A3A", ground1: "#448A42", ground2: "#2C6030", ground3: "#4E9A48", shade: "#224A26",
      wall: "#2A5A2E", wallD: "#1C4420", wallHi: "#3C7040", sky0: "#6A7480", sky1: "#8A949E",
      puddle: "#3C5A70", puddleHi: "#7C9CB8"
    },
    hackney: {
      ground0: "#6A5034", ground1: "#74583A", ground2: "#54402A", ground3: "#866848", line: "#E0E0D0", lineD: "#B0B0A0",
      apron: "#5A4630", apronD: "#4A3824", shade: "#4A3824",
      wall: "#5A6470", wallD: "#444C56", wallHi: "#E0C860", sky0: "#707A84", sky1: "#8C949C",
      puddle: "#4A4A3A", puddleHi: "#8A8A70", tex0: "#4A3824", tex1: "#3E6A34", tex2: "#8A7050"
    },
    somerset: {
      ground0: "#C8E0EC", ground1: "#D4E8F2", ground2: "#A8C8DC", ground3: "#E8F4FA", line: "#3A6AC8", lineD: "#2A4A98",
      apron: "#A0B8C8", apronD: "#8AA4B6", shade: "#8CA8BC",
      wall: "#D8D0BC", wallD: "#B8B09C", wallHi: "#F0EAD8", sky0: "#1C2440", sky1: "#2C3860",
      tex0: "#B8D4E4", tex1: "#FFFFFF", tex2: "#98B8CC"
    },
    hydepark: {
      ground0: "#E4ECF0", ground1: "#DCE6EC", ground2: "#C4D0D8", ground3: "#F4F8FA", line: "#D04040", lineD: "#A03030",
      apron: "#C8D4DC", apronD: "#B4C2CC", shade: "#A8B8C4",
      wall: "#8A3A2A", wallD: "#6A2A1E", wallHi: "#F0D060", sky0: "#9AA8B8", sky1: "#C0CAD4",
      tex0: "#C4D0D8", tex1: "#FFFFFF", tex2: "#B0BEC8"
    },
    roof: {
      ground0: "#D8E0E8", ground1: "#CED8E2", ground2: "#B0BCC8", ground3: "#EEF2F6", line: "#F2C440", lineD: "#C09A30",
      apron: "#6A7480", apronD: "#56606C", shade: "#98A4B0",
      wall: "#2A3448", wallD: "#1A2234", wallHi: "#F2D060", sky0: "#101828", sky1: "#1C2840",
      tex0: "#B0BCC8", tex1: "#FFFFFF", tex2: "#C4CED8"
    }
  }
};
