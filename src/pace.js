// How finely to draw. Coarser when the computer is struggling, and back up once it isn't.
export class Pace {
  constructor(least = 0.55) { this.scale = 1; this.least = least; this.wait = 2; this.calm = 0; this.hold = 0; this.back = 20; this.up = 0; this.numb = 0; this.deaf = 300; this.from = null; this.clear(); }
  clear() { this.sum = 0; this.t = []; }
  // Loading, a menu, a hidden tab: whatever gets measured now says nothing about the game
  rest(secs = 1) { this.wait = Math.max(this.wait, secs); this.clear(); }
  // Takes the seconds since the last frame, and says whether `scale` has changed
  frame(dt) {
    if (this.wait > 0) { this.wait -= dt; return false; } this.sum += dt; this.t.push(dt); if (this.sum < 1.2 || this.t.length < 8) return false;
    const t = this.t.sort((a, b) => a - b), n = Math.ceil(t.length * 0.85), a = t.slice(0, n).reduce((p, q) => p + q, 0) / n, w = this.sum, was = this.scale, slow = a > 0.027; this.clear(); // one long hiccup doesn't count
    this.hold -= w; this.numb -= w; this.up -= w; this.calm = a < 0.021 ? this.calm + w : 0; const from = this.from; this.from = null;
    if (from && a > from.a * 0.9) { this.scale = from.scale; this.numb = this.deaf; this.deaf *= 4; } // drawing far less didn't help. Battery savers hold everything at 30 frames a second, so there's no sense in looking blurry as well
    else if (slow && this.numb <= 0) {
      if (this.up > 0) { this.scale = this.was; this.up = 0; this.hold = this.back; this.back = Math.min(this.back * 2, 300); } // it was fine before that last step up, so go back, and leave it alone for longer each time
      else if (this.scale > this.least + 1e-3) { this.from = { a, scale: this.scale }; this.scale = Math.max(this.least, this.scale * 0.6); } // one big step, to see if it helps
    } else if (this.calm > 5 && this.hold <= 0 && this.scale < 1) { this.was = this.scale; this.scale = Math.min(1, this.scale / 0.85); this.calm = 0; this.up = 6; }
    if (this.scale === was) return false; this.wait = 0.3; return true;
  }
}
