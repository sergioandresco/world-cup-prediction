import type { Group, GroupResult } from '../types';

interface Props {
  group: Group;
  result: GroupResult;
  onChange: (result: GroupResult) => void;
}

type Pos = keyof GroupResult;

const POSITIONS: Pos[] = ['first', 'second', 'third'];
const LABELS = ['1st', '2nd', '3rd'];

const POS_STYLES: Record<Pos, { row: string; btn: string; activBtn: string }> = {
  first:  {
    row: 'border-l-[#fbbf24] bg-[rgba(251,191,36,0.08)]',
    btn: 'border-[#fbbf24] text-[#fbbf24]',
    activBtn: 'bg-[#fbbf24] text-[#1a1a1a] shadow-gold',
  },
  second: {
    row: 'border-l-[#94a3b8] bg-[rgba(148,163,184,0.07)]',
    btn: 'border-[#94a3b8] text-[#94a3b8]',
    activBtn: 'bg-[#94a3b8] text-[#1a1a1a]',
  },
  third:  {
    row: 'border-l-[#22c55e] bg-[rgba(34,197,94,0.07)]',
    btn: 'border-[#22c55e] text-[#22c55e]',
    activBtn: 'bg-[#22c55e] text-white shadow-green',
  },
};

export default function GroupCard({ group, result, onChange }: Props) {
  const assign = (teamName: string, pos: Pos) => {
    const next: GroupResult = { ...result };
    for (const p of POSITIONS) if (next[p] === teamName) next[p] = null;
    next[pos] = result[pos] === teamName ? null : teamName;
    onChange(next);
  };

  const posOf = (name: string): Pos | null =>
    POSITIONS.find((p) => result[p] === name) ?? null;

  const isComplete = result.first && result.second && result.third;

  return (
    <div className={[
      'glass rounded-[10px] overflow-hidden border transition-all duration-200',
      isComplete
        ? 'border-accent shadow-accent'
        : 'border-subtle',
    ].join(' ')}>

      {/* Header */}
      <div className="bg-[rgba(35,0,82,0.7)] px-3.5 py-2.5 flex items-center justify-between border-b border-subtle">
        <span className="font-bold text-sm text-accent-light uppercase tracking-wide">
          Group {group.id}
        </span>
        {isComplete && (
          <span className="bg-accent text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-glow">
            ✓
          </span>
        )}
      </div>

      {/* Teams */}
      <div className="py-1">
        {group.teams.map((team) => {
          const pos = posOf(team.name);
          return (
            <div
              key={team.name}
              className={[
                'flex items-center gap-2 px-3.5 py-1.5 border-l-[3px] transition-colors',
                pos ? POS_STYLES[pos].row : 'border-l-transparent',
              ].join(' ')}
            >
              <span className="text-xl leading-none shrink-0">{team.flag}</span>
              <span className="flex-1 text-[13px] font-medium text-white">{team.name}</span>
              <div className="flex gap-1">
                {POSITIONS.map((p, i) => (
                  <button
                    key={p}
                    onClick={() => assign(team.name, p)}
                    title={`Set as ${LABELS[i]}`}
                    className={[
                      'text-[11px] font-bold px-1.5 py-0.5 rounded border transition-all',
                      result[p] === team.name
                        ? POS_STYLES[p].activBtn
                        : `${POS_STYLES[p].btn} opacity-50 hover:opacity-100`,
                    ].join(' ')}
                  >
                    {LABELS[i]}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
