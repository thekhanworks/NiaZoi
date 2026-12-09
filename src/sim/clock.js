// Jam game. Mode 'asli' mengikuti jam Mac; mode 'cepat' 1 detik nyata = 1 menit game.
export class GameClock {
  constructor(mode = 'cepat', startMinutes = 7 * 60) {
    this.mode = mode;
    this.minutes = startMinutes; // menit sejak 00:00 hari ini
    this.day = 1;
    this.listeners = [];
  }

  update(dtSeconds, now = new Date()) {
    const before = this.minutes;
    if (this.mode === 'asli') {
      this.minutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    } else {
      this.minutes += dtSeconds;
    }
    if (this.minutes >= 1440) { this.minutes -= 1440; this.day++; this.emit('newDay'); }
    else if (this.mode === 'asli' && this.minutes < before - 600) { this.day++; this.emit('newDay'); }
  }

  get hour() { return this.minutes / 60; }
  get isNight() { const h = this.hour; return h >= 20 || h < 6; }
  get moment() { return momentFor(this.hour); }
  text() {
    const h = Math.floor(this.hour), m = Math.floor(this.minutes % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  on(fn) { this.listeners.push(fn); }
  emit(ev) { for (const fn of this.listeners) fn(ev); }
}

// Momen harian (PDF: "Dunia, karakter, dan cerita harian").
export function momentFor(hour) {
  if (hour >= 5 && hour < 9) return { id: 'pagi', icon: '🌅', label: 'Pagi', theme: null };
  if (hour >= 9 && hour < 15) return { id: 'siang', icon: '🏫', label: 'Sekolah / kerja', theme: null };
  if (hour >= 15 && hour < 18) return { id: 'sore', icon: '🌳', label: 'Sore', theme: 'olahraga' };
  if (hour >= 18 && hour < 21) return { id: 'malam', icon: '🌙', label: 'Malam', theme: 'tidur' };
  return { id: 'tidur', icon: '😴', label: 'Waktunya tidur', theme: 'tidur' };
}
