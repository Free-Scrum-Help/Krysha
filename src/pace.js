// How finely to draw. Down a bit when the computer is struggling, and back up once it isn't.
export class Pace {
  constructor(least = 0.55) { this.scale = 1; this.least = least; this.wait = 2; this.calm = 0; this.hold = 0; this.back = 20; this.up = 0; this.numb = 0; this.from = null; this.clear(); }
  clear() { this.sum = 0; this.t = []; }
  // Loading, a menu, a hidden tab: whatever gets measured now says nothing about the game
  rest(secs = 1) { this.wait = Math.max(this.wait, secs); this.clear(); }
  // Takes the seconds since the last frame, and says whether `scale` has changed
  frame(dt) {
    if (this.wait > 0) { this.wait -= dt; return false; } this.sum += dt; this.t.push(dt); if (this.sum < 1.5 || this.t.length < 8) return false;
    const t = this.t.sort((a, b) => a - b), n = Math.ceil(t.length * 0.85), a = t.slice(0, n).reduce((p, q) => p + q, 0) / n, w = this.sum, was = this.scale; this.clear(); // one long hiccup doesn't count
    this.hold -= w; this.numb -= w; this.up -= w; if (a < 0.021) { this.from = null; this.calm += w; if (this.up <= 0 && this.hold < -90) this.back = 20; } else this.calm = 0;
    if (a > 0.027 && this.numb <= 0) {
      if (this.up > 0) { this.hold = this.back; this.back = Math.min(this.back * 2, 300); this.up = 0; } // it was better before, so leave it alone for longer each time
      if (this.scale > this.least + 1e-3) { this.from ||= { a, scale: this.scale }; this.scale = Math.max(this.least, this.scale * Math.min(0.88, Math.max(0.6, Math.sqrt(0.02 / a)))); }
      else if (this.from && a > this.from.a * 0.92) { this.scale = this.from.scale; this.from = null; this.numb = 120; } // drawing less didn't help, so it's something else: no sense in looking blurry as well
    } else if (this.calm > 6 && this.hold <= 0 && this.scale < 1) { this.scale = Math.min(1, this.scale / 0.85); this.calm = 0; this.up = 8; }
    if (this.scale === was) return false; this.wait = 0.4; return true;
  }
}
