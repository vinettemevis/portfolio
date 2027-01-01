import { TAU, mix } from "@/lib/math";

/** Moves a point of a picture. The middle is 0, 0 and the edges are at 0.5. */
export type Move = (u: number, v: number, time: number) => [number, number];

type Picture = {
  draw: (c: CanvasRenderingContext2D) => void; // in a 100 by 100 box
  move: Move;
};

/** A wave running through from left to right. */
export const ripple: Move = (u, v, time) => [u, v + Math.sin(u * 6 - time * 1.5) * 0.022];

/** The picture for each project, and the greeting on Contact. */
export const PICTURES: Record<string, Picture> = {
  // Two arrows chasing each other in a circle
  recurring: {
    draw(c) {
      c.lineWidth = 15;
      for (const turn of [0, Math.PI]) {
        c.save();
        c.translate(50, 50);
        c.rotate(turn);
        c.beginPath();
        c.arc(0, 0, 34, 0.25, Math.PI - 0.45);
        c.stroke();
        c.translate(Math.cos(0.1) * 34, Math.sin(0.1) * 34);
        c.beginPath();
        c.moveTo(-17, 6);
        c.lineTo(17, 6);
        c.lineTo(0, -17);
        c.fill();
        c.restore();
      }
    },
    move: (u, v, time) => {
      const cos = Math.cos(time * 0.35);
      const sin = -Math.sin(time * 0.35);
      return [u * cos - v * sin, u * sin + v * cos];
    },
  },
  // Sound bars that rise and fall
  coaching: {
    draw(c) {
      [18, 42, 70, 96, 60, 84, 48, 24].forEach((h, i) => c.fillRect(3 + i * 12.2, 50 - h / 2, 8.5, h));
    },
    move: (u, v, time) => {
      const bar = Math.floor((u * 110 + 48) / 12.2);
      return [u, v * (0.74 + 0.26 * Math.sin(time * 1.9 + bar * 1.7))];
    },
  },
  // A dollar coin that turns
  credits: {
    draw(c) {
      c.beginPath();
      c.arc(50, 50, 46, 0, TAU);
      c.fill();
      c.globalCompositeOperation = "destination-out";
      c.font = "600 74px 'Instrument Sans', sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("$", 50, 53);
    },
    move: (u, v, time) => [u * Math.cos(Math.sin(time * 0.8) * 1.05), v],
  },
  // Two speech bubbles that grow in turn
  trainer: {
    draw(c) {
      c.roundRect(2, 8, 62, 38, 13);
      c.roundRect(36, 54, 62, 38, 13);
      c.fill();
      c.beginPath();
      c.moveTo(12, 40);
      c.lineTo(8, 58);
      c.lineTo(30, 44);
      c.moveTo(88, 86);
      c.lineTo(93, 104);
      c.lineTo(70, 90);
      c.fill();
    },
    move: (u, v, time) => {
      const isSecond = v > 0 && u > -0.16;
      const swell = Math.sin(time * 1.3 + (isSecond ? Math.PI : 0)) * 0.025;
      return [u * (1 + swell), v + swell];
    },
  },
  // Two arrows sliding in opposite directions
  autosync: {
    draw(c) {
      for (const turn of [0, Math.PI]) {
        c.save();
        c.translate(50, 50);
        c.rotate(turn);
        c.fillRect(-46, -29, 64, 15);
        c.beginPath();
        c.moveTo(16, -43);
        c.lineTo(46, -21.5);
        c.lineTo(16, 0);
        c.fill();
        c.restore();
      }
    },
    move: (u, v, time) => [u + Math.sin(time * 1.2) * (v < 0 ? 0.045 : -0.045), v],
  },
  // Two sparks that twinkle
  "paid-ai": {
    draw(c) {
      for (const [x, y, r] of [[42, 56, 42], [82, 20, 18]]) {
        c.beginPath();
        c.moveTo(x, y - r);
        for (let i = 1; i <= 4; i++) {
          const a = (i / 4) * TAU - TAU / 4;
          c.quadraticCurveTo(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.fill();
      }
    },
    move: (u, v, time) => {
      const isSmall = u > 0.1 && v < -0.1;
      const [x, y] = isSmall ? [0.29, -0.27] : [-0.07, 0.055];
      const scale = isSmall ? 0.8 + 0.2 * Math.sin(time * 1.7) : 0.93 + 0.07 * Math.sin(time * 1.1 + 2);
      return [mix(x, u, scale), mix(y, v, scale)];
    },
  },
  // The word "Hi."
  hi: {
    draw(c) {
      c.font = "700 92px 'Instrument Sans', sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("Hi.", 50, 54);
    },
    move: ripple,
  },
};
