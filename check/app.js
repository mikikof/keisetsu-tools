import { escape, inline, tex } from './markdown.js';
import * as ex from './examples.js';
import { renderHeroArt } from './art.js';
import { renderStudyPapers } from './papers.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function renderReply(md) {
  const out = [];
  let open = false;
  const close = () => { if (open) { out.push('</div></li>'); open = false; } };
  let listOpen = false;
  const openList = () => { if (!listOpen) { out.push('<ol class="reply-list">'); listOpen = true; } };
  const closeList = () => { close(); if (listOpen) { out.push('</ol>'); listOpen = false; } };
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const head = line.match(/^(\d+)\.\s+(.*)$/);
    if (head) {
      close(); openList();
      out.push(`<li class="reply-item" value="${head[1]}"><span class="reply-no">${head[1]}</span><div class="reply-body"><p class="reply-head">${inline(head[2])}</p>`);
      open = true; continue;
    }
    let html;
    if (/^\$\$.*\$\$$/.test(line)) html = tex(line.slice(2, -2), true);
    else if (line.startsWith('▶︎')) html = `<p class="reply-check">${inline(line)}</p>`;
    else if (line.startsWith('* ')) html = `<p class="reply-point">${inline(line.slice(2))}</p>`;
    else if (line.startsWith('※')) html = `<p class="reply-note">${inline(line)}</p>`;
    else html = `<p>${inline(line)}</p>`;
    if (open) out.push(html);
    else { closeList(); out.push(html); }
  }
  closeList();
  return out.join('');
}

function fill() {
  $$('[data-reply]').forEach(el => { el.innerHTML = renderReply(ex[el.dataset.reply]); });
  $$('[data-inline]').forEach(el => { el.innerHTML = inline(el.textContent); });
  const r = $('#refusal'); if (r) r.textContent = `「${ex.refusal}」`;
}

async function copy(text, status) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.append(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
  }
  if (status) {
    status.textContent = ok ? 'コピーしました。チャットに貼り付けて送ってください。' : 'コピーできませんでした。上の文を選択してコピーしてください。';
    clearTimeout(status._t); status._t = setTimeout(() => { status.textContent = ''; }, 6000);
  }
}

function hidePrompt(toc) {
  const lines = ex.promptHide.split('\n');
  const i = lines.findIndex(l => l.startsWith('目次：'));
  lines[i] = `目次：${toc.trim().replace(/\s*\n\s*/g, '／')}`;
  return lines.join('\n');
}

function drillPrompt(items) {
  const lines = ex.promptDrill.split('\n');
  const idx = lines.map((l, i) => l.startsWith('・') ? i : -1).filter(i => i >= 0);
  idx.forEach((li, k) => { const v = (items[k] ?? '').trim().replace(/^・/, ''); lines[li] = `・${v}`; });
  return lines.join('\n');
}
function defaultsFromPrompt() {
  const toc = ex.promptHide.split('\n').find(l => l.startsWith('目次：')).slice(3);
  const items = ex.promptDrill.split('\n').filter(l => l.startsWith('・')).map(l => l.slice(1));
  return { toc, items };
}

function setupKits() {
  const d = defaultsFromPrompt();
  const toc = $('#toc');
  const hideOut = $('#hide-prompt');
  if (toc && hideOut) {
    toc.value = d.toc;
    const upd = () => { hideOut.textContent = hidePrompt(toc.value); };
    toc.addEventListener('input', upd); upd();
    $('#hide-reset').addEventListener('click', () => { toc.value = d.toc; upd(); });
    $('#hide-copy').addEventListener('click', () => copy(hideOut.textContent, $('#hide-status')));
  }
  const miss = $$('.miss-input');
  const drillOut = $('#drill-prompt');
  if (miss.length && drillOut) {
    miss.forEach((m, k) => { m.value = d.items[k]; });
    const upd = () => { drillOut.textContent = drillPrompt(miss.map(m => m.value)); };
    miss.forEach(m => m.addEventListener('input', upd)); upd();
    $('#drill-reset').addEventListener('click', () => { miss.forEach((m, k) => { m.value = d.items[k]; }); upd(); });
    $('#drill-copy').addEventListener('click', () => copy(drillOut.textContent, $('#drill-status')));
  }
}

const KEY = 'keisetsu-saigo-check-v1';
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const save = rows => { try { localStorage.setItem(KEY, JSON.stringify(rows)); return true; } catch { return false; } };
const nums = s => [...new Set((String(s).normalize('NFKC').match(/\d+/g) ?? []).map(Number))].sort((a, b) => a - b);
const today = () => { const d = new Date(); const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const jpDate = iso => { const [, m, d] = iso.split('-').map(Number); return `${m}月${d}日`; };

function morningText(row) {
  if (!row) return '今日の分。';
  const all = [...new Set([...row.kensan, ...row.kotae])].sort((a, b) => a - b);
  return all.length ? `今日の分。昨日の×は${all.join('と')}でした。` : '今日の分。';
}

function renderLog() {
  const rows = load().sort((a, b) => b.date.localeCompare(a.date));
  const body = $('#log-body');
  const empty = $('#log-empty');
  body.innerHTML = rows.map(r => `<tr><th scope="row">${escape(jpDate(r.date))}</th><td>${r.kensan.length ? escape(r.kensan.join('・')) : '<span class="none">なし</span>'}<span class="count">${r.kensan.length}問</span></td><td class="col-later">${r.kotae.length ? escape(r.kotae.join('・')) : '<span class="none">なし</span>'}<span class="count">${r.kotae.length}問</span></td></tr>`).join('');
  empty.hidden = rows.length > 0;
  $('#log-table').hidden = rows.length === 0;
  $('#morning-text').textContent = morningText(rows[0]);
  $('#morning-from').textContent = rows[0] ? `${jpDate(rows[0].date)}の記録から` : '';
  $('#log-clear').hidden = rows.length === 0;
}

function setupLog() {
  if (!$('#log-form')) return;
  $('#log-date').value = today();
  $('#log-form').addEventListener('submit', e => {
    e.preventDefault();
    const date = $('#log-date').value || today();
    const row = { date, kensan: nums($('#log-kensan').value), kotae: nums($('#log-kotae').value) };
    const rows = load().filter(r => r.date !== date);
    rows.push(row);
    const ok = save(rows);
    $('#log-status').textContent = ok ? `${jpDate(date)}のミスを記録しました。` : 'このブラウザでは記録を残せませんでした。';
    $('#log-kensan').value = ''; $('#log-kotae').value = '';
    renderLog();
  });
  $('#morning-copy').addEventListener('click', () => copy($('#morning-text').textContent, $('#morning-status')));
  const clear = $('#log-clear');
  clear.addEventListener('click', () => {
    if (clear.dataset.armed !== '1') {
      clear.dataset.armed = '1'; clear.textContent = 'もう一度押すと、記録がすべて消えます';
      clearTimeout(clear._t); clear._t = setTimeout(() => { clear.dataset.armed = ''; clear.textContent = '記録をすべて消す'; }, 5000);
      return;
    }
    clear.dataset.armed = ''; clear.textContent = '記録をすべて消す';
    save([]); $('#log-status').textContent = '記録を消しました。'; renderLog();
  });
  renderLog();
}

fill();
renderHeroArt();
renderStudyPapers();
setupKits();
setupLog();
