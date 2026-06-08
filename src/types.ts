export interface Team {
  name: string;
  flag: string;
}

export interface Group {
  id: string;
  teams: Team[];
}

export interface GroupResult {
  first: string | null;
  second: string | null;
  third: string | null;
}

export type AppStep = 'groups' | 'thirds' | 'r32' | 'r16' | 'qf' | 'sf';
