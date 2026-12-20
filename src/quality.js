export class Quality {
  constructor() {
    this.reset(1);
  }
  reset(level) {
    this.level = level;
    this.seconds = 0;
    this.frames = 0;
    this.slow = 0;
  }
  sample(dt) {
    this.seconds += dt;
    this.frames++;
    if (this.seconds < 3 || this.level === 0) return false;
    const fps = this.frames / this.seconds;
    this.frames = 0;
    this.seconds = 0;
    this.slow = fps < 18 ? this.slow + 1 : 0;
    if (this.slow < 2) return false;
    this.reset(this.level - 1);
    return true;
  }
}
export const presets = { theatre: 70, tree: 105, room: 165 };
