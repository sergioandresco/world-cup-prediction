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
    <div className="section">
      <div className="section-header">
        <h2>Group Stage</h2>
        <span className="progress-badge">{completed} / 12 groups complete</span>
      </div>
      <p className="section-hint">
        For each group, pick the <strong>1st</strong>, <strong>2nd</strong>, and <strong>3rd</strong> place teams.
        The 4th place is eliminated.
      </p>

      <div className="groups-grid">
        {GROUPS.map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            result={groupResults[group.id] ?? { first: null, second: null, third: null }}
            onChange={(r) => onChange(group.id, r)}
          />
        ))}
      </div>

      <div className="step-footer">
        {!allDone && (
          <p className="step-footer__hint">
            {12 - completed} group{12 - completed !== 1 ? 's' : ''} still need picks
          </p>
        )}
        <button
          className={`continue-btn ${allDone ? 'continue-btn--ready' : ''}`}
          onClick={onContinue}
          disabled={!allDone}
        >
          {allDone ? '🥉 Continue to Best Thirds →' : `Complete all groups to continue (${completed}/12)`}
        </button>
      </div>
    </div>
  );
}
