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
    if (bestThirds.includes(name)) onChange(bestThirds.filter((t) => t !== name));
    else if (bestThirds.length < 8) onChange([...bestThirds, name]);
  };

  const allDone = bestThirds.length === 8;

  return (
    <div className="mb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
        <h2 className="text-xl font-bold">Best Third-Place Teams</h2>
        <span className="bg-accent/18 border border-subtle text-accent-light text-xs font-bold px-3 py-1 rounded-full">
          {bestThirds.length} / 8 selected
        </span>
      </div>
      <p className="text-sm text-white/70 mb-5">
        Select the <strong className="text-white">8 best third-place teams</strong> that advance
        to the Round of 32. The order you pick determines their bracket slot.
      </p>

      {/* Slot assignment legend */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-2 mb-6 p-4 bg-[rgba(35,0,82,0.5)] border border-subtle rounded-[10px] backdrop-blur-sm">
        {THIRDS_SLOTS.map((slot, i) => (
          <div
            key={slot.label}
            className={[
              'flex flex-col gap-0.5 p-2.5 rounded-md border transition-all',
              bestThirds[i]
                ? 'border-accent shadow-glow bg-[rgba(26,0,64,0.5)]'
                : 'border-subtle bg-[rgba(26,0,64,0.5)]',
            ].join(' ')}
          >
            <span className="text-[11px] font-extrabold text-accent-light tracking-wide">{slot.label}</span>
            <span className="text-[10px] text-white/50">{slot.matchId} · {slot.vsLabel}</span>
            <span className="text-[13px] font-semibold text-white">{bestThirds[i] ?? '—'}</span>
          </div>
        ))}
      </div>

      <h3 className="text-sm font-semibold text-white/70 mb-3">
        Third-place pool ({availableThirds.length} / 12 groups done)
      </h3>

      {availableThirds.length === 0 && (
        <p className="text-center text-white/40 py-10 text-sm">
          No third-place teams yet — complete the Groups tab first.
        </p>
      )}

      {/* Teams grid */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
        {availableThirds.map(({ name, flag, groupId }) => {
          const selected = bestThirds.includes(name);
          const disabled = !selected && bestThirds.length >= 8;
          const slotIdx  = bestThirds.indexOf(name);
          return (
            <button
              key={name}
              onClick={() => toggle(name)}
              disabled={disabled}
              className={[
                'relative flex flex-col items-center gap-1.5 p-3.5 rounded-[10px] border transition-all duration-150',
                selected
                  ? 'border-accent bg-accent/18 shadow-accent cursor-pointer'
                  : disabled
                    ? 'border-subtle bg-[rgba(26,0,64,0.55)] opacity-35 cursor-not-allowed'
                    : 'border-subtle bg-[rgba(26,0,64,0.55)] hover:border-accent hover:-translate-y-0.5 hover:shadow-glow cursor-pointer',
              ].join(' ')}
            >
              <span className="text-[10px] font-extrabold text-accent-light uppercase tracking-wide">
                Group {groupId}
              </span>
              <span className="text-3xl">{flag}</span>
              <span className="text-xs font-semibold text-white text-center leading-tight">{name}</span>
              {selected && (
                <span className="absolute top-1.5 right-2 text-[9px] font-extrabold bg-accent text-white px-1.5 py-0.5 rounded">
                  {THIRDS_SLOTS[slotIdx]?.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sticky continue footer */}
      <div className="sticky bottom-0 mt-8 pt-4 pb-5 bg-footer-fade flex flex-col items-center gap-2 z-10">
        {!allDone && (
          <p className="text-sm text-white/50 m-0">
            Select {8 - bestThirds.length} more team{8 - bestThirds.length !== 1 ? 's' : ''} to continue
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
