const DATA = {
  start: {
    no: '00',
    season: 'SPRING / 00',
    name: '荣誉广场',
    point: 'HONOR PLAZA / 起点',
    hook: '先站一会儿。',
    copy: '在广场确认同行的人、集合点与今天的天气，再往花田走。四季各两站，可以按自己的顺序走，也可以只走一段。',
    actions: ['看路线', '等同伴', '抬头看风车'],
    facts: [
      { label: '集合点', value: '广场中心', form: 'f-guide' },
      { label: '出发方向', value: '郁金香花田' },
      { label: '建议停留', value: '10 分钟' }
    ],
    safety: '团队到达后先在广场集合，沿步道进入花田。'
  },
  'spring-tulip': {
    no: '01',
    season: 'SPRING / 01',
    name: '郁金香花田',
    point: 'TULIP FIELD / 花田区',
    hook: '先慢下来，找一朵还没开的花苞。',
    copy: '蹲下来，找一朵还没开的花苞。早、中、晚花品种把春天排成一条长线：有的已经盛花，有的还在等。沿着安全步道慢慢走，你能同时看见花苞、盛花和开始谢的花。',
    actions: ['找三种状态：花苞、盛花、将谢', '数一数眼前有几种颜色', '把问题写进任务卡'],
    facts: [
      { label: '花期', value: '约 3 月中旬 — 4 月初', form: 'f-bloom' },
      { label: '品种数 / 面积', value: '—', form: 'f-variety' },
      { label: '开放时段 / 承载量', value: '—', form: 'f-hours' },
      { label: '讲解场次', value: '—', form: 'f-guide' }
    ],
    safety: '沿安全步道行走；进入花田由园区安排；花朵留在枝头；花粉过敏者提前告知。'
  },
  'spring-cherry': {
    no: '02',
    season: 'SPRING / 02',
    name: '樱花溪',
    point: 'CHERRY STREAM / 水岸',
    hook: '樱花落在水面上，慢一点才看得见。',
    copy: '站在溪边，先看水，再看花枝。花瓣顺水走，倒影比花更安静。沿水岸走一段，找一处可以停下来的石头或长椅。',
    actions: ['看花瓣怎么顺水走', '找一处倒影', '听水声十秒'],
    facts: [
      { label: '樱花花期', value: '3 月中下旬', form: 'f-bloom' },
      { label: '水岸长度', value: '—', form: 'f-cherry' },
      { label: '临水边界', value: '—', form: 'f-cherry' },
      { label: '开放时段', value: '—', form: 'f-hours' }
    ],
    safety: '临水段由成人陪同；沿步道行走；水岸留出一臂距离；雨后石阶按园区开放状态通行。'
  }
};

const STORAGE_KEY = 'spring-notes-v1';
const PIN_LABELS = [
  ['start', '00', '荣誉广场'],
  ['spring-tulip', '01', '郁金香花田'],
  ['spring-cherry', '02', '樱花溪']
];
const pinLabels = document.getElementById('pinLabels');
pinLabels.innerHTML = PIN_LABELS.map(([id, no, name]) =>
  `<button class="pin-label" type="button" data-station="${id}"><b>${no}</b><span>${name}</span></button>`
).join('');
const pinEls = [...pinLabels.querySelectorAll('.pin-label')];

window.onGardenPins = items => {
  for (const item of items) {
    const el = pinEls.find(x => x.dataset.station === item.id);
    if (!el) continue;
    if (!item.visible) {
      el.style.display = 'none';
      continue;
    }
    el.style.display = '';
    el.style.transform = `translate(${item.x}px, ${item.y}px) translate(-50%, -100%)`;
  }
};
const panel = document.getElementById('panel');
const panelClose = document.getElementById('panelClose');
const toastEl = document.getElementById('toast');
const form = document.getElementById('notesForm');
const saveState = document.getElementById('saveState');

let activeStation = null;
let toastTimer = null;

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch (e) {
    return {};
  }
}

function saveNotes() {
  const data = {};
  ['bloom', 'variety', 'hours', 'guide', 'cherry', 'photo', 'plan'].forEach(name => {
    const el = form.elements[name];
    data[name] = el ? el.value.trim() : '';
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {}
  return data;
}

function applyNotesToForm() {
  const data = loadNotes();
  ['bloom', 'variety', 'hours', 'guide', 'cherry', 'photo', 'plan'].forEach(name => {
    const el = form.elements[name];
    if (el && data[name]) el.value = data[name];
  });
  if (Object.values(data).some(Boolean)) {
    saveState.textContent = '已保存到本机';
  }
  applyDots();
}

function applyDots() {
  const data = loadNotes();
  const map = { 'f-bloom': 'bloom', 'f-variety': 'variety', 'f-hours': 'hours', 'f-guide': 'guide', 'f-cherry': 'cherry', 'f-photo': 'photo', 'f-plan': 'plan' };
  document.querySelectorAll('.q-dot').forEach(dot => {
    const key = map[dot.dataset.form];
    dot.classList.toggle('is-filled', Boolean(key && data[key]));
  });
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
  activeStation = id;
  document.body.classList.remove('view-top');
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
  if (id === 'spring-tulip') links.push('<button type="button" data-camera="top">俯视花坛</button>');
  if (id === 'spring-cherry') links.push('<button type="button" data-camera="cherry">看水岸</button>');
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
  document.body.classList.remove('view-top');
  activeStation = null;
  if (reset && window.garden) window.garden.reset();
}

function showTop() {
  closePanel(false);
  document.body.classList.add('view-top');
  if (window.garden) window.garden.top();
}

function backToField() {
  document.body.classList.remove('view-top');
  if (window.garden) window.garden.focus('spring-tulip');
  renderPanel('spring-tulip');
}

function jumpToNotes(id) {
  closePanel(false);
  const notes = document.getElementById('notes');
  if (notes) notes.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const row = document.getElementById(id);
  if (!row) return;
  row.classList.add('is-target');
  const input = row.querySelector('input,textarea');
  setTimeout(() => {
    if (input) input.focus({ preventScroll: true });
  }, 520);
  setTimeout(() => row.classList.remove('is-target'), 2800);
}

function selectStation(id) {
  if (window.garden) window.garden.select(id);
  else renderPanel(id);
}

document.addEventListener('click', e => {
  const station = e.target.closest('[data-station]');
  if (station) {
    e.preventDefault();
    selectStation(station.dataset.station);
    return;
  }
  const reset = e.target.closest('[data-reset]');
  if (reset) {
    closePanel(false);
    if (window.garden) window.garden.reset();
    return;
  }
  const camera = e.target.closest('[data-camera]');
  if (camera) {
    if (camera.dataset.camera === 'top') showTop();
    if (camera.dataset.camera === 'cherry' && window.garden) window.garden.focus('spring-cherry');
    if (camera.dataset.camera === 'reset' && window.garden) window.garden.reset();
    return;
  }
  if (e.target.closest('[data-top-back]')) {
    backToField();
    return;
  }
  if (e.target.closest('[data-notes]')) {
    closePanel(false);
    document.getElementById('notes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const dot = e.target.closest('.q-dot');
  if (dot) {
    e.preventDefault();
    jumpToNotes('row-' + dot.dataset.form);
  }
});

panelClose.addEventListener('click', () => closePanel(true));
document.querySelector('.notes-link')?.addEventListener('click', () => closePanel(true));
document.querySelector('.brand')?.addEventListener('click', () => closePanel(true));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel(true);
});

// scene will call this after a pin click
window.onGardenSelect = id => renderPanel(id);

// notes
applyNotesToForm();
form.addEventListener('input', () => {
  saveState.textContent = '有修改，尚未保存';
});
document.getElementById('saveNotes').addEventListener('click', () => {
  const data = saveNotes();
  const now = new Date();
  saveState.textContent = `已保存 · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  applyDots();
  const count = Object.values(data).filter(Boolean).length;
  toast(`已保存到本机：${count} 项补充`);
});

// soft page transition between seasons
document.querySelectorAll('a.season[href]').forEach(link => {
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(() => { location.href = link.href; }, 280);
  });
});

// hide the in-scene index once the notes section reaches the viewport
const notesSection = document.getElementById('notes');
if (notesSection && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    document.body.classList.toggle('at-notes', entries.some(e => e.isIntersecting));
  }, { threshold: 0.12 });
  observer.observe(notesSection);
}

// shareable station link: /?station=spring-tulip
const initialStation = new URLSearchParams(location.search).get('station');
if (initialStation && DATA[initialStation]) {
  setTimeout(() => selectStation(initialStation), 900);
}

// if the page is opened with #notes, make sure the fixed header does not cover it
if (location.hash === '#notes') {
  setTimeout(() => document.getElementById('notes')?.scrollIntoView({ block: 'start' }), 200);
}
