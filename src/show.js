export const cast = [
  "Заяц",
  "Снеговик",
  "Избушка",
  "Баба Яга",
  "Снегурочка",
  "Дед Мороз",
  "Белая сова",
];
export const effects = ["Портал", "Северное сияние", "Звездопад", "Метель"];
export const levels = [
  { snow: 65, sparks: 22, segments: 10, pixels: 520000 },
  { snow: 135, sparks: 46, segments: 14, pixels: 800000 },
  { snow: 240, sparks: 92, segments: 20, pixels: 1250000 },
];
export const intro = [7, 7, 8, 8, 8, 10, 7];
const sequence = [0, 1, 2, 3, 4, 5, 6, 8, 7, 0, 10, 2, 3, 9, 1, 4, 5, 8];
const accents = [2, 3, 0, 2, 3, 1, 0];
export const scenes = [
  { title: "Маркер", order: [0, 1, 2, 3, 4, 5, 6], color: 0x4abfeb },
  { title: "Звезда", order: [6, 4, 0, 1, 3, 2, 5], color: 0xffc33e, fx: 1 },
  { title: "Игрушка", order: [5, 0, 1, 4, 2, 3, 6], color: 0xff744b, fx: 0 },
  { title: "Часы", order: [4, 6, 2, 5, 0, 1, 3], color: 0x87baff, fx: 1 },
];
export class Story {
  constructor(random = Math.random) {
    this.random = random;
    this.reset(false);
  }
  reset(active, target = this.target ?? 0) {
    this.target = target;
    this.time = 0;
    this.set(active ? "intro" : "clock", active ? scenes[target].order[0] : -1);
  }
  set(mode, id, slot = 0) {
    this.mode = mode;
    this.id = id;
    this.slot = slot;
    this.age = 0;
    this.duration =
      mode === "clock"
        ? Infinity
        : mode === "intro"
          ? intro[slot]
          : mode === "party"
            ? (intro[slot] ?? 9)
            : mode === "random"
              ? 8 + this.random() * 5
              : 12;
    this.fx =
      id >= cast.length
        ? id - cast.length
        : mode === "random"
          ? Math.floor(this.random() * 4)
          : (accents[id] ?? -1);
    if (mode === "intro" && !slot && this.target)
      this.fx = scenes[this.target].fx;
  }
  get name() {
    return cast[this.id] ?? null;
  }
  force() {
    this.set("test", 5);
    this.duration = Infinity;
  }
  party() {
    this.set("party", 0);
  }
  call(id) {
    this.set("manual", id);
  }
  next() {
    if (
      (this.mode === "intro" || this.mode === "party") &&
      this.slot + 1 < (this.mode === "intro" ? cast.length : sequence.length)
    ) {
      const order =
        this.mode === "intro" ? scenes[this.target].order : sequence;
      this.set(this.mode, order[this.slot + 1], this.slot + 1);
    } else {
      let id = Math.floor(this.random() * (cast.length + effects.length - 1));
      if (id >= this.id && this.id >= 0) id++;
      this.set("random", id);
    }
  }
  advance(dt) {
    this.time += dt;
    while (dt >= this.duration - this.age) {
      dt -= this.duration - this.age;
      this.next();
    }
    this.age += dt;
  }
  get fade() {
    return Math.min(1, this.age * 1.6, (this.duration - this.age) * 1.6);
  }
}
export class Midnight {
  check(date) {
    const day = date.toDateString();
    const fire =
      this.previous !== undefined &&
      this.previous !== day &&
      this.last !== day &&
      date.getHours() === 0 &&
      date.getMinutes() === 0;
    this.previous = day;
    if (fire) this.last = day;
    return fire;
  }
}
