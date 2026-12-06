import { C, pencil } from './art.js';
import { day1 } from './examples.js';
import { inline } from './markdown.js';

const checklistRows = [
  '水素（内容は4つ）',
  '貴ガス（ノートに記載なし）',
  'ハロゲン（17族）（内容は6つ）',
  '酸素・硫黄（16族）（内容は5つ）',
  '窒素・リン（15族）（内容は5つ）',
  '炭素・ケイ素（14族）（内容は4つ）'
];

function foldedSheet() {
  return `<svg class="sheet-outline" viewBox="0 0 420 300" preserveAspectRatio="none" aria-hidden="true" focusable="false" stroke-linejoin="round">
    <path d="M0 0H398L420 22V300H0Z" fill="${C.shadow}" transform="translate(5 6)"/>
    <path d="M0 0H398L420 22V300H0Z" fill="${C.paper}" stroke="${C.ink}"/>
    <path d="M398 0L420 22H398Z" fill="${C.mint}" stroke="${C.ink}"/>
  </svg>`;
}

function pencilMark() {
  return `<svg class="sheet-circle" viewBox="0 0 29 28" role="img" aria-label="○" fill="none" stroke="${C.shu}" stroke-linecap="round">
    <path d="M6 8C10 2 23 1 25 11S22 24 14 25 1 20 3 13 9 3 15 3"/>
  </svg>`;
}

function checklistSheet() {
  const rows = checklistRows.map((row, i) =>
    `<li>${i === 0 ? pencilMark() : ''}${row}</li>`).join('');
  return `<strong class="sheet-title">点検項目</strong><ul class="sheet-items">${rows}</ul>`;
}

function drillSheet() {
  const [title, ...questions] = day1.split(/(?=^\d+\. \*\*)/m);
  const prompts = questions.filter(question => /^[45]\. /.test(question)).map(question => {
    const [head, ...lines] = question.split('\n▶︎')[0].trim().split(/\n+/);
    return `<div class="sheet-question"><div class="sheet-question-head">${inline(head)}</div>${lines.map(line =>
      `<div class="${line.startsWith('$$') ? 'sheet-equation' : 'sheet-instruction'}">${inline(line)}</div>`).join('')}</div>`;
  });
  return `<div class="sheet-title">${inline(title.trim())}</div>${prompts.join('')}`;
}

const missingNote = `<strong class="note-title">思い出せなかった数</strong>
  <div class="note-entry"><span>ハロゲン（17族）</span><b class="note-count">2つ</b></div>`;
const drillNote = `<strong class="note-title">間違えた問題</strong>
  <div class="note-entry"><span>検算で気づいた</span><b class="note-count">4番</b></div>
  <div class="note-entry"><span>答え合わせで気づいた</span><b class="note-count">5番</b></div>`;

export function renderStudyPapers() {
  for (const figure of document.querySelectorAll('[data-study-paper]')) {
    const isDrill = figure.dataset.studyPaper === 'drill';
    figure.setAttribute('aria-label', isDrill ? '計算ドリルと間違えた問題のメモ' : '点検表と、思い出せなかった数のメモ');
    figure.innerHTML = `<div class="study-sheet">${foldedSheet()}${isDrill ? drillSheet() : checklistSheet()}</div>
      <div class="study-note">${isDrill ? drillNote : missingNote}
        <svg class="note-pencil" viewBox="0 0 89 19" aria-hidden="true" focusable="false" fill="none" stroke="${C.ink}" stroke-linejoin="round">
          ${pencil(2, 9, 0)}
        </svg>
      </div>`;
  }
}
