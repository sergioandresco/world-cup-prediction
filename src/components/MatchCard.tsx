interface Props {
  matchId: string;
  teamA: string | null;
  teamB: string | null;
  winner: string | null;
  onSelectWinner: (team: string) => void;
}

export default function MatchCard({ matchId, teamA, teamB, winner, onSelectWinner }: Props) {
  const canPick = teamA && teamB;

  return (
    <div className={`match-card ${winner ? 'match-card--decided' : ''}`}>
      <span className="match-number">{matchId}</span>
      <div className="match-teams">
        <button
          className={`match-team ${winner === teamA ? 'match-team--winner' : ''} ${!canPick ? 'match-team--empty' : ''}`}
          onClick={() => teamA && onSelectWinner(teamA)}
          disabled={!canPick}
        >
          {teamA ?? '?'}
        </button>
        <span className="match-vs">vs</span>
        <button
          className={`match-team ${winner === teamB ? 'match-team--winner' : ''} ${!canPick ? 'match-team--empty' : ''}`}
          onClick={() => teamB && onSelectWinner(teamB)}
          disabled={!canPick}
        >
          {teamB ?? '?'}
        </button>
      </div>
      {winner && <div className="match-result">➜ {winner}</div>}
    </div>
  );
}
