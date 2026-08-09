/* ONE source of truth for the real One-head LED lattice (Maurits 2026-07-23,
   round "come on, you're so close").

   Geometry (lens-counted, OneImage2.jpg): 5 staggered columns x 14 rows = 70,
   odd rows offset half a pitch.

   COLOUR RULE derived from the lit both-bands reference (pf-a85eee50--OnePre):
   the 660s and 850s form STRAIGHT SINGLE-FILE DIAGONAL CHAINS along the
   stagger direction, alternating chain by chain. A per-row checkerboard
   ((row+col)%2 - the old rule) can only produce vertical zigzags, never the
   straight chains in the photo. Straight chains along the half-pitch-per-row
   diagonal are indexed by ceil-based d = col - ceil(row/2); alternating
   chains = d parity.

   DECIDED (Maurits 2026-07-24, evening review): the ceil-based diagonal (the
   old L2) with the parity FLIPPED ("the lighter and darker LEDs are the
   opposite of what they should be, flip those and it should be good") is THE
   rule. The picker is gone; every consumer gets this one lattice. */
export const IR_RULES = {
  diagr: (row, col) => (((col - Math.ceil(row / 2)) % 2) + 2) % 2 === 0,
};
export const irOf = () => IR_RULES.diagr;
