import type { GroupResult } from '../types';
import { THIRDS_SLOTS } from '../utils/bracket';

interface Props {
  groupResults: Record<string, GroupResult>;
  bestThirds: string[];
  onChange: (thirds: string[]) => void;
  onContinue: () => void;
}

const GROUP_IDS = ['A','B','C','D','E','F','G','H','I','J','K','L'];

export default function BestThirdsSelector({ groupResults, bestThirds, onChange, onContinue }: Props) {
  const availableThirds = GROUP_IDS.map((id) => {
    const result = groupResults[id];
    return result?.third ? { name: result.third, groupId: id, flag: getFlag(result.third) } : null;
  }).filter(Boolean) as { name: string; groupId: string; flag: string }[];

  const toggle = (name: string) => {
    if (bestThirds.includes(name)) {
      onChange(bestThirds.filter((t) => t !== name));
    } else if (bestThirds.length < 8) {
      onChange([...bestThirds, name]);
    }
  };

  const slotOf = (name: string) => bestThirds.indexOf(name);
  const allDone = bestThirds.length === 8;

  return (
    <div className="section">
      <div className="section-header">
        <h2>Best Third-Place Teams</h2>
        <span className="progress-badge">{bestThirds.length} / 8 selected</span>
      </div>
      <p className="section-hint">
        Select the <strong>8 best third-place teams</strong> that advance to the Round of 32.
        The order you select them determines their bracket slot.
      </p>

      {/* Slot assignment legend */}
      <div className="slots-legend">
        {THIRDS_SLOTS.map((slot, i) => (
          <div key={slot.label} className={`slot-item ${bestThirds[i] ? 'slot-item--filled' : ''}`}>
            <span className="slot-label">{slot.label}</span>
            <span className="slot-match">{slot.matchId} · {slot.vsLabel}</span>
            <span className="slot-team">{bestThirds[i] ?? '—'}</span>
          </div>
        ))}
      </div>

      <h3 className="thirds-pool-title">Third-place pool ({availableThirds.length} / 12 groups done)</h3>

      {availableThirds.length === 0 && (
        <p className="empty-state">No third-place teams yet — complete the Groups tab first.</p>
      )}

      <div className="thirds-grid">
        {availableThirds.map(({ name, flag, groupId }) => {
          const selected = bestThirds.includes(name);
          const disabled = !selected && bestThirds.length >= 8;
          const slotIdx = slotOf(name);
          return (
            <button
              key={name}
              className={`third-btn ${selected ? 'third-btn--selected' : ''} ${disabled ? 'third-btn--disabled' : ''}`}
              onClick={() => toggle(name)}
              disabled={disabled}
            >
              <span className="third-group">Group {groupId}</span>
              <span className="third-flag">{flag}</span>
              <span className="third-name">{name}</span>
              {selected && (
                <span className="third-slot-badge">{THIRDS_SLOTS[slotIdx]?.label}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="step-footer">
        {!allDone && (
          <p className="step-footer__hint">
            Select {8 - bestThirds.length} more team{8 - bestThirds.length !== 1 ? 's' : ''} to continue
          </p>
        )}
        <button
          className={`continue-btn ${allDone ? 'continue-btn--ready' : ''}`}
          onClick={onContinue}
          disabled={!allDone}
        >
          {allDone ? '⚔️ Continue to Knockout Stage →' : `Select all 8 thirds to continue (${bestThirds.length}/8)`}
        </button>
      </div>
    </div>
  );
}

function getFlag(name: string): string {
  const map: Record<string, string> = {
    Mexico: '🇲🇽', 'South Africa': '🇿🇦', 'Korea Republic': '🇰🇷', Czechia: '🇨🇿',
    Canada: '🇨🇦', 'Bosnia and Herzegovina': '🇧🇦', Qatar: '🇶🇦', Switzerland: '🇨🇭',
    Brazil: '🇧🇷', Morocco: '🇲🇦', Haiti: '🇭🇹', Scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    USA: '🇺🇸', Paraguay: '🇵🇾', Australia: '🇦🇺', 'Türkiye': '🇹🇷',
    Germany: '🇩🇪', 'Curaçao': '🇨🇼', "Côte d'Ivoire": '🇨🇮', Ecuador: '🇪🇨',
    Netherlands: '🇳🇱', Japan: '🇯🇵', Sweden: '🇸🇪', Tunisia: '🇹🇳',
    Belgium: '🇧🇪', Egypt: '🇪🇬', 'IR Iran': '🇮🇷', 'New Zealand': '🇳🇿',
    Spain: '🇪🇸', 'Cabo Verde': '🇨🇻', 'Saudi Arabia': '🇸🇦', Uruguay: '🇺🇾',
    France: '🇫🇷', Senegal: '🇸🇳', Iraq: '🇮🇶', Norway: '🇳🇴',
    Argentina: '🇦🇷', Algeria: '🇩🇿', Austria: '🇦🇹', Jordan: '🇯🇴',
    Portugal: '🇵🇹', 'Congo DR': '🇨🇩', Uzbekistan: '🇺🇿', Colombia: '🇨🇴',
    England: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', Croatia: '🇭🇷', Ghana: '🇬🇭', Panama: '🇵🇦',
  };
  return map[name] ?? '🏳️';
}
