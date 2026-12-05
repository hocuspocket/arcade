// Goal Seek season, cup and match rules. Read by tools/build-goal-seek.js only.
//
// The league is the eight teams below, Hocus first; the tool builds the round robin
// (seven rounds of four fixtures) with the circle method and checks it. The top four go
// to the appeals: the semi-finals pair first with fourth and second with third, the
// winners meet in the Upper Tribunal, and the winner of that plays HMRC in the
// Supreme Court. A lost tie ends the season unless the late appeal is unused.
//
// The regime is HMRC's points-based late submission penalties, refereeing fouls: a foul
// earns the fouling side a point (box points inside its own penalty area); at the
// threshold the other side takes a penalty kick and the count clears; a side that commits
// no foul for expireMonths of the match clock loses a point.
module.exports = {
  league: ["hocus", "shell", "nondoms", "crypto", "umbrella", "cash", "film", "vat"],
  finalist: "hmrc",
  points: { win: 3, draw: 1, loss: 0 },
  appeals: ["FIRST-TIER TRIBUNAL", "UPPER TRIBUNAL", "SUPREME COURT"],
  lateAppeals: 1,
  regime: { threshold: 4, foul: 1, box: 2, expireMonths: 3 },
  allowance: 4,
  // ticks per half for SHORT, STANDARD and LONG; a half is six months of the tax year
  halves: [5400, 9000, 14400],
  shootout: { kicks: 5 },
  // the tax year: half one runs April to September, half two October to March
  months: ["APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"]
};
