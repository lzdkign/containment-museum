// One narration clip at a time. iOS-safe: unlock() must be called from a user gesture.
export const Narrator = {
  el: new Audio(), id: null, listeners: new Set(), unlocked: false,
  init() {
    const a = this.el; a.preload = 'auto'; a.setAttribute('playsinline', '');
    for (const ev of ['play', 'pause', 'ended', 'timeupdate', 'error', 'waiting', 'playing']) a.addEventListener(ev, () => this.emit(ev));
  },
  unlock() {
    if (this.unlocked) return; this.unlocked = true;
    const a = this.el; a.src = (window.__AUDIO && window.__AUDIO.welcome) || 'audio/welcome.mp3'; a.muted = true;
    const p = a.play(); if (p) p.then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; });
    else a.muted = false;
  },
  play(id) {
    const a = this.el;
    if (this.id === id && a.src && !a.ended) { if (a.paused) a.play().catch(() => { }); return; }
    this.id = id; a.muted = false; a.src = (window.__AUDIO && window.__AUDIO[id]) || `audio/${id}.mp3`; a.currentTime = 0;
    a.play().catch(err => console.warn('audio', err && err.message)); this.emit('change');
  },
  toggle(id) { if (this.id === id && !this.el.paused && !this.el.ended) this.pause(); else this.play(id); },
  pause() { this.el.pause(); },
  stop() { this.el.pause(); try { this.el.currentTime = 0; } catch (e) { } const old = this.id; this.id = null; this.emit('stop', old); },
  playing(id) { return this.id === id && !this.el.paused && !this.el.ended; },
  progress() { const a = this.el; return a.duration ? a.currentTime / a.duration : 0; },
  on(fn) { this.listeners.add(fn); }, emit(ev, x) { for (const f of this.listeners) f(ev, this.id, x); },
};
