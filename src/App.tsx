import { useState } from 'react';
import type { GroupResult, AppStep } from './types';
import { GROUPS } from './data/groups';
import GroupStage from './components/GroupStage';
import BestThirdsSelector from './components/BestThirdsSelector';
import KnockoutStage from './components/KnockoutStage';
import { exportToPdf } from './utils/exportPdf';
import './index.css';

const NULL_16 = (): (string | null)[] => Array(16).fill(null);
const NULL_8 = (): (string | null)[] => Array(8).fill(null);
const NULL_4 = (): (string | null)[] => Array(4).fill(null);
const NULL_2 = (): (string | null)[] => Array(2).fill(null);

function initGroupResults(): Record<string, GroupResult> {
  return Object.fromEntries(GROUPS.map((g) => [g.id, { first: null, second: null, third: null }]));
}

export default function App() {
  const [step, setStep] = useState<AppStep>('groups');
  const [groupResults, setGroupResults] = useState<Record<string, GroupResult>>(initGroupResults);
  const [bestThirds, setBestThirds] = useState<string[]>([]);
  const [r32Winners, setR32Winners] = useState<(string | null)[]>(NULL_16());
  const [r16Winners, setR16Winners] = useState<(string | null)[]>(NULL_8());
  const [qfWinners, setQfWinners] = useState<(string | null)[]>(NULL_4());
  const [sfWinners, setSfWinners] = useState<(string | null)[]>(NULL_2());
  const [champion, setChampion] = useState<string | null>(null);

  const allGroupsDone = GROUPS.every(
    (g) => groupResults[g.id]?.first && groupResults[g.id]?.second && groupResults[g.id]?.third
  );
  const thirdsReady = bestThirds.length === 8;
  const r32Done = r32Winners.every(Boolean);
  const r16Done = r16Winners.every(Boolean);
  const qfDone = qfWinners.every(Boolean);

  const clearFromR32 = () => {
    setR32Winners(NULL_16());
    setR16Winners(NULL_8());
    setQfWinners(NULL_4());
    setSfWinners(NULL_2());
    setChampion(null);
  };

  const clearFromR16 = () => {
    setR16Winners(NULL_8());
    setQfWinners(NULL_4());
    setSfWinners(NULL_2());
    setChampion(null);
  };

  const handleGroupChange = (id: string, result: GroupResult) => {
    const oldThird = groupResults[id]?.third;
    setGroupResults((prev) => ({ ...prev, [id]: result }));
    if (oldThird && oldThird !== result.third) {
      setBestThirds((prev) => prev.filter((t) => t !== oldThird));
    }
    clearFromR32();
  };

  const handleBestThirdsChange = (thirds: string[]) => {
    setBestThirds(thirds);
    // Only clear thirds-related R32 slots (12-15)
    setR32Winners((prev) => {
      const next = [...prev];
      for (let i = 12; i < 16; i++) next[i] = null;
      return next;
    });
    clearFromR16();
  };

  const handleR32Pick = (i: number, team: string) => {
    setR32Winners((prev) => {
      const next = [...prev];
      next[i] = next[i] === team ? null : team;
      return next;
    });
    const r16i = Math.floor(i / 2);
    setR16Winners((prev) => { const n = [...prev]; n[r16i] = null; return n; });
    setQfWinners(NULL_4());
    setSfWinners(NULL_2());
    setChampion(null);
  };

  const handleR16Pick = (i: number, team: string) => {
    setR16Winners((prev) => {
      const next = [...prev];
      next[i] = next[i] === team ? null : team;
      return next;
    });
    const qfi = Math.floor(i / 2);
    setQfWinners((prev) => { const n = [...prev]; n[qfi] = null; return n; });
    setSfWinners(NULL_2());
    setChampion(null);
  };

  const handleQFPick = (i: number, team: string) => {
    setQfWinners((prev) => {
      const next = [...prev];
      next[i] = next[i] === team ? null : team;
      return next;
    });
    const sfi = Math.floor(i / 2);
    setSfWinners((prev) => { const n = [...prev]; n[sfi] = null; return n; });
    setChampion(null);
  };

  const handleSFPick = (i: number, team: string) => {
    setSfWinners((prev) => {
      const next = [...prev];
      next[i] = next[i] === team ? null : team;
      return next;
    });
    setChampion(null);
  };

  const handleFinalPick = (team: string) => {
    setChampion((prev) => (prev === team ? null : team));
  };

  const completedGroups = Object.values(groupResults).filter(
    (r) => r.first && r.second && r.third
  ).length;

  const overallProgress = champion
    ? 100
    : sfWinners.some(Boolean)
    ? 92
    : qfDone
    ? 78
    : r16Done
    ? 62
    : r32Done
    ? 50
    : thirdsReady
    ? 38
    : allGroupsDone
    ? 25
    : Math.round((completedGroups / 12) * 22);

  const tabs: { id: AppStep; label: string; emoji: string; enabled: boolean; done: boolean }[] = [
    { id: 'groups', label: 'Groups', emoji: '🗂️', enabled: true, done: allGroupsDone },
    { id: 'thirds', label: 'Best Thirds', emoji: '🥉', enabled: allGroupsDone, done: thirdsReady },
    { id: 'r32', label: 'Knockout', emoji: '⚔️', enabled: thirdsReady, done: !!champion },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-title-group">
            <span className="app-logo">⚽</span>
            <div>
              <h1 className="app-title">World Cup 2026</h1>
              <p className="app-subtitle">Build your prediction bracket</p>
            </div>
          </div>
        </div>
      </header>

      <div className="progress-bar">
        <div className="progress-bar__fill" style={{ width: `${overallProgress}%` }} />
        <span className="progress-bar__label">{overallProgress}%</span>
      </div>

      <nav className="tab-nav">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${step === tab.id ? 'tab-btn--active' : ''} ${!tab.enabled ? 'tab-btn--locked' : ''}`}
            onClick={() => tab.enabled && setStep(tab.id)}
            disabled={!tab.enabled}
            title={!tab.enabled ? 'Complete previous steps first' : ''}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
            {tab.done && <span className="tab-check">✓</span>}
            {!tab.enabled && <span className="tab-lock">🔒</span>}
          </button>
        ))}
      </nav>

      <main className="app-main">
        {step === 'groups' && (
          <GroupStage
            groupResults={groupResults}
            onChange={handleGroupChange}
            onContinue={() => setStep('thirds')}
          />
        )}
        {step === 'thirds' && (
          <BestThirdsSelector
            groupResults={groupResults}
            bestThirds={bestThirds}
            onChange={handleBestThirdsChange}
            onContinue={() => setStep('r32')}
          />
        )}
        {step === 'r32' && (
          <KnockoutStage
            groupResults={groupResults}
            bestThirds={bestThirds}
            r32Winners={r32Winners}
            r16Winners={r16Winners}
            qfWinners={qfWinners}
            sfWinners={sfWinners}
            champion={champion}
            onR32={handleR32Pick}
            onR16={handleR16Pick}
            onQF={handleQFPick}
            onSF={handleSFPick}
            onFinal={handleFinalPick}
            onExport={() => exportToPdf({ groupResults, bestThirds, r32Winners, r16Winners, qfWinners, sfWinners, champion })}
          />
        )}
      </main>
    </div>
  );
}
