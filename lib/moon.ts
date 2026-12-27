// A moon drawn in characters, lit from one side.

/** From the edge of the night to full light. */
export const RAMP = ".:!/r(l1Z4H9W8$@";

export const COLS = 49;
export const ROWS = 25;
// A character is .6 as wide as its size, and a line 1.2 as high.
export const WIDE = 0.6;
export const TALL = 1.2;
export const RADIUS = 14.7;

export type Light = {
  /** Where the sun is, in radians: 0 behind you (full moon), π behind the moon (new). */
  phase: number;
  /** How far the light leans up, in radians. */
  tilt?: number;
  /** How far the ground has turned. */
  turn?: number;
};

export const CRESCENT = { phase: 2.02, tilt: 0.36 };

export const lit = (b: number) => RAMP[Math.min(Math.max(Math.floor(b * RAMP.length), 0), RAMP.length - 1)];

/** The night side and the day side, each as lines of text that lie on one another. */
export function moon({ phase, tilt = 0.36, turn = 0 }: Light) {
  const x0 = Math.sin(phase) * Math.cos(tilt);
  const y0 = -Math.sin(phase) * Math.sin(tilt);
  const z0 = Math.cos(phase);
  let night = "";
  let day = "";

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = ((col + 0.5 - COLS / 2) * WIDE) / RADIUS;
      const y = ((row + 0.5 - ROWS / 2) * TALL) / RADIUS;
      const r = x * x + y * y;
      let dark = " ";
      let light = " ";
      if (r < 1) {
        const z = Math.sqrt(1 - r);
        const sun = x * x0 + y * y0 + z * z0;
        if (sun > 0) {
          // The ground is not even: it goes by slowly, and a few characters change.
          const lon = Math.atan2(x, z) + turn;
          const lat = Math.asin(y);
          const ground = Math.sin(lon * 5 + Math.sin(lat * 4) * 1.6) * 0.6 + Math.sin(lon * 11 - lat * 7) * 0.4;
          light = lit(sun ** 0.85 + ground * 0.05 * Math.min(sun * 5, 1));
        } else dark = ".";
      }
      night += dark;
      day += light;
    }
    night += "\n";
    day += "\n";
  }
  return { night, day };
}
