const DATA = {
  start: {
    no: '00',
    season: 'AUTUMN / 00',
    name: '荣誉广场',
    point: 'HONOR PLAZA / 起点',
    hook: '先站一会儿。',
    copy: '在广场确认同行的人、集合点与今天的天气，再往向日葵或农场走。四季各两站，可以按自己的顺序走，也可以只走一段。',
    actions: ['看路线', '等同伴', '抬头看风车'],
    facts: [
      { label: '集合点', value: '广场中心', form: 'f-guide' },
      { label: '出发方向', value: '向日葵大田' },
      { label: '建议停留', value: '10 分钟' }
    ],
    safety: '团队到达后先在广场集合，沿步道进入向日葵大田或农场。'
  },
  'autumn-sunflower': {
    no: '05',
    season: 'AUTUMN / 05',
    name: '向日葵大田',
    point: 'SUNFLOWER FIELD / 大田',
    hook: '向日葵把头低下来的时候，秋天就到了。',
    copy: '看花盘、看种子、看蜜蜂怎么在花盘上停。花盘越重，头越低；这是秋天最诚实的方向。沿着田埂走，能从一排花盘看到成熟度的差别。',
    actions: ['看花盘朝向', '数一数种子', '听蜜蜂'],
    facts: [
      { label: '花期', value: '—', form: 'f-sunflower' },
      { label: '面积 / 株数', value: '—', form: 'f-sunflower' },
      { label: '开放时段 / 承载量', value: '—', form: 'f-hours' },
      { label: '讲解场次', value: '—', form: 'f-guide' }
    ],
    safety: '沿田埂行走；花盘留在茎上；蜜蜂活动区保持距离；花粉过敏者提前告知。'
  },
  'autumn-farm': {
    no: '06',
    season: 'AUTUMN / 06',
    name: '花溪农场',
    point: 'FARM / 花溪农场',
    hook: '把残花还给土，是下一次花开的开始。',
    copy: '看农场怎么把秸秆、残花和落叶变成堆肥；看种子怎么被收下来，等下一季。秋天不是收尾，是把下一年的花藏好。',
    actions: ['翻一翻堆肥', '认三种种子', '记一条秋收笔记'],
    facts: [
      { label: '农场面积', value: '—', form: 'f-farm' },
      { label: '工具 / 活动', value: '—', form: 'f-farm' },
      { label: '堆肥区边界', value: '—', form: 'f-harvest' },
      { label: '开放时段', value: '—', form: 'f-hours' }
    ],
    safety: '工具由带队老师统一取用；堆肥区不进入翻堆作业面；秸秆不露天焚烧；洗手后进食。'
  }
};

const PIN_LABELS = [
  ['start', '00', '荣誉广场'],
  ['autumn-sunflower', '05', '向日葵大田'],
  ['autumn-farm', '06', '花溪农场']
];
const STORAGE_KEY = 'autumn-notes-v1';
const FIELD_NAMES = ['hours', 'sunflower', 'farm', 'guide', 'harvest', 'photo', 'plan'];
const DOT_MAP = {
  'f-hours': 'hours',
  'f-sunflower': 'sunflower',
  'f-farm': 'farm',
  'f-guide': 'guide',
  'f-harvest': 'harvest',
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
  if (id === 'autumn-sunflower') links.push('<button type="button" data-camera="sunflower">看花盘</button>');
  if (id === 'autumn-farm') links.push('<button type="button" data-camera="farm">看农场</button>');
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
    if (camera.dataset.camera === 'sunflower' && window.garden) window.garden.focus('autumn-sunflower');
    if (camera.dataset.camera === 'farm' && window.garden) window.garden.focus('autumn-farm');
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
