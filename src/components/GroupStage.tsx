import { GROUPS } from '../data/groups';
import type { GroupResult } from '../types';
import GroupCard from './GroupCard';

interface Props {
  groupResults: Record<string, GroupResult>;
  onChange: (id: string, result: GroupResult) => void;
  onContinue: () => void;
}

export default function GroupStage({ groupResults, onChange, onContinue }: Props) {
  const completed = GROUPS.filter(
    (g) => groupResults[g.id]?.first && groupResults[g.id]?.second && groupResults[g.id]?.third
  ).length;
  const allDone = completed === 12;

  return (
    <div className="mb-12">
      {/* Section header */}
      <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
        <h2 className="text-xl font-bold">Group Stage</h2>
        <span className="bg-accent/18 border border-subtle text-accent-light text-xs font-bold px-3 py-1 rounded-full">
          {completed} / 12 groups complete
        </span>
      </div>
      <p className="text-sm text-white/70 mb-5">
        For each group, pick the <strong className="text-white">1st</strong>,{' '}
        <strong className="text-white">2nd</strong>, and{' '}
        <strong className="text-white">3rd</strong> place teams. The 4th is eliminated.
      </p>

      {/* Groups grid */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
        {GROUPS.map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            result={groupResults[group.id] ?? { first: null, second: null, third: null }}
            onChange={(r) => onChange(group.id, r)}
          />
        ))}
      </div>

      {/* Sticky continue footer */}
      <div className="sticky bottom-0 mt-8 pt-4 pb-5 bg-footer-fade flex flex-col items-center gap-2 z-10">
        {!allDone && (
          <p className="text-sm text-white/50 m-0">
            {12 - completed} group{12 - completed !== 1 ? 's' : ''} still need picks
          </p>
        )}
        <button
          onClick={onContinue}
          disabled={!allDone}
          className={[
            'w-full max-w-md py-3.5 rounded-[10px] text-[15px] font-bold transition-all duration-200',
            allDone
              ? 'bg-accent text-white shadow-glow-lg cursor-pointer hover:bg-accent-light hover:-translate-y-0.5 hover:shadow-[0_6px_28px_rgba(124,58,237,0.5)] active:translate-y-0'
              : 'bg-white/5 border border-subtle text-white/40 opacity-50 cursor-not-allowed',
          ].join(' ')}
        >
          {allDone ? '🥉 Continue to Best Thirds →' : `Complete all groups to continue (${completed}/12)`}
        </button>
      </div>
    </div>
  );
}
