// The moves every fighter shares, and the animations behind each state.
//
// A move is a list of steps [frame, ticks, flag]. The flag "H" marks a step
// whose frame carries the hitbox (the active frames); the steps before it are
// startup and the steps after it recovery. Damage is out of 1000 health.
// Velocities are 24.8 (256 is one pixel a tick). Zones: "high" is blocked
// standing, "mid" is blocked either way, "low" only crouching, "overhead"
// (jump attacks) only standing. tip "up" takes the hitbox from the top of the
// figure (a rising blow) instead of its most forward pixel; a rising special does
// the same. reach adds pixels to the front of the hitbox: the painted uppercut's
// fist is above the head, and the blow's sweep forward is what meets a close face. A fighter file may override any field.
//
// Inputs, read relative to the way the fighter faces: A punch, B kick,
// D power, C held is block; "2" is down, "4" back, "6" forward, "1" down-back.
module.exports = {
  /* state animations: frames and ticks per frame; loop or hold the last */
  anims: {
    idle: { frames: ["idle1", "idle2", "idle3", "idle4", "idle5", "idle6", "idle7", "idle8"], ticks: 7, loop: true },
    walk: { frames: ["walk1", "walk2", "walk3", "walk4", "walk5", "walk6"], ticks: 5, loop: true },
    crouchdown: { frames: ["crouchdown"], ticks: 3 },
    crouch: { frames: ["crouch"], ticks: 1 },
    jumpcrouch: { frames: ["jumpcrouch"], ticks: 3 },
    jumpup: { frames: ["jumpup"], ticks: 1 },
    flip: { frames: ["jumpup", "flip1", "flip2", "flip1", "flip2", "flip1", "flip2", "jumpup"], ticks: 5 },
    somersault: { frames: ["jumpup", "flip1", "flip1", "flip2", "flip2", "flip3", "flip3", "jumpup"], ticks: 5 },
    // Heavy bodies tuck once, then hold their feet ready for landing.
    bound: { frames: ["jumpup", "flip1", "flip1", "flip1", "flip2"], ticks: 5 },
    land: { frames: ["jumpcrouch"], ticks: 4 },
    block: { frames: ["block"], ticks: 1 },
    crouchblock: { frames: ["crouchblock"], ticks: 1 },
    hithigh: { frames: ["hithigh"], ticks: 1 },
    hitbody: { frames: ["hitbody"], ticks: 1 },
    hitcrouch: { frames: ["hitcrouch"], ticks: 1 },
    knockback: { frames: ["knockback"], ticks: 1 },
    fall: { frames: ["fall"], ticks: 1 },
    floor: { frames: ["floor"], ticks: 1 },
    getup: { frames: ["getup1", "getup2"], ticks: 10 },
    dizzy: { frames: ["dizzy1", "dizzy2"], ticks: 14, loop: true },
    win: { frames: ["win1", "win2"], ticks: 18 },
    beaten: { frames: ["beaten"], ticks: 1 },
    thrown: { frames: ["thrown1", "thrown2"], ticks: 8, loop: true }
  },

  normals: {
    jab:        { input: "A",  seq: [["pchamber", 2], ["jab", 4, "H"], ["pchamber", 4]], dmg: 40, hitstun: 14, blockstun: 8, push: 5, zone: "high", chain: "cross", sound: "jab" },
    cross:      { input: "",   seq: [["pchamber", 2], ["cross", 5, "H"], ["pchamber", 8]], dmg: 55, hitstun: 18, blockstun: 11, push: 9, zone: "high", sound: "punch" },
    lowpunch:   { input: "2A", seq: [["crouch", 2], ["lowpunch", 4, "H"], ["crouch", 6]], dmg: 35, hitstun: 13, blockstun: 8, push: 5, zone: "mid", crouching: true, sound: "jab" },
    frontkick:  { input: "B",  seq: [["kchamber", 4], ["frontkick", 5, "H"], ["kchamber", 7]], dmg: 70, hitstun: 18, blockstun: 11, push: 10, zone: "high", sound: "kick" },
    roundhouse: { input: "4B", seq: [["kchamber", 6], ["roundhouse", 6, "H"], ["kchamber", 10]], dmg: 110, hitstun: 24, blockstun: 14, push: 14, zone: "high", knockdown: true, sound: "heavy" },
    lowkick:    { input: "2B", seq: [["crouch", 2], ["lowkick", 5, "H"], ["crouch", 8]], dmg: 45, hitstun: 14, blockstun: 9, push: 6, zone: "low", crouching: true, sound: "kick" },
    sweep:      { input: "1B", seq: [["crouch", 4], ["sweep", 6, "H"], ["crouch", 14]], dmg: 80, hitstun: 20, blockstun: 12, push: 8, zone: "low", crouching: true, knockdown: true, sweep: true, sound: "kick" },
    heavy:      { input: "D",  seq: [["heavywind", 9], ["heavy", 5, "H"], ["heavywind", 11]], dmg: 120, hitstun: 26, blockstun: 16, push: 24, zone: "high", knockdown: true, sound: "heavy" },
    uppercut:   { input: "2D", seq: [["coil", 5], ["uppercut", 4, "H"], ["uppertop", 16]], dmg: 150, hitstun: 30, blockstun: 18, push: 10, zone: "mid", launch: 2048, crouching: true, tip: "up", reach: 14, sound: "uppercut" },
    jumppunch:  { input: "jA", seq: [["jumppunch", 60, "H"]], dmg: 70, hitstun: 18, blockstun: 10, push: 6, zone: "overhead", air: true, sound: "punch" },
    jumpkick:   { input: "jB", seq: [["jumpkick", 60, "H"]], dmg: 90, hitstun: 20, blockstun: 12, push: 8, zone: "overhead", air: true, sound: "kick" },
    jumpheavy:  { input: "jD", seq: [["jumpkick", 60, "H"]], dmg: 110, hitstun: 22, blockstun: 14, push: 10, zone: "overhead", air: true, knockdown: true, sound: "heavy" },
    throw:      { input: "6D", seq: [["grab", 4, "H"], ["stance", 14]], dmg: 130, throwRange: 52, zone: "throw", sound: "throw" }
  },

  /* what a landed throw plays: the thrower's steps, then the victim lands behind */
  throwSeq: [["grab", 3], ["heave", 12], ["toss", 14]],

  /* the generic rules */
  rules: {
    health: 1000,
    roundTicks: 5940,          // 99 DAYS at 60 ticks a day
    dayTicks: 60,
    hitstopLight: 6, hitstopHeavy: 10,
    chipPercent: 15,           // specials do this per cent of their damage through a block
    juggleMax: 3,              // hits a launched fighter takes before he drops out of reach
    comboScale: [100, 100, 85, 75, 65, 55, 50],
    getupInvul: 30,
    knockdownTicks: 40,
    dizzyTicks: 150,           // SETTLE UP! lasts this long
    gravity: 140,              // 24.8 per tick per tick
    throwInvul: 6,             // ticks after any hit or block when a fighter cannot be thrown
    throwBreakTicks: 10,       // a fresh D press after a normal grab escapes before the toss
    throwBreakRecover: 12,     // both fighters recover together after the break
    rimOuter: 180, rimInner: 72,     // how strongly a stage's lamp lights a fighter's outermost edge pixel and the one inside it, of 256
    crouchTop: 95,             // a crouching pose's hurtbox stops this high: a pickaxe on the back or a bun of hair does not take a shot
    shotY: 106,                // a projectile flies this high above the floor (its box 7 px either side): chest height, over a crouch (about 96 px), so ducking a shot works
    stageW: 480, floorY: 228, margin: 24, maxSpread: 272
  }
};
