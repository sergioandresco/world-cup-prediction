import jsPDF from 'jspdf';
import type { GroupResult } from '../types';
import { GROUPS } from '../data/groups';
import {
  THIRDS_SLOTS,
  getR32Matches,
  getR16Matches,
  getQFMatches,
  getSFMatches,
  getFinalMatch,
} from './bracket';

export interface PredictionData {
  groupResults: Record<string, GroupResult>;
  bestThirds: string[];
  r32Winners: (string | null)[];
  r16Winners: (string | null)[];
  qfWinners:  (string | null)[];
  sfWinners:  (string | null)[];
  champion:   string | null;
}

// ── Palette (matches portfolio) ──────────────────────────────────────────────
type RGB = [number, number, number];
const C_HEADER_BG:  RGB = [30,  5,  75];   // deep purple header
const C_SECTION_BG: RGB = [75, 35, 160];   // section title bar
const C_SECTION_SM: RGB = [95, 50, 185];   // lighter section (knockouts)
const C_COL_HEAD:   RGB = [235, 228, 255]; // column header row bg
const C_ROW_ALT:    RGB = [248, 245, 255]; // alternating row tint
const C_ROW_WIN:    RGB = [230, 255, 235]; // winner row highlight
const C_WHITE:      RGB = [255, 255, 255];
const C_BLACK:      RGB = [20,  20,  20];
const C_GOLD:       RGB = [251, 191, 36];
const C_LINE:       RGB = [210, 200, 235];
const C_MUTED:      RGB = [120, 110, 140];

const R32_IDS = ['M74','M77','M73','M75','M83','M84','M81','M82','M76','M78','M79','M80','M86','M88','M85','M87'];
const R16_IDS = ['M89','M90','M93','M94','M91','M92','M95','M96'];
const QF_IDS  = ['M97','M98','M99','M100'];
const SF_IDS  = ['M101','M102'];

// ── Main export function ──────────────────────────────────────────────────────
export function exportToPdf(data: PredictionData) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const PW = 210;
  const PH = 297;
  const ML = 12;
  const TW = PW - ML * 2;
  let y = 0;

  // ── Low-level helpers ───────────────────────────────────────────────────────
  const fill = (...c: RGB)  => doc.setFillColor(c[0], c[1], c[2]);
  const ink  = (...c: RGB)  => doc.setTextColor(c[0], c[1], c[2]);
  const draw = (...c: RGB)  => doc.setDrawColor(c[0], c[1], c[2]);

  const checkPage = (needed = 12) => {
    if (y + needed > PH - 12) { doc.addPage(); y = 12; }
  };

  // ── PAGE HEADER ─────────────────────────────────────────────────────────────
  fill(...C_HEADER_BG);
  doc.rect(0, 0, PW, 24, 'F');

  ink(...C_GOLD);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('FIFA World Cup 2026', ML, 10);

  ink(...C_WHITE);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('My Prediction Bracket', ML, 17);

  ink(...C_MUTED);
  doc.setFontSize(8);
  doc.text(
    new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' }),
    PW - ML, 10, { align: 'right' }
  );

  ink(...C_BLACK);
  y = 30;

  // ── TABLE HELPER ─────────────────────────────────────────────────────────────
  interface Col { label: string; w: number; align?: 'left'|'center'|'right' }

  const cell = (text: string, x: number, cy: number, w: number, h: number, align: Col['align'] = 'left') => {
    const pad = 2.5;
    const tx = align === 'center' ? x + w / 2 :
               align === 'right'  ? x + w - pad : x + pad;
    doc.text(String(text), tx, cy + h * 0.62, { align: align ?? 'left', maxWidth: w - pad * 2 });
  };

  const drawTable = (
    title:       string,
    cols:        Col[],
    rows:        (string | null)[][],
    winnerCol:   number | null = null,   // highlight this col's row when filled
    titleColor:  RGB = C_SECTION_BG
  ) => {
    const ROW_H  = 7;
    const HDR_H  = 6.5;
    const TTL_H  = 7;

    checkPage(TTL_H + HDR_H + rows.length * ROW_H + 8);

    // — Section title ——————————————————————————
    fill(...titleColor);
    doc.rect(ML, y, TW, TTL_H, 'F');
    ink(...C_WHITE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(title, ML + 3, y + TTL_H * 0.68);
    y += TTL_H;

    // — Column headers ————————————————————————
    fill(...C_COL_HEAD);
    doc.rect(ML, y, TW, HDR_H, 'F');
    ink(...C_SECTION_BG);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    let cx = ML;
    for (const col of cols) {
      cell(col.label, cx, y, col.w, HDR_H, col.align);
      cx += col.w;
    }
    y += HDR_H;

    // — Data rows —————————————————————————————
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    for (let i = 0; i < rows.length; i++) {
      checkPage(ROW_H + 2);
      const row = rows[i];
      const hasWinner = winnerCol !== null && row[winnerCol] && row[winnerCol] !== '—';

      // Row background
      if (hasWinner) {
        fill(...C_ROW_WIN);
      } else {
        fill(...(i % 2 === 0 ? C_WHITE : C_ROW_ALT));
      }
      doc.rect(ML, y, TW, ROW_H, 'F');

      ink(...C_BLACK);
      cx = ML;
      for (let j = 0; j < cols.length; j++) {
        const val = row[j] ?? '—';
        // Bold + coloured winner cell
        if (winnerCol !== null && j === winnerCol && val !== '—') {
          doc.setFont('helvetica', 'bold');
          ink(40, 140, 60);
        } else {
          doc.setFont('helvetica', 'normal');
          ink(...C_BLACK);
        }
        cell(val, cx, y, cols[j].w, ROW_H, cols[j].align);
        cx += cols[j].w;
      }

      // Row separator
      draw(...C_LINE);
      doc.setLineWidth(0.1);
      doc.line(ML, y + ROW_H, ML + TW, y + ROW_H);
      y += ROW_H;
    }

    // Outer border
    draw(...titleColor);
    doc.setLineWidth(0.3);
    doc.rect(ML, y - rows.length * ROW_H - HDR_H - TTL_H, TW, rows.length * ROW_H + HDR_H + TTL_H);
    doc.setLineWidth(0.2);
    ink(...C_BLACK);
    y += 7;
  };

  // ── 1. GROUP STAGE ───────────────────────────────────────────────────────────
  const groupRows = GROUPS.map(g => {
    const r = data.groupResults[g.id] ?? {};
    return [`Group ${g.id}`, r.first ?? '—', r.second ?? '—', r.third ?? '—'];
  });

  drawTable(
    'GROUP STAGE',
    [
      { label: 'Group', w: 16, align: 'center' },
      { label: '🥇  1st Place (advances)',  w: 60 },
      { label: '🥈  2nd Place (advances)',  w: 60 },
      { label: '🥉  3rd Place (pool)',      w: TW - 136 },
    ],
    groupRows,
    null,
    C_HEADER_BG
  );

  // ── 2. BEST THIRDS ───────────────────────────────────────────────────────────
  const thirdsRows = THIRDS_SLOTS.map((slot, i) => [
    String(i + 1),
    data.bestThirds[i] ?? '—',
    slot.label,
    slot.matchId,
    slot.vsLabel,
  ]);

  drawTable(
    'BEST THIRD-PLACE TEAMS ADVANCING TO ROUND OF 32',
    [
      { label: '#',        w: 10, align: 'center' },
      { label: 'Team',     w: 62 },
      { label: 'Slot',     w: 26, align: 'center' },
      { label: 'Match',    w: 18, align: 'center' },
      { label: 'Opponent', w: TW - 116 },
    ],
    thirdsRows,
    null,
    C_SECTION_SM
  );

  // ── 3. KNOCKOUT ROUNDS ───────────────────────────────────────────────────────
  const r32m = getR32Matches(data.groupResults, data.bestThirds);
  const r16m = getR16Matches(data.r32Winners);
  const qfm  = getQFMatches(data.r16Winners);
  const sfm  = getSFMatches(data.qfWinners);
  const [finA, finB] = getFinalMatch(data.sfWinners);

  const koCols = [
    { label: 'Match', w: 16, align: 'center' as const },
    { label: 'Team A', w: 68 },
    { label: 'Team B', w: 68 },
    { label: '✓ Winner', w: TW - 152 },
  ];

  const koRows = (
    matches: [string|null, string|null][],
    winners: (string|null)[],
    ids: string[]
  ) => matches.map(([a, b], i) => [ids[i], a ?? '—', b ?? '—', winners[i] ?? '—']);

  drawTable('ROUND OF 32',    koCols, koRows(r32m, data.r32Winners, R32_IDS), 3, C_SECTION_SM);
  drawTable('ROUND OF 16',    koCols, koRows(r16m, data.r16Winners, R16_IDS), 3, C_SECTION_SM);
  drawTable('QUARTERFINALS',  koCols, koRows(qfm,  data.qfWinners,  QF_IDS),  3, C_SECTION_SM);
  drawTable('SEMIFINALS',     koCols, koRows(sfm,  data.sfWinners,  SF_IDS),  3, C_SECTION_SM);

  drawTable(
    'FINAL',
    koCols,
    [['M104', finA ?? '—', finB ?? '—', data.champion ?? '—']],
    3,
    C_HEADER_BG
  );

  // ── 4. CHAMPION BANNER ───────────────────────────────────────────────────────
  checkPage(28);
  y += 2;

  fill(...C_HEADER_BG);
  doc.rect(ML, y, TW, 26, 'F');

  // Decorative top accent line
  fill(...C_GOLD);
  doc.rect(ML, y, TW, 1.5, 'F');

  ink(...C_GOLD);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('WORLD CUP 2026 CHAMPION', PW / 2, y + 9, { align: 'center' });

  ink(...C_WHITE);
  doc.setFontSize(18);
  doc.text(data.champion ?? '—', PW / 2, y + 21, { align: 'center' });

  doc.save('WorldCup2026_Prediction.pdf');
}
