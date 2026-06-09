interface Props {
  matchId: string;
  teamA: string | null;
  teamB: string | null;
  winner: string | null;
  onSelectWinner: (team: string) => void;
}

export default function MatchCard({ matchId, teamA, teamB, winner, onSelectWinner }: Props) {
  const canPick = !!(teamA && teamB);

  const teamBtn = (team: string | null) => {
    const isWinner = winner && winner === team;
    return [
      'flex-1 py-2 px-3 rounded-md text-[13px] font-semibold transition-all duration-150 text-center border',
      isWinner
        ? 'bg-accent text-white border-accent shadow-glow font-bold'
        : canPick
          ? 'bg-[rgba(26,0,64,0.5)] text-white/80 border-subtle hover:border-accent hover:text-white hover:bg-accent/15 cursor-pointer'
          : 'bg-[rgba(26,0,64,0.3)] text-white/30 border-subtle cursor-not-allowed',
    ].join(' ');
  };

  return (
    <div className={[
      'glass rounded-[10px] p-3 border transition-all duration-150',
      winner ? 'border-accent shadow-accent' : 'border-subtle',
    ].join(' ')}>
      <span className="block text-[10px] font-extrabold text-accent-light mb-2 tracking-wide">{matchId}</span>
      <div className="flex items-center gap-2">
        <button
          className={teamBtn(teamA)}
          onClick={() => teamA && onSelectWinner(teamA)}
          disabled={!canPick}
        >
          {teamA ?? '?'}
        </button>
        <span className="text-[11px] text-white/35 font-bold shrink-0">vs</span>
        <button
          className={teamBtn(teamB)}
          onClick={() => teamB && onSelectWinner(teamB)}
          disabled={!canPick}
        >
          {teamB ?? '?'}
        </button>
      </div>
      {winner && (
        <div className="mt-2 text-[11px] text-accent-light font-semibold text-center">
          ➜ {winner}
        </div>
      )}
    </div>
  );
}
