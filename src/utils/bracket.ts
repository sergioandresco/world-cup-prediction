import type { GroupResult } from '../types';

type Slot = string | null;
type Match = [Slot, Slot];

/**
 * Official FIFA 2026 Round of 32 bracket structure.
 *
 * Left half (feeds into SF1 / M101):
 *   M74: 1E  vs 3ABCDF   → feeds M89
 *   M77: 1I  vs 3CDFGH   → feeds M89
 *   M73: 2A  vs 2B       → feeds M90
 *   M75: 1F  vs 2C       → feeds M90
 *   M83: 2K  vs 2L       → feeds M93
 *   M84: 1H  vs 2J       → feeds M93
 *   M81: 1D  vs 3BEFIJ   → feeds M94
 *   M82: 1G  vs 3AEHIJ   → feeds M94
 *
 * Right half (feeds into SF2 / M102):
 *   M76: 1C  vs 2F       → feeds M91
 *   M78: 2E  vs 2I       → feeds M91
 *   M79: 1A  vs 3CEFHI   → feeds M92
 *   M80: 1L  vs 3EHIJK   → feeds M92
 *   M86: 1J  vs 2H       → feeds M95
 *   M88: 2D  vs 2G       → feeds M95
 *   M85: 1B  vs 3EFGIJ   → feeds M96
 *   M87: 1K  vs 3DEIJL   → feeds M96
 *
 * Thirds assignment order (bestThirds[0..7]):
 *   [0] → 3ABCDF  (M74)
 *   [1] → 3CDFGH  (M77)
 *   [2] → 3BEFIJ  (M81)
 *   [3] → 3AEHIJ  (M82)
 *   [4] → 3CEFHI  (M79)
 *   [5] → 3EHIJK  (M80)
 *   [6] → 3EFGIJ  (M85)
 *   [7] → 3DEIJL  (M87)
 */
export const THIRDS_SLOTS = [
  { label: '3ABCDF', matchId: 'M74', vsLabel: 'vs 1E' },
  { label: '3CDFGH', matchId: 'M77', vsLabel: 'vs 1I' },
  { label: '3BEFIJ', matchId: 'M81', vsLabel: 'vs 1D' },
  { label: '3AEHIJ', matchId: 'M82', vsLabel: 'vs 1G' },
  { label: '3CEFHI', matchId: 'M79', vsLabel: 'vs 1A' },
  { label: '3EHIJK', matchId: 'M80', vsLabel: 'vs 1L' },
  { label: '3EFGIJ', matchId: 'M85', vsLabel: 'vs 1B' },
  { label: '3DEIJL', matchId: 'M87', vsLabel: 'vs 1K' },
];

export function getR32Matches(
  groupResults: Record<string, GroupResult>,
  bestThirds: string[]
): Match[] {
  const g = (id: string): GroupResult =>
    groupResults[id] ?? { first: null, second: null, third: null };

  const t = (i: number): Slot => bestThirds[i] ?? null;

  return [
    // ── LEFT HALF ──────────────────────────────────────────
    [g('E').first,  t(0)],              // M74: 1E  vs 3ABCDF
    [g('I').first,  t(1)],              // M77: 1I  vs 3CDFGH
    [g('A').second, g('B').second],     // M73: 2A  vs 2B
    [g('F').first,  g('C').second],     // M75: 1F  vs 2C
    [g('K').second, g('L').second],     // M83: 2K  vs 2L
    [g('H').first,  g('J').second],     // M84: 1H  vs 2J
    [g('D').first,  t(2)],              // M81: 1D  vs 3BEFIJ
    [g('G').first,  t(3)],              // M82: 1G  vs 3AEHIJ

    // ── RIGHT HALF ─────────────────────────────────────────
    [g('C').first,  g('F').second],     // M76: 1C  vs 2F
    [g('E').second, g('I').second],     // M78: 2E  vs 2I
    [g('A').first,  t(4)],              // M79: 1A  vs 3CEFHI
    [g('L').first,  t(5)],              // M80: 1L  vs 3EHIJK
    [g('J').first,  g('H').second],     // M86: 1J  vs 2H
    [g('D').second, g('G').second],     // M88: 2D  vs 2G
    [g('B').first,  t(6)],              // M85: 1B  vs 3EFGIJ
    [g('K').first,  t(7)],              // M87: 1K  vs 3DEIJL
  ];
}

/**
 * R16 — pairs of consecutive R32 winners:
 *   M89: W74 vs W77  (r32[0] vs r32[1])
 *   M90: W73 vs W75  (r32[2] vs r32[3])
 *   M93: W83 vs W84  (r32[4] vs r32[5])
 *   M94: W81 vs W82  (r32[6] vs r32[7])
 *   M91: W76 vs W78  (r32[8] vs r32[9])
 *   M92: W79 vs W80  (r32[10] vs r32[11])
 *   M95: W86 vs W88  (r32[12] vs r32[13])
 *   M96: W85 vs W87  (r32[14] vs r32[15])
 */
export function getR16Matches(r32Winners: Slot[]): Match[] {
  return [
    [r32Winners[0],  r32Winners[1]],   // M89
    [r32Winners[2],  r32Winners[3]],   // M90
    [r32Winners[4],  r32Winners[5]],   // M93
    [r32Winners[6],  r32Winners[7]],   // M94
    [r32Winners[8],  r32Winners[9]],   // M91
    [r32Winners[10], r32Winners[11]],  // M92
    [r32Winners[12], r32Winners[13]],  // M95
    [r32Winners[14], r32Winners[15]],  // M96
  ];
}

/**
 * QF:
 *   M97: W89 vs W90  (r16[0] vs r16[1])
 *   M98: W93 vs W94  (r16[2] vs r16[3])
 *   M99: W91 vs W92  (r16[4] vs r16[5])
 *   M100: W95 vs W96 (r16[6] vs r16[7])
 */
export function getQFMatches(r16Winners: Slot[]): Match[] {
  return [
    [r16Winners[0], r16Winners[1]],   // M97
    [r16Winners[2], r16Winners[3]],   // M98
    [r16Winners[4], r16Winners[5]],   // M99
    [r16Winners[6], r16Winners[7]],   // M100
  ];
}

/**
 * SF:
 *   M101: W97 vs W98  (qf[0] vs qf[1])  — Left-bracket finalist
 *   M102: W99 vs W100 (qf[2] vs qf[3])  — Right-bracket finalist
 */
export function getSFMatches(qfWinners: Slot[]): Match[] {
  return [
    [qfWinners[0], qfWinners[1]],   // M101
    [qfWinners[2], qfWinners[3]],   // M102
  ];
}

/** Final M104: W101 vs W102 */
export function getFinalMatch(sfWinners: Slot[]): Match {
  return [sfWinners[0], sfWinners[1]];
}
