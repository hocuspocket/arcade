// Combo lessons use existing attacks. Success must follow landed, contiguous hits.
// No lesson changes damage, startup, recovery or the opponent's hit reactions.
module.exports = [
  { id: "one-two", name: "ONE-TWO", steps: ["jab", "cross"], labels: ["A", "A"],
    hints: ["STEP CLOSE. PRESS A TO START.", "PRESS A AGAIN AS THE FIRST PUNCH LANDS."],
    command: "A, THEN A", hint: "PRESS A AGAIN AS THE FIRST PUNCH LANDS.",
    ready: "STEP CLOSE. LAND BOTH PUNCHES." },
  { id: "air-mail", name: "AIR MAIL", steps: ["jumpkick", "jab", "cross"], labels: ["AIR B", "A", "A"],
    hints: ["JUMP STRAIGHT UP. KICK ON THE WAY DOWN.", "LAND, THEN PRESS A.", "PRESS A AGAIN NOW."],
    command: "UP, B, LAND, A, A", hint: "KICK ON THE WAY DOWN. PUNCH AS YOU LAND.",
    ready: "START CLOSE. JUMP STRAIGHT UP." }
];
