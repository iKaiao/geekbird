import { readLatest, readSettings, updateSettings, publish } from './settings.js?v=moon1';

const $ = selector => document.querySelector(selector);
const form = $('#settings');
const controls = form.elements;
const dialog = $('#confirm');
const status = $('#status');
const error = $('#error');
const system = matchMedia('(prefers-color-scheme: dark)');
const labels = {
  defaultTheme: '默认外观', announcement: '公告',
  bookingOpen: '预约开关', bookingUrl: '预约地址',
  feedbackOpen: '反馈开关', feedbackUrl: '反馈地址', emergencyQQ: '联系 QQ',
};
const trusted = location.protocol === 'https:' && window.top === window.self &&
  (['www.geekbird.org', 'geekbird.org'].includes(location.hostname) ||
   (location.hostname === 'ikaiao.github.io' && location.pathname.startsWith('/geekbird/admin/')));
let initial;
let pending;
let dirty = false;
let saving = false;

function message(text, failed = false) {
  status.textContent = text;
  status.dataset.error = String(failed);
}

function values() {
  const data = {};
  for (const name of Object.keys(labels)) {
    const field = controls.namedItem(name);
    data[name] = name.endsWith('Open') ? field.checked : field.value.trim();
  }
  return data;
}

function changes(data) {
  return Object.keys(labels).filter(key => data[key] !== initial.values[key]);
}

function render() {
  const data = values();
  dirty = changes(data).length > 0;
  $('#review').disabled = $('#undo').disabled = !dirty;
  const dark = data.defaultTheme === 'system' ? system.matches : data.defaultTheme === 'dark';
  $('.mini-hero').dataset.theme = dark ? 'dark' : 'light';
  $('#mode-label').textContent = dark ? '夜间模式' : '浅色模式';
  $('#preview-notice').textContent = data.announcement;
  $('#preview-notice').hidden = !data.announcement;
  $('#counter').textContent = $('#announcement').value.length + ' / 120';
  $('#preview-qq').textContent = data.emergencyQQ || '未公布';
  for (const key of ['booking', 'feedback']) {
    const open = data[key + 'Open'];
    const field = $('#' + key);
    field.required = open;
    const entry = $('#preview-' + key);
    entry.dataset.active = String(open && field.validity.valid);
    entry.textContent = !open ? '已暂停' : field.validity.valid ? '开放中' : '待填写';
  }
}

function restore() {
  for (const [key, value] of Object.entries(initial.values)) {
    const field = controls.namedItem(key);
    if (typeof value === 'boolean') field.checked = value;
    else field.value = value;
  }
  render();
  message('已读取当前配置');
}

async function load() {
  if (dirty && !confirm('重新读取将放弃当前修改，是否继续？')) return;
  $('#fields').disabled = $('#reload').disabled = $('#review').disabled = $('#undo').disabled = true;
  $('#commit').hidden = true;
  message('正在读取设置…');
  try {
    let fromSite = false;
    try {
      initial = await readLatest();
    } catch {
      const response = await fetch('../config.js', { cache: 'no-store' });
      if (!response.ok) throw new Error('配置读取失败，请重新读取。');
      const source = await response.text();
      initial = { source, values: readSettings(source) };
      fromSite = true;
    }
    $('#fields').disabled = false;
    restore();
    if (fromSite) message('已读取网站发布版');
  } catch {
    message('读取失败，请检查网络后重试。', true);
  } finally {
    $('#reload').disabled = false;
  }
}

form.addEventListener('input', () => {
  render();
  message(dirty ? '有未发布的修改' : '与原设置一致');
});
$('#reload').addEventListener('click', load);
$('#undo').addEventListener('click', restore);
system.addEventListener?.('change', () => { if (initial) render(); });
window.addEventListener('beforeunload', event => {
  if (dirty) { event.preventDefault(); event.returnValue = ''; }
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!dirty || saving) return;
  pending = values();
  try {
    $('#source').value = updateSettings(initial.source, pending);
  } catch (e) {
    message(e.message, true);
    status.scrollIntoView({ block: 'center' });
    return;
  }
  $('#summary').textContent = '本次更新' + changes(pending).map(key => labels[key]).join('、') + '。';
  $('#api-mode').hidden = !trusted;
  $('#manual').open = !trusted;
  $('#copy-status').textContent = '';
  error.textContent = trusted ? '' : '直接发布仅在官网 HTTPS 管理页可用。你也可以使用下方的 GitHub 编辑器。';
  $('#token').value = '';
  dialog.showModal();
});

dialog.addEventListener('cancel', event => { if (saving) event.preventDefault(); });
dialog.addEventListener('close', () => { $('#token').value = ''; });
window.addEventListener('pagehide', () => { $('#token').value = ''; });
$('.close').addEventListener('click', () => dialog.close());

$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('#source').value);
    $('#copy-status').textContent = '配置已复制，请在 GitHub 编辑器中粘贴。';
  } catch {
    $('#source').select();
    $('#copy-status').textContent = '已选中配置，请手动复制。';
  }
});

$('#publish').addEventListener('click', async () => {
  if (!trusted || saving || !pending) return;
  const token = $('#token').value.trim();
  $('#token').value = '';
  if (!token) {
    error.textContent = '请填写令牌，或选择下方的网页编辑器。';
    $('#token').focus();
    return;
  }
  saving = true;
  $('#publish').disabled = $('.close').disabled = $('#token').disabled = true;
  $('#publish').textContent = '正在提交…';
  error.textContent = '';
  try {
    initial = await publish(initial.source, pending, token);
    restore();
    const link = $('#commit');
    link.href = 'https://github.com/iKaiao/geekbird/commit/' + initial.commit;
    link.hidden = false;
    message('已提交，等待 Pages 构建');
    dialog.close();
  } catch (e) {
    error.textContent = e.message;
  } finally {
    saving = false;
    $('#publish').disabled = $('.close').disabled = $('#token').disabled = false;
    $('#publish').textContent = '确认发布';
  }
});

load();
