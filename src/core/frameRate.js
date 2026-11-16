// Measure rendering from wall-clock frame durations, independently of simulation caps.
export class FrameRate {
  constructor() {
    this.elapsed = 0;
    this.frames = 0;
  }

  update(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return null;
    this.elapsed += seconds;
    this.frames++;
    if (this.elapsed < 0.5) return null;
    const fps = Math.round(this.frames / this.elapsed);
    this.elapsed = this.frames = 0;
    return fps;
  }
}
