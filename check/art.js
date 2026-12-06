export const C = {
  ink: '#152b37', green: '#22645b', shu: '#c4553a',
  mint: '#e3ede7', paper: '#ffffff', shadow: '#dbe3dd',
  rule: '#c3d0c8', row: '#9aaca3', row2: '#5b6f68'
};

const FONT = "'Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic','Noto Sans JP',sans-serif";

function root(viewBox, classes, body, label = '') {
  const accessibility = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="art ${classes}" viewBox="${viewBox}" ${accessibility} focusable="false"
    fill="none" stroke="${C.ink}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

function text(x, y, value, size, weight = 600, color = C.ink) {
  return `<text x="${x}" y="${y}" fill="${color}" stroke="none" font-family="${FONT}" font-size="${size}" font-weight="${weight}">${value}</text>`;
}

function box(x, y, width, height, radius = 0) {
  return `<rect x="${x + 6}" y="${y + 7}" width="${width}" height="${height}" rx="${radius}" fill="${C.shadow}" stroke="none"/>
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${C.paper}"/>`;
}

function sheet(x, y, width, height, fold = 16) {
  const corner = x + width - fold;
  const edge = x + width;
  const outline = `M${x} ${y}H${corner}L${edge} ${y + fold}V${y + height}H${x}Z`;
  return `<path d="${outline}" transform="translate(6 7)" fill="${C.shadow}" stroke="none"/>
    <path d="${outline}" fill="${C.paper}"/><path d="M${corner} ${y}v${fold}h${fold}" fill="${C.mint}"/>`;
}

function rows(x, y, widths, gap = 12) {
  return widths.map((width, i) => `<path d="M${x} ${y + i * gap}h${width}" stroke="${C.row}" class="t"/>`).join('');
}

function circleMark(cx, cy, rx, ry) {
  const points = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const angle = (196 + 388 * t) * Math.PI / 180;
    const scale = 1 + 0.035 * Math.sin(t * Math.PI * 3) + 0.07 * t;
    points.push(`${(cx + rx * scale * Math.cos(angle)).toFixed(1)} ${(cy + ry * scale * Math.sin(angle)).toFixed(1)}`);
  }
  return `<path d="M${points.join('L')}" stroke="${C.shu}" class="mk"/>`;
}

export function pencil(x, y, angle) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="M0 0L14 -6V6Z" fill="${C.paper}"/>
    <path d="M0 0L5 -2.15V2.15Z" fill="${C.ink}" stroke="none"/>
    <rect x="14" y="-6" width="52" height="12" fill="${C.green}"/>
    <rect x="66" y="-6" width="8" height="12" fill="${C.mint}"/>
    <rect x="74" y="-6" width="9" height="12" rx="2" fill="${C.paper}"/>
  </g>`;
}

function sourceNotebook() {
  return `${sheet(0, 0, 158, 113)}
    <path d="M8 0v113" stroke="${C.green}" class="m"/>
    ${text(18, 32, '自分のノート', 16, 800, C.green)}
    ${text(18, 58, '化学（無機物質）', 14)}
    ${rows(18, 77, [110, 89], 13)}`;
}

function calculationNote() {
  const topics = ['展開・因数分解', '三角関数', '定積分'];
  const items = topics.map((topic, i) => {
    const y = 49 + 21 * i;
    return `<circle cx="15" cy="${y - 5}" r="2.2" fill="${C.ink}" stroke="none"/>${text(24, y, topic, 14)}`;
  }).join('');
  return `${box(0, 0, 156, 102)}
    ${text(12, 24, 'ミスしやすい計算', 15, 800, C.green)}
    <path d="M11 32h134" stroke="${C.rule}" class="t"/>${items}`;
}

function stageMemo() {
  const notebook = sourceNotebook();
  const calculations = calculationNote();
  const label = '化学（無機物質）のノート。ミスしやすい計算として、展開・因数分解、三角関数、定積分の3つをメモしてある。';
  return root('0 0 220 220', 'art-stage art-stage--memo art-stage--square', `
    <g transform="translate(14 19) rotate(-4 79 57)">${notebook}</g>
    <g transform="translate(41 101) rotate(3 78 51)">${calculations}</g>
    ${pencil(171, 92, -66)}`, label)
    + root('0 0 320 166', 'art-stage art-stage--memo art-stage--wide', `
    <g transform="translate(12 16) rotate(-3 79 57)">${notebook}</g>
    <g transform="translate(148 51) rotate(2 78 51)">${calculations}</g>
    ${pencil(211, 38, -14)}`, label);
}

function screen(x, y, width, height) {
  const right = x + width;
  return `${box(x, y, width, height, 8)}
    <path d="M${x} ${y + 28}h${width}"/>
    <circle cx="${x + 14}" cy="${y + 14}" r="3" fill="${C.green}" stroke="none"/>
    <circle cx="${x + 25}" cy="${y + 14}" r="3" fill="${C.row}" stroke="none"/>
    ${text(right - 48, y + 20, 'AI', 16, 800, C.green)}
    <g transform="translate(${right - 17} ${y + 13})">
      <path d="M-4 1v-4a4 4 0 0 1 8 0v4" stroke="${C.green}" class="m"/>
      <rect x="-6.5" width="13" height="9" rx="1.5" fill="${C.green}" stroke="none"/>
    </g>`;
}

function replyPanel(x, y, width, height, body) {
  return `<g transform="translate(${x} ${y})">
    <rect width="${width}" height="${height}" rx="3" fill="${C.paper}" stroke="${C.rule}" class="t"/>
    ${body}
  </g>`;
}

function stageChat() {
  const heading = '点検項目';
  const item = 'ハロゲン（17族）';
  const count = '（内容は6つ）';
  const checklist = text(9, 18, heading, 14.5, 800)
    + text(9, 39, item, 14) + text(9, 58, count, 14);
  const problem = '4. 三角関数（加法定理）';
  const question = '次の値を求めよ．';
  const expression = 'sin 105° − cos 105°';
  const label = '点検表のハロゲンの欄には「内容は6つ」とある。ドリルの第4問は、加法定理を使って sin 105° − cos 105° を求める問題。';
  return root('0 0 220 220', 'art-stage art-stage--chat art-stage--square', `
    ${screen(10, 14, 196, 190)}
    ${replyPanel(18, 49, 180, 66, checklist)}
    ${replyPanel(18, 122, 180, 74,
      text(9, 19, problem, 14, 800) + text(9, 42, question, 14) + text(9, 63, expression, 15))}
    `, label)
    + root('0 0 320 200', 'art-stage art-stage--chat art-stage--wide', `
    ${screen(9, 10, 296, 176)}
    ${replyPanel(20, 47, 274, 50,
      text(12, 19, heading, 15, 800) + text(12, 40, item + count, 15))}
    ${replyPanel(20, 105, 274, 73,
      text(12, 19, problem, 15, 800) + text(12, 41, question, 15) + text(12, 63, expression, 16))}
    `, label);
}

function stagePaper() {
  return root('0 0 310 262', 'art-stage art-stage--paper', `
    <g transform="rotate(3 121 93)">
      ${sheet(18, 15, 206, 162)}
      ${text(35, 45, '点検表', 18, 800)}
      <path d="M35 55H205" class="m"/>
      ${text(39, 84, '水素', 16)}
      ${circleMark(56, 78, 23, 13)}
      ${text(35, 114, 'ハロゲン（17族）', 16)}
      ${text(122, 139, 'あと2つ', 16, 750, C.shu)}
    </g>
    <g transform="rotate(-3 166 198)">
      ${box(45, 147, 250, 98)}
      <rect x="45" y="147" width="7" height="98" fill="${C.green}"/>
      ${text(63, 172, '間違えた問題', 16, 800, C.green)}
      ${text(63, 199, '検算で気づいた', 14.5)}
      ${text(250, 200, '4番', 17, 750, C.shu)}
      <path d="M63 209H281" stroke="${C.rule}" class="t"/>
      ${text(63, 232, '答え合わせで気づいた', 14.5)}
      ${text(250, 233, '5番', 17, 750, C.shu)}
    </g>`, '水素は全部言えたので○。ハロゲンはあと2つ。計算では、4番のミスに検算で気づき、5番のミスには答え合わせで気づいた。');
}

function arrows() {
  return root('0 0 56 40', 'art-arrow art-arrow--right', `<path d="M6 20H48m-10-9 10 9-10 9" stroke="${C.green}"/>`)
    + root('0 0 40 36', 'art-arrow art-arrow--down', `<path d="M20 4V30m-9-9 9 9 9-9" stroke="${C.green}"/>`);
}

function checklistCard() {
  return root('0 0 240 150', 'art-subject', `
    <g transform="rotate(-5 82 76)">
      ${box(21, 17, 124, 111, 2)}
      <rect x="21" y="17" width="11" height="111" fill="${C.mint}"/>
      <path d="M44 36h40" stroke="${C.green}" class="m"/>
      ${rows(44, 53, [84, 65, 72, 54, 77], 13)}
    </g>
    <g transform="rotate(3 158 84)">
      ${sheet(100, 29, 111, 103, 14)}
      <path d="M113 45h40" stroke="${C.green}" class="m"/>
      <path d="M112 55h85m-85 22h85m-85 22h85m-18-44v65" stroke="${C.rule}" class="t"/>
      ${rows(116, 67, [38, 48, 41], 22)}
      ${rows(187, 67, [5, 5, 5], 22)}
      ${circleMark(135, 67, 24, 8)}
    </g>`);
}

function drillCard() {
  const minuteTicks = Array.from({ length: 12 }, (_, i) =>
    `<path d="M0 -31v${i % 3 === 0 ? 6 : 3}" transform="rotate(${30 * i})" class="t"/>`).join('');
  return root('0 0 240 150', 'art-subject', `
    <g transform="rotate(4 154 78)">
      ${sheet(87, 15, 122, 117, 15)}
      <path d="M102 34h45" stroke="${C.green}" class="m"/>
      ${rows(102, 52, [78, 56, 68, 76], 17)}
      <path d="M164 77l9 10m0-11-9 11" stroke="${C.shu}" class="mk"/>
    </g>
    <g transform="translate(65 81) rotate(-5)">
      <circle cx="5" cy="6" r="38" fill="${C.shadow}" stroke="none"/>
      <circle r="38" fill="${C.paper}"/>
      <path d="M0 0V-31a31 31 0 0 1 26.85 15.5Z" fill="${C.mint}" stroke="none"/>
      ${minuteTicks}
      <path d="M0 -24V0l21-12" stroke="${C.green}"/>
      <circle r="3" fill="${C.ink}" stroke="none"/>
    </g>
    ${pencil(151, 133, -23)}`);
}

export function renderHeroArt() {
  const stages = { memo: stageMemo, chat: stageChat, paper: stagePaper };
  const cards = { checklist: checklistCard, drill: drillCard };
  document.querySelectorAll('[data-stage]').forEach(el => { el.innerHTML = stages[el.dataset.stage](); });
  document.querySelectorAll('[data-arrow]').forEach(el => { el.innerHTML = arrows(); });
  document.querySelectorAll('[data-card-art]').forEach(el => { el.innerHTML = cards[el.dataset.cardArt](); });
}
