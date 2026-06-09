import { useState } from 'react';
import type { GroupResult, AppStep } from './types';
import { GROUPS } from './data/groups';
import GroupStage from './components/GroupStage';
import BestThirdsSelector from './components/BestThirdsSelector';
import KnockoutStage from './components/KnockoutStage';
import Footer from './components/Footer';
import { exportToPdf } from './utils/exportPdf';
import './index.css';

const NULL_16 = (): (string | null)[] => Array(16).fill(null);
const NULL_8  = (): (string | null)[] => Array(8).fill(null);
const NULL_4  = (): (string | null)[] => Array(4).fill(null);
const NULL_2  = (): (string | null)[] => Array(2).fill(null);

function initGroupResults(): Record<string, GroupResult> {
  return Object.fromEntries(GROUPS.map((g) => [g.id, { first: null, second: null, third: null }]));
}

export default function App() {
  const [step, setStep] = useState<AppStep>('groups');
  const [groupResults, setGroupResults] = useState<Record<string, GroupResult>>(initGroupResults);
  const [bestThirds, setBestThirds]     = useState<string[]>([]);
  const [r32Winners, setR32Winners]     = useState<(string | null)[]>(NULL_16());
  const [r16Winners, setR16Winners]     = useState<(string | null)[]>(NULL_8());
  const [qfWinners,  setQfWinners]      = useState<(string | null)[]>(NULL_4());
  const [sfWinners,  setSfWinners]      = useState<(string | null)[]>(NULL_2());
  const [champion,   setChampion]       = useState<string | null>(null);

  const allGroupsDone = GROUPS.every(
    (g) => groupResults[g.id]?.first && groupResults[g.id]?.second && groupResults[g.id]?.third
  );
  const thirdsReady = bestThirds.length === 8;
  const r32Done = r32Winners.every(Boolean);
  const r16Done = r16Winners.every(Boolean);
  const qfDone  = qfWinners.every(Boolean);

  const clearFromR32 = () => { setR32Winners(NULL_16()); setR16Winners(NULL_8()); setQfWinners(NULL_4()); setSfWinners(NULL_2()); setChampion(null); };
  const clearFromR16 = () => { setR16Winners(NULL_8());  setQfWinners(NULL_4()); setSfWinners(NULL_2()); setChampion(null); };
  const clearFromQF  = () => { setQfWinners(NULL_4());   setSfWinners(NULL_2()); setChampion(null); };
  const clearFromSF  = () => { setSfWinners(NULL_2());   setChampion(null); };

  const handleGroupChange = (id: string, result: GroupResult) => {
    const oldThird = groupResults[id]?.third;
    setGroupResults((prev) => ({ ...prev, [id]: result }));
    if (oldThird && oldThird !== result.third) setBestThirds((prev) => prev.filter((t) => t !== oldThird));
    clearFromR32();
  };

  const handleBestThirdsChange = (thirds: string[]) => {
    setBestThirds(thirds);
    setR32Winners((prev) => { const n = [...prev]; for (let i = 12; i < 16; i++) n[i] = null; return n; });
    clearFromR16();
  };

  const handleR32Pick = (i: number, team: string) => {
    setR32Winners((prev) => { const n = [...prev]; n[i] = n[i] === team ? null : team; return n; });
    setR16Winners((prev) => { const n = [...prev]; n[Math.floor(i / 2)] = null; return n; });
    clearFromQF();
  };

  const handleR16Pick = (i: number, team: string) => {
    setR16Winners((prev) => { const n = [...prev]; n[i] = n[i] === team ? null : team; return n; });
    setQfWinners((prev)  => { const n = [...prev]; n[Math.floor(i / 2)] = null; return n; });
    clearFromSF();
  };

  const handleQFPick = (i: number, team: string) => {
    setQfWinners((prev) => { const n = [...prev]; n[i] = n[i] === team ? null : team; return n; });
    setSfWinners((prev) => { const n = [...prev]; n[Math.floor(i / 2)] = null; return n; });
    setChampion(null);
  };

  const handleSFPick = (i: number, team: string) => {
    setSfWinners((prev) => { const n = [...prev]; n[i] = n[i] === team ? null : team; return n; });
    setChampion(null);
  };

  const completedGroups = Object.values(groupResults).filter((r) => r.first && r.second && r.third).length;

  const overallProgress = champion ? 100
    : sfWinners.some(Boolean) ? 92
    : qfDone  ? 78
    : r16Done ? 62
    : r32Done ? 50
    : thirdsReady  ? 38
    : allGroupsDone ? 25
    : Math.round((completedGroups / 12) * 22);

  const tabs: { id: AppStep; label: string; emoji: string; enabled: boolean; done: boolean }[] = [
    { id: 'groups', label: 'Groups',      emoji: '🗂️', enabled: true,          done: allGroupsDone },
    { id: 'thirds', label: 'Best Thirds', emoji: '🥉', enabled: allGroupsDone,  done: thirdsReady  },
    { id: 'r32',    label: 'Knockout',    emoji: '⚔️', enabled: thirdsReady,    done: !!champion   },
  ];

  return (
    <div className="flex flex-col min-h-svh">

      {/* ── Header ── */}
      <header className="glass-dark border-b border-subtle px-6 py-4 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <span className="text-4xl leading-none">⚽</span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">World Cup 2026</h1>
            <p className="text-sm text-accent-light opacity-85 m-0">Build your prediction bracket</p>
          </div>
        </div>
      </header>

      {/* ── Progress bar ── */}
      <div className="h-[3px] bg-white/8">
        <div
          className="h-full bg-progress shadow-[0_0_10px_rgba(124,58,237,0.35)] transition-[width] duration-500"
          style={{ width: `${overallProgress}%` }}
        />
      </div>

      {/* ── Tab nav ── */}
      <nav className="glass-nav border-b border-subtle px-6 py-3 flex gap-1.5 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => tab.enabled && setStep(tab.id)}
            disabled={!tab.enabled}
            title={!tab.enabled ? 'Complete previous steps first' : ''}
            className={[
              'flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap',
              step === tab.id
                ? 'bg-accent text-white font-bold shadow-glow'
                : tab.enabled
                  ? 'bg-white/5 text-white/75 hover:bg-accent/20 hover:text-white hover:border-subtle border border-transparent'
                  : 'bg-white/5 text-white/75 border border-transparent opacity-35 cursor-not-allowed',
            ].join(' ')}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
            {tab.done && (
              <span className="text-[11px] bg-white/25 rounded-full w-[18px] h-[18px] inline-flex items-center justify-center">✓</span>
            )}
            {!tab.enabled && <span className="text-xs">🔒</span>}
          </button>
        ))}
      </nav>

      {/* ── Main content ── */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-6">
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
            onFinal={(team) => setChampion((prev) => (prev === team ? null : team))}
            onExport={() => exportToPdf({ groupResults, bestThirds, r32Winners, r16Winners, qfWinners, sfWinners, champion })}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
