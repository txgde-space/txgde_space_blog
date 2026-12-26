// Time is advanced by the room's render loop, so reading and hidden tabs suspend the rack.
export class RackScroll {
  private index = 0;
  private direction = 0;
  private pending = 0;
  private elapsed = 0;
  private idle = 0;
  private duration = 0;
  private count: number;
  private interval: number;
  constructor(count: number, interval: number) {
    this.count = count;
    this.interval = interval;
  }

  move(step: number, reduced: boolean, automatic = false) {
    if (this.count <= 3) return;
    // Keep the last arrow press if a slide is already crossing the ledge.
    if (this.direction) {
      this.pending = step;
      return;
    }
    this.idle = this.elapsed = 0;
    this.direction = step;
    this.duration = automatic ? 0.95 : 0.4;
    if (reduced) this.finish();
  }
  private finish() {
    this.index = (this.index + this.direction + this.count) % this.count;
    this.direction = 0;
  }
  tick(seconds: number, paused: boolean, reduced: boolean) {
    if (this.count <= 3) return 0;
    if (this.direction) {
      this.elapsed += seconds;
      if (reduced || this.elapsed >= this.duration) {
        this.finish();
        if (this.pending) {
          this.move(this.pending, reduced);
          this.pending = 0;
        }
      } else {
        const t = this.elapsed / this.duration;
        return this.index + this.direction * t * t * (3 - 2 * t);
      }
    } else if (paused || reduced) this.idle = 0;
    else if (this.interval > 0 && (this.idle += seconds) >= this.interval) this.move(1, false, true);
    return this.index;
  }
}
