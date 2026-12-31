// Seedbarer Zufall (mulberry32). Die Spielregeln würfeln nur hierüber.
export class Zufall {
  private stand: number;

  constructor(seed: number) {
    this.stand = seed >>> 0;
  }

  zahl(): number {
    let t = (this.stand = (this.stand + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  zwischen(von: number, bis: number): number {
    return von + this.zahl() * (bis - von);
  }

  ganz(von: number, bis: number): number {
    return von + Math.floor(this.zahl() * (bis - von + 1));
  }

  chance(p: number): boolean {
    return this.zahl() < p;
  }

  wahl<T>(liste: readonly T[]): T {
    return liste[Math.floor(this.zahl() * liste.length)];
  }
}
