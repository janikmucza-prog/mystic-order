// Umrechnung zwischen Kacheln und schräger Ansicht 2:1.
export const ISO_B = 88;
export const ISO_H = 44;

export const iso = (x: number, y: number): [number, number] => [((x - y) * ISO_B) / 2, ((x + y) * ISO_H) / 2];

export const unIso = (px: number, py: number): [number, number] => [px / ISO_B + py / ISO_H, py / ISO_H - px / ISO_B];
