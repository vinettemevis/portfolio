import { DOT_COUNT } from "@/dots/hours";

const STIFFNESS = Array.from({ length: DOT_COUNT }, () => 0.012 + Math.random() * 0.03);
const SWIRL = Array.from({ length: DOT_COUNT }, () => (Math.random() - 0.5) * 0.02);

/** Moves dots on springs towards where they belong. `dots` holds where they are now. */
export function createPhysics(dots: Float32Array) {
  const speeds = new Float32Array(DOT_COUNT * 2);
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, present: false, force: 0 };

  function followPointer() {
    if (pointer.force < 0.02) [pointer.x, pointer.y] = [pointer.targetX, pointer.targetY];
    pointer.x += (pointer.targetX - pointer.x) * 0.2;
    pointer.y += (pointer.targetY - pointer.y) * 0.2;
    pointer.force += (Number(pointer.present) - pointer.force) * 0.07;
  }

  return {
    pointer,

    /** Advances every dot by 1/60 of a second. Returns the fastest speed. */
    step(spots: Float32Array, calm: boolean) {
      const reach = calm ? 34 : 70;
      const strength = calm ? 0.9 : 1.5;
      let fastest = 0;
      followPointer();

      for (let dot = 0; dot < DOT_COUNT; dot++) {
        const at = dot * 7;
        const dx = spots[at] - dots[at];
        const dy = spots[at + 1] - dots[at + 1];
        let speedX = (speeds[dot * 2] + dx * STIFFNESS[dot] - dy * SWIRL[dot]) * 0.8;
        let speedY = (speeds[dot * 2 + 1] + dy * STIFFNESS[dot] + dx * SWIRL[dot]) * 0.8;

        const awayX = dots[at] - pointer.x;
        const awayY = dots[at + 1] - pointer.y;
        if (awayX * awayX + awayY * awayY < reach * reach) {
          const distance = Math.hypot(awayX, awayY) + 0.1;
          const push = (1 - distance / reach) * strength * pointer.force;
          speedX += (awayX / distance) * push;
          speedY += (awayY / distance) * push;
        }

        speeds[dot * 2] = speedX;
        speeds[dot * 2 + 1] = speedY;
        dots[at] += speedX;
        dots[at + 1] += speedY;
        for (let i = at + 2; i < at + 7; i++) dots[i] += (spots[i] - dots[i]) * 0.07;
        fastest = Math.max(fastest, Math.abs(speedX), Math.abs(speedY));
      }
      return fastest;
    },

    /** Throws the dots near a point outwards. */
    burst(x: number, y: number) {
      const reach = 320;
      for (let dot = 0; dot < DOT_COUNT; dot++) {
        const dx = dots[dot * 7] - x;
        const dy = dots[dot * 7 + 1] - y;
        const distance = Math.hypot(dx, dy) + 1;
        if (distance > reach) continue;
        const kick = (1 - distance / reach) * 26;
        speeds[dot * 2] += (dx / distance) * kick;
        speeds[dot * 2 + 1] += (dy / distance) * kick;
      }
    },
  };
}
