// Flight paths for cartridge 02, Paper Storm. Read by tools/build-paper-storm.js only.
//
// A pattern is a list of segments an enemy flies in order from its entry point.
// Every enemy carries a path clock in 24.8 ticks that advances by its type's speed
// each tick (256 is one tick), so a fast type flies the same shape faster and a
// frozen one does not move. Position inside a segment is a closed form of that
// clock relative to where the segment started, so nothing drifts and the sine
// table does all the curves. The tool flattens each segment to eight integers and
// simulates every pattern to find its bounds, which the stage validator uses.
//
// Screen axes: x right, y down. Angles are the shim's 256 step turn: 0 right,
// 64 down, 128 left, 192 up; a positive sweep turns clockwise on screen.
//
//   ["line", dx, dy, ticks]                     straight, px over ticks
//   ["arc", r, a0, sweep, ticks]                circle of radius r px, starting at
//                                               angle a0 on it, turning sweep steps
//   ["wave", dx, dy, ticks, amp, sweep, axis]   a line with a sine wobble of amp px
//                                               on axis 0 (x) or 1 (y), sweep steps over the segment
//   ["hold", ticks]                             stay put
//   ["home", ticks, sx, vy]                     drift toward the drone's x at up to sx
//                                               (24.8 px per tick) while sinking at vy (24.8)
//   ["leave", dx, dy, ticks]                    straight and gone: ends when the enemy is
//                                               off the screen; ticks is only a sanity cap
// A trailing string sets flags for the segment: F the type fires during it, V one
// volley on its first tick, D files during it score double (mid loop).
//
// Patterns are authored around x 0 and offset by the spawn's ex. A mirrored spawn
// negates every x. side: true marks a pattern that enters from a screen edge and
// needs an ey; the stage validator skips the x bounds check for those.

module.exports = {
  patterns: {
    dive:     { segs: [["line", 0, 200, 100, "F"], ["leave", 0, 120, 40]] },
    slant:    { segs: [["line", 112, 112, 80, "F"], ["line", 96, 80, 64], ["leave", 48, 48, 24]] },
    circle:   { segs: [["line", 0, 72, 48], ["arc", 40, 192, 256, 128, "FD"], ["leave", 0, 120, 40]] },
    pincer:   { segs: [["line", 24, 104, 64, "F"], ["arc", 40, 128, -128, 80, "FD"], ["line", 32, -48, 32], ["leave", 48, -96, 32]] },
    scurve:   { segs: [["wave", 0, 240, 160, 48, 384, 0, "F"], ["leave", 0, 96, 32]] },
    hold:     { segs: [["line", 0, 64, 48], ["hold", 120, "F"], ["leave", 0, -96, 48]] },
    swoop:    { side: true, segs: [["line", 120, 24, 24, "F"], ["line", 120, -8, 24], ["leave", 112, -16, 20]] },
    zigzag:   { segs: [["line", 48, 40, 32, "F"], ["line", -96, 40, 48, "F"], ["line", 96, 40, 48, "F"], ["line", -48, 40, 32, "F"], ["leave", 0, 96, 32]] },
    strafe:   { segs: [["line", 0, 56, 40], ["hold", 40, "F"], ["line", 128, 0, 64, "F"], ["hold", 40, "F"], ["leave", 48, -96, 32]] },
    heavy:    { segs: [["line", 0, 96, 192, "F"], ["hold", 90, "F"], ["leave", 0, 160, 160]] },
    homer:    { segs: [["line", 0, 40, 30], ["home", 300, 96, 128], ["leave", 0, 80, 40]] },
    eight:    { segs: [["line", 0, 56, 40], ["arc", 32, 192, 256, 112, "FD"], ["arc", 32, 64, -256, 112, "FD"], ["leave", 0, 96, 32]] },
    dropback: { segs: [["line", 0, 120, 60, "F"], ["hold", 24, "FV"], ["line", 0, -32, 24], ["leave", 0, -120, 40]] },
    arcin:    { side: true, segs: [["arc", 72, 128, -64, 64, "F"], ["hold", 90, "F"], ["leave", 240, 0, 60]] }
  }
};
