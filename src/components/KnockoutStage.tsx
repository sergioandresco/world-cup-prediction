import type { GroupResult } from '../types';
import {
  getR32Matches,
  getR16Matches,
  getQFMatches,
  getSFMatches,
  getFinalMatch,
} from '../utils/bracket';
import MatchCard from './MatchCard';

interface Props {
  groupResults: Record<string, GroupResult>;
  bestThirds: string[];
  r32Winners: (string | null)[];
  r16Winners: (string | null)[];
  qfWinners: (string | null)[];
  sfWinners: (string | null)[];
  champion: string | null;
  onR32: (i: number, team: string) => void;
  onR16: (i: number, team: string) => void;
  onQF: (i: number, team: string) => void;
  onSF: (i: number, team: string) => void;
  onFinal: (team: string) => void;
  onExport: () => void;
}

const R32_IDS = ['M74','M77','M73','M75','M83','M84','M81','M82','M76','M78','M79','M80','M86','M88','M85','M87'];
const R16_IDS = ['M89','M90','M93','M94','M91','M92','M95','M96'];
const QF_IDS  = ['M97','M98','M99','M100'];
const SF_IDS  = ['M101','M102'];

interface RoundSectionProps {
  title: string;
  subtitle: string;
  matchIds: string[];
  matches: [string | null, string | null][];
  winners: (string | null)[];
  onPick: (i: number, team: string) => void;
  isFeatured?: boolean;
}

function RoundSection({ title, subtitle, matchIds, matches, winners, onPick, isFeatured }: RoundSectionProps) {
  const done = winners.filter(Boolean).length;
  return (
    <div className={[
      'mb-10 p-5 rounded-[10px] border',
      isFeatured
        ? 'bg-[rgba(46,10,110,0.45)] border-accent/40 shadow-glow-lg'
        : 'glass border-subtle',
    ].join(' ')}>
      <div className="flex items-center justify-between gap-3 mb-1 flex-wrap">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <span className="bg-accent/18 border border-subtle text-accent-light text-xs font-bold px-3 py-1 rounded-full">
          {done} / {matches.length}
        </span>
      </div>
      <p className="text-sm text-white/55 mb-4">{subtitle}</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
        {matches.map(([a, b], i) => (
          <MatchCard
            key={matchIds[i]}
            matchId={matchIds[i]}
            teamA={a}
            teamB={b}
            winner={winners[i]}
            onSelectWinner={(team) => onPick(i, team)}
          />
        ))}
      </div>
    </div>
  );
}

export default function KnockoutStage(props: Props) {
  const r32 = getR32Matches(props.groupResults, props.bestThirds);
  const r16 = getR16Matches(props.r32Winners);
  const qf  = getQFMatches(props.r16Winners);
  const sf  = getSFMatches(props.qfWinners);
  const [finalistA, finalistB] = getFinalMatch(props.sfWinners);

  return (
    <div>
      <RoundSection
        title="Round of 32"
        subtitle="Click a team to advance them. Both teams must be set to pick a winner."
        matchIds={R32_IDS}
        matches={r32}
        winners={props.r32Winners}
        onPick={props.onR32}
      />
      <RoundSection
        title="Round of 16"
        subtitle="Pick winners from the Round of 32."
        matchIds={R16_IDS}
        matches={r16}
        winners={props.r16Winners}
        onPick={props.onR16}
      />
      <RoundSection
        title="Quarterfinals"
        subtitle="Pick winners from the Round of 16."
        matchIds={QF_IDS}
        matches={qf}
        winners={props.qfWinners}
        onPick={props.onQF}
      />
      <RoundSection
        title="Semifinals"
        subtitle="Pick the two finalists."
        matchIds={SF_IDS}
        matches={sf}
        winners={props.sfWinners}
        onPick={props.onSF}
      />

      {/* Final */}
      <div className="mb-10 p-5 rounded-[10px] border bg-[rgba(46,10,110,0.5)] border-accent/50 shadow-glow-lg">
        <div className="flex items-center justify-between gap-3 mb-1 flex-wrap">
          <h3 className="text-lg font-bold text-white">🏆 Final — M104</h3>
        </div>
        <p className="text-sm text-white/55 mb-4">Pick your World Cup 2026 Champion!</p>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3 max-w-lg">
          <MatchCard
            matchId="M104"
            teamA={finalistA}
            teamB={finalistB}
            winner={props.champion}
            onSelectWinner={props.onFinal}
          />
        </div>

        {/* Champion banner */}
        {props.champion && (
          <div className="mt-6 p-6 rounded-[10px] bg-champion border border-accent/50 shadow-glow-lg text-center animate-shine">
            <p className="text-2xl font-extrabold text-white mb-1">
              🏆 <span className="text-accent-light">{props.champion}</span>
            </p>
            <p className="text-sm text-white/60 mb-5">is your World Cup 2026 Champion!</p>
            <button
              onClick={props.onExport}
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent-light text-white font-bold px-6 py-3 rounded-[10px] shadow-glow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_28px_rgba(124,58,237,0.5)] active:translate-y-0 cursor-pointer"
            >
              📄 Download my prediction as PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
