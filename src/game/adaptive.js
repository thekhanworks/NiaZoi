// Kesulitan adaptif per profil per mini game (PDF: "Kesulitan adaptif per usia").
// Level awal dari usia, lalu naik setelah 3 benar beruntun dan turun setelah 2 salah beruntun.

export const START_LEVEL = { kecil: 1, anak: 3, remaja: 6, dewasa: 7 };

export function initialSkill(bandId) {
  return { level: START_LEVEL[bandId] ?? 1, streak: 0, misses: 0, correct: 0, answered: 0 };
}

export function recordAnswer(skill, correct) {
  const s = { ...skill, answered: skill.answered + 1 };
  if (correct) {
    s.correct += 1;
    s.streak += 1;
    s.misses = 0;
    if (s.streak >= 3) { s.level = Math.min(10, s.level + 1); s.streak = 0; }
  } else {
    s.misses += 1;
    s.streak = 0;
    if (s.misses >= 2) { s.level = Math.max(1, s.level - 1); s.misses = 0; }
  }
  return s;
}

export function accuracy(skill) {
  return skill.answered ? skill.correct / skill.answered : 0;
}
