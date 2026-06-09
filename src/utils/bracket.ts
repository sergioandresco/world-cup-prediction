import type { GroupResult } from '../types';

type Slot = string | null;
type Match = [Slot, Slot];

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
    [g('E').first,  t(0)],              
    [g('I').first,  t(1)],              
    [g('A').second, g('B').second],     
    [g('F').first,  g('C').second],     
    [g('K').second, g('L').second],     
    [g('H').first,  g('J').second],     
    [g('D').first,  t(2)],              
    [g('G').first,  t(3)],              
    [g('C').first,  g('F').second],     
    [g('E').second, g('I').second],     
    [g('A').first,  t(4)],              
    [g('L').first,  t(5)],              
    [g('J').first,  g('H').second],     
    [g('D').second, g('G').second],     
    [g('B').first,  t(6)],              
    [g('K').first,  t(7)],              
  ];
}

export function getR16Matches(r32Winners: Slot[]): Match[] {
  return [
    [r32Winners[0],  r32Winners[1]], 
    [r32Winners[2],  r32Winners[3]], 
    [r32Winners[4],  r32Winners[5]], 
    [r32Winners[6],  r32Winners[7]], 
    [r32Winners[8],  r32Winners[9]], 
    [r32Winners[10], r32Winners[11]],
    [r32Winners[12], r32Winners[13]],
    [r32Winners[14], r32Winners[15]],
  ];
}

export function getQFMatches(r16Winners: Slot[]): Match[] {
  return [
    [r16Winners[0], r16Winners[1]],
    [r16Winners[2], r16Winners[3]],
    [r16Winners[4], r16Winners[5]],
    [r16Winners[6], r16Winners[7]],
  ];
}

export function getSFMatches(qfWinners: Slot[]): Match[] {
  return [
    [qfWinners[0], qfWinners[1]],
    [qfWinners[2], qfWinners[3]],
  ];
}

export function getFinalMatch(sfWinners: Slot[]): Match {
  return [sfWinners[0], sfWinners[1]];
}
