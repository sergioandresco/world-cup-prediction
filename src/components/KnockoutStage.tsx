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

// Official FIFA match IDs for each round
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
}

function RoundSection({ title, subtitle, matchIds, matches, winners, onPick }: RoundSectionProps) {
  const done = winners.filter(Boolean).length;
  return (
    <div className="round-section">
      <div className="section-header">
        <h3>{title}</h3>
        <span className="progress-badge">{done} / {matches.length}</span>
      </div>
      <p className="section-hint">{subtitle}</p>
      <div className="matches-grid">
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
    <div className="section">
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
      <div className="round-section final-section">
        <div className="section-header">
          <h3>🏆 Final — M104</h3>
        </div>
        <p className="section-hint">Pick your World Cup 2026 Champion!</p>
        <div className="matches-grid">
          <MatchCard
            matchId="M104"
            teamA={finalistA}
            teamB={finalistB}
            winner={props.champion}
            onSelectWinner={props.onFinal}
          />
        </div>
        {props.champion && (
          <div className="champion-banner">
            <div className="champion-banner__title">
              🏆 <strong>{props.champion}</strong> is your World Cup 2026 Champion!
            </div>
            <button className="champion-export-btn" onClick={props.onExport}>
              📄 Download my prediction as PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
