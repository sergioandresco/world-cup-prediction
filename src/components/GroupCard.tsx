import type { Group, GroupResult } from '../types';

interface Props {
  group: Group;
  result: GroupResult;
  onChange: (result: GroupResult) => void;
}

export default function GroupCard({ group, result, onChange }: Props) {
  const positions: (keyof GroupResult)[] = ['first', 'second', 'third'];
  const labels = ['1st', '2nd', '3rd'];

  const assign = (teamName: string, pos: keyof GroupResult) => {
    const next: GroupResult = { ...result };

    // Clear this team from any other position
    for (const p of positions) {
      if (next[p] === teamName) next[p] = null;
    }

    // If clicking the already-selected team on same position, deselect
    if (result[pos] === teamName) {
      next[pos] = null;
    } else {
      // Clear whichever team was in this position before
      next[pos] = teamName;
    }

    onChange(next);
  };

  const getTeamPosition = (teamName: string): keyof GroupResult | null => {
    for (const p of positions) {
      if (result[p] === teamName) return p;
    }
    return null;
  };

  const posColors: Record<keyof GroupResult, string> = {
    first: 'pos-gold',
    second: 'pos-silver',
    third: 'pos-bronze',
  };

  const isComplete = result.first && result.second && result.third;

  return (
    <div className={`group-card ${isComplete ? 'group-card--done' : ''}`}>
      <div className="group-card__header">
        <span className="group-card__title">Group {group.id}</span>
        {isComplete && <span className="group-badge">✓</span>}
      </div>

      <div className="group-card__teams">
        {group.teams.map((team) => {
          const pos = getTeamPosition(team.name);
          return (
            <div key={team.name} className={`team-row ${pos ? `team-row--${pos}` : ''}`}>
              <span className="team-flag">{team.flag}</span>
              <span className="team-name">{team.name}</span>
              <div className="team-btns">
                {positions.map((p, i) => (
                  <button
                    key={p}
                    className={`pos-btn ${posColors[p]} ${result[p] === team.name ? 'pos-btn--active' : ''}`}
                    onClick={() => assign(team.name, p)}
                    title={`Set as ${labels[i]}`}
                  >
                    {labels[i]}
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
