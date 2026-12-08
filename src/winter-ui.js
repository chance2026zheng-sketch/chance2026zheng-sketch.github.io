const DATA = {
  start: {
    no: '00',
    season: 'WINTER / 00',
    name: '荣誉广场',
    point: 'HONOR PLAZA / 起点',
    hook: '先站一会儿。',
    copy: '在广场确认同行的人、集合点与今天的天气，再往温室或工坊走。四季各两站，可以按自己的顺序走，也可以只走一段。',
    actions: ['看路线', '等同伴', '确认保暖'],
    facts: [
      { label: '集合点', value: '广场中心', form: 'f-guide' },
      { label: '出发方向', value: '温室花事' },
      { label: '建议停留', value: '10 分钟' }
    ],
    safety: '团队到达后先在广场集合，沿步道进入温室或工坊。'
  },
  'winter-greenhouse': {
    no: '07',
    season: 'WINTER / 07',
    name: '温室花事',
    point: 'WINTER GREENHOUSE / 温室区',
    hook: '冬天把花园收进温室。',
    copy: '温室里看三角梅的催花与整形：控水、补光、修剪，让它在年宵前把颜色准备好。红、粉两色分开摆，方便比较苞片与花的关系。',
    actions: ['找一片苞片', '比较红与粉', '看一根枝条怎么被绑上架'],
    facts: [
      { label: '开放时段 / 承载量', value: '—', form: 'f-hours' },
      { label: '温室温度', value: '—', form: 'f-greenhouse' },
      { label: '三角梅品种 / 数量', value: '—', form: 'f-bougainvillea' },
      { label: '讲解场次', value: '—', form: 'f-guide' }
    ],
    safety: '温室地面湿滑，沿参观线行走；枝条有刺，保持距离；进入操作区由园区安排。'
  },
  'winter-workshop': {
    no: '08',
    season: 'WINTER / 08',
    name: '冬季工坊',
    point: 'WINTER WORKSHOP / 工坊',
    hook: '修剪、换盆、写标签，冬天的手上有活。',
    copy: '在工坊里看三角梅怎么修剪、换盆、做品种标签；把一根枝条变成明年的一盆花。',
    actions: ['看一根枝条', '认三种盆', '写一张品种标签'],
    facts: [
      { label: '工坊面积', value: '—', form: 'f-workshop' },
      { label: '工具数量', value: '—', form: 'f-workshop' },
      { label: '活动场次', value: '—', form: 'f-workshop' },
      { label: '开放时段', value: '—', form: 'f-hours' }
    ],
    safety: '工具由带队老师统一取用；修枝剪不对人；洗手后进食；棚内取暖设备保持距离。'
  }
};

const PIN_LABELS = [
  ['start', '00', '荣誉广场'],
  ['winter-greenhouse', '07', '温室花事'],
  ['winter-workshop', '08', '冬季工坊']
];
const STORAGE_KEY = 'winter-notes-v1';
const FIELD_NAMES = ['hours', 'greenhouse', 'bougainvillea', 'guide', 'workshop', 'photo', 'plan'];
const DOT_MAP = {
  'f-hours': 'hours',
  'f-greenhouse': 'greenhouse',
  'f-bougainvillea': 'bougainvillea',
  'f-guide': 'guide',
  'f-workshop': 'workshop',
  'f-photo': 'photo',
  'f-plan': 'plan'
};

const panel = document.getElementById('panel');
const panelClose = document.getElementById('panelClose');
const toastEl = document.getElementById('toast');
const form = document.getElementById('notesForm');
const saveState = document.getElementById('saveState');
const pinLabels = document.getElementById('pinLabels');
pinLabels.innerHTML = PIN_LABELS.map(([id, no, name]) =>
  `<button class="pin-label" type="button" data-station="${id}"><b>${no}</b><span>${name}</span></button>`
).join('');
const pinEls = [...pinLabels.querySelectorAll('.pin-label')];
let toastTimer = null;

window.onGardenPins = items => {
  for (const item of items) {
    const el = pinEls.find(x => x.dataset.station === item.id);
    if (!el) continue;
    if (!item.visible) { el.style.display = 'none'; continue; }
    el.style.display = '';
    el.style.transform = `translate(${item.x}px, ${item.y}px) translate(-50%, -100%)`;
  }
};

function loadNotes() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { return {}; }
}
function saveNotes() {
  const data = {};
  FIELD_NAMES.forEach(name => {
    const el = form.elements[name];
    data[name] = el ? el.value.trim() : '';
  });
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  return data;
}
function applyDots() {
  const data = loadNotes();
  document.querySelectorAll('.q-dot').forEach(dot => {
    const key = DOT_MAP[dot.dataset.form];
    dot.classList.toggle('is-filled', Boolean(key && data[key]));
  });
}
function applyNotesToForm() {
  const data = loadNotes();
  FIELD_NAMES.forEach(name => {
    const el = form.elements[name];
    if (el && data[name]) el.value = data[name];
  });
  if (Object.values(data).some(Boolean)) saveState.textContent = '已保存到本机';
  applyDots();
}
function toast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
}
function dotHTML(formId) {
  return `<button class="q-dot" type="button" data-form="${formId}" aria-label="补充这一项信息" title="补充这一项信息"></button>`;
}
function renderPanel(id) {
  const data = DATA[id];
  if (!data) return;
  document.getElementById('pEyebrow').textContent = data.season;
  document.getElementById('pNo').textContent = data.no;
  document.getElementById('pName').textContent = data.name;
  document.getElementById('pPoint').textContent = data.point;
  document.getElementById('pHook').textContent = data.hook;
  document.getElementById('pCopy').textContent = data.copy;
  document.getElementById('pActions').innerHTML = data.actions.map(a => `<span>${a}</span>`).join('');
  document.getElementById('pFacts').innerHTML = data.facts.map(f => `
    <div class="fact">
      <dt>${f.label}</dt>
      <dd>${f.value}${f.form ? dotHTML(f.form) : ''}</dd>
    </div>`).join('');
  pinEls.forEach(el => el.classList.toggle('is-active', el.dataset.station === id));
  document.getElementById('pStations').innerHTML = PIN_LABELS.map(([sid, no, name]) =>
    `<button type="button" data-station="${sid}" class="${sid === id ? 'is-active' : ''}"><b>${no}</b><span>${name}</span></button>`
  ).join('');
  document.getElementById('pSafety').innerHTML = `<b>安全 / SAFETY</b>${data.safety}`;
  const links = [];
  if (id === 'winter-greenhouse') links.push('<button type="button" data-camera="greenhouse">看温室</button>');
  if (id === 'winter-workshop') links.push('<button type="button" data-camera="workshop">看工坊</button>');
  links.push('<button type="button" data-camera="reset">回到全园</button>');
  document.getElementById('pLinks').innerHTML = links.join('');
  window.garden?.suspendZoom?.(5000);
  panel.classList.add('is-open');
  panel.setAttribute('aria-hidden', 'false');
  document.body.classList.add('panel-open');
  applyDots();
  panel.scrollTop = 0;
  panelClose.focus({ preventScroll: true });
}
function closePanel(reset = true) {
  panel.classList.remove('is-open');
  panel.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('panel-open');
  document.body.classList.remove('is-viewing');
  window.garden?.resumeZoom?.();
  if (reset && window.garden) window.garden.reset();
}
function selectStation(id) {
  if (window.garden) window.garden.select(id);
  else renderPanel(id);
}
function jumpToNotes(id) {
  closePanel(false);
  document.getElementById('notes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const row = document.getElementById(id);
  if (!row) return;
  row.classList.add('is-target');
  const input = row.querySelector('input,textarea');
  setTimeout(() => { if (input) input.focus({ preventScroll: true }); }, 520);
  setTimeout(() => row.classList.remove('is-target'), 2800);
}

document.addEventListener('click', e => {
  const station = e.target.closest('[data-station]');
  if (station) { e.preventDefault(); selectStation(station.dataset.station); return; }
  if (e.target.closest('[data-reset]')) { closePanel(false); if (window.garden) window.garden.reset(); return; }
  const camera = e.target.closest('[data-camera]');
  if (camera) {
    if (camera.dataset.camera === 'greenhouse' && window.garden) window.garden.focus('winter-greenhouse');
    if (camera.dataset.camera === 'workshop' && window.garden) window.garden.focus('winter-workshop');
    if (camera.dataset.camera === 'reset' && window.garden) window.garden.reset();
    return;
  }
  if (e.target.closest('[data-notes]')) {
    closePanel(false);
    document.getElementById('notes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const dot = e.target.closest('.q-dot');
  if (dot) { e.preventDefault(); jumpToNotes('row-' + dot.dataset.form); }
});

panelClose.addEventListener('click', () => closePanel(true));
document.querySelector('.notes-link')?.addEventListener('click', () => closePanel(true));
document.querySelector('.brand')?.addEventListener('click', () => closePanel(true));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel(true);
});

window.onGardenSelect = id => renderPanel(id);
applyNotesToForm();
form.addEventListener('input', () => { saveState.textContent = '有修改，尚未保存'; });
document.getElementById('saveNotes').addEventListener('click', () => {
  const data = saveNotes();
  const now = new Date();
  saveState.textContent = `已保存 · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  applyDots();
  const count = Object.values(data).filter(Boolean).length;
  toast(`已保存到本机：${count} 项补充`);
});

const initialStation = new URLSearchParams(location.search).get('station');
if (initialStation && DATA[initialStation]) setTimeout(() => selectStation(initialStation), 900);

const notesSection = document.getElementById('notes');
if (notesSection && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    document.body.classList.toggle('at-notes', entries.some(e => e.isIntersecting));
  }, { threshold: 0.12 });
  observer.observe(notesSection);
}
if (location.hash === '#notes') {
  setTimeout(() => document.getElementById('notes')?.scrollIntoView({ block: 'start' }), 200);
}

document.querySelectorAll('a.season[href]').forEach(link => {
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(() => { location.href = link.href; }, 280);
  });
});
