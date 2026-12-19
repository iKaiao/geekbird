import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const config = source('config.js');
const theme = source('assets/theme.js');
const admin = source('admin/settings.js');
const { readSettings, updateSettings, publish } = await import('data:text/javascript;base64,' + Buffer.from(admin).toString('base64'));
const current = readSettings(config);
const initial = updateSettings(config, {
  ...current, announcement: '', defaultTheme: 'system', emergencyQQ: '56789123',
  bookingUrl: 'https://example.org/book', feedbackUrl: 'https://example.org/report',
  bookingOpen: true, feedbackOpen: true,
});
const base = readSettings(initial);

function renderTheme({ site = 'system', saved, prefersDark = false, blockStorage = false } = {}) {
  const listeners = {};
  const root = { dataset: {} };
  const meta = {};
  const toggle = { setAttribute(_, v) { this.label = v; }, addEventListener(_, f) { this.click = f; } };
  const picker = { parentElement: {}, addEventListener(_, f) { this.change = f; } };
  const system = { matches: prefersDark, addEventListener(_, f) { this.onChange = f; } };
  const localStorage = {
    getItem() { if (blockStorage) throw new Error(); return saved; },
    setItem(_, v) { if (blockStorage) throw new Error(); saved = v; },
    removeItem() { saved = undefined; },
  };
  const document = {
    documentElement: root,
    addEventListener(event, f) { listeners[event] = f; },
    querySelector(selector) {
      return ({ '[data-toggle-theme]': toggle, '[data-appearance]': picker, 'meta[name="theme-color"]': meta })[selector];
    },
  };
  const window = {
    GEEKBIRD_CONFIG: { defaultTheme: site }, matchMedia: () => system,
    addEventListener(event, f) { listeners[event] = f; },
  };
  vm.runInNewContext(theme, { window, document, localStorage });
  const firstPaint = root.dataset.theme;
  listeners.DOMContentLoaded();
  return { firstPaint, toggle, picker, root, system, meta, storage: localStorage, saved: () => saved, listeners };
}

test('page preference is applied before the DOM is ready and follows system changes', () => {
  const ui = renderTheme({ prefersDark: true });
  assert.equal(ui.firstPaint, 'dark');
  assert.match(ui.toggle.label, /浅色/);
  ui.system.matches = false;
  ui.system.onChange();
  assert.equal(ui.root.dataset.theme, 'light');
  ui.toggle.click();
  assert.equal(ui.saved(), 'dark');
  ui.system.onChange();
  assert.equal(ui.root.dataset.theme, 'dark');
  ui.picker.value = 'default';
  ui.picker.change();
  assert.equal(ui.saved(), undefined);
  assert.equal(ui.root.dataset.theme, 'light');
});

test('visitor preference wins over site default, can be cleared, and survives blocked storage', () => {
  const ui = renderTheme({ site: 'dark', saved: 'light' });
  assert.equal(ui.firstPaint, 'light');
  ui.storage.removeItem();
  ui.listeners.storage({ key: 'geekbird.appearance' });
  assert.equal(ui.root.dataset.theme, 'dark');
  const locked = renderTheme({ blockStorage: true });
  locked.toggle.click();
  assert.equal(locked.root.dataset.theme, 'dark');
  assert.equal(renderTheme({ site: 'unknown', saved: 'bad' }).firstPaint, 'light');
});

test('round trip only updates known public fields and preserves both URLs while paused', () => {
  const changed = { ...base, defaultTheme: 'dark', announcement: '暂停 "预约" 🌙\n<img onerror=alert(1)>', bookingOpen: false, feedbackOpen: false };
  const result = updateSettings(initial, { ...changed, password: 'never publish' });
  assert.deepEqual(readSettings(result), changed);
  assert(!result.includes('never publish'));
  const window = {};
  vm.runInNewContext(result, { window });
  assert.equal(window.GEEKBIRD_CONFIG.announcement, changed.announcement);
  assert.equal(window.GEEKBIRD_CONFIG.bookingUrl, base.bookingUrl);
});

test('invalid management inputs cannot be serialized', () => {
  for (const change of [
    { announcement: 'x'.repeat(121) }, { announcement: 'github_pat_do_not_post' },
    { bookingUrl: 'javascript:alert(1)' }, { feedbackUrl: 'https://www.geekbird.org/' },
    { bookingUrl: 'https://user:pass@example.org' }, { feedbackUrl: '' },
    { bookingUrl: 'https://bad.example/a b' }, { emergencyQQ: '012345' }, { defaultTheme: 'bad' },
  ]) assert.throws(() => updateSettings(initial, { ...base, ...change }));
  assert.doesNotThrow(() => updateSettings(initial, { ...base, bookingOpen: false, bookingUrl: '' }));
  assert.throws(() => readSettings('alert(1)'));
});

test('GitHub publication updates the pinned branch and original file SHA without persisting the token', async t => {
  const token = 'github_pat_local_fixture';
  const api = 'https://api.github.com/repos/iKaiao/geekbird/contents/config.js';
  const changed = { ...base, announcement: '新的服务时间 🌙' };
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push([url, options.method]);
    assert.equal(options.headers.Authorization, 'Bearer ' + token);
    assert.equal(options.redirect, 'error');
    assert.equal(options.credentials, 'omit');
    if (options.method === 'GET') {
      return Response.json({ content: Buffer.from(initial).toString('base64'), sha: 'file-v1', encoding: 'base64' });
    }
    const body = JSON.parse(options.body);
    assert.equal(body.branch, 'main');
    assert.equal(body.sha, 'file-v1');
    const submitted = Buffer.from(body.content, 'base64').toString('utf8');
    assert(!submitted.includes(token));
    assert.deepEqual(readSettings(submitted), changed);
    return Response.json({ content: { sha: 'file-v2' }, commit: { sha: 'commit-id' } });
  });
  assert.equal((await publish(initial, changed, token)).commit, 'commit-id');
  assert.deepEqual(requests, [[api + '?ref=main', 'GET'], [api, 'PUT']]);
});

test('stale, unauthorized and conflicting updates never report success', async t => {
  const token = 'github_pat_local_fixture';
  let status = 200;
  let writes = 0;
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    if (options.method === 'PUT') {
      writes++;
      return new Response('', { status: 409 });
    }
    return Response.json({ content: Buffer.from(initial).toString('base64'), sha: 'new', encoding: 'base64' }, { status });
  });
  await assert.rejects(publish(initial, base, ''), /令牌/);
  await assert.rejects(publish(initial + '\n', base, token), /已更新/);
  status = 401;
  await assert.rejects(publish(initial, base, token), /令牌无效/);
  assert.equal(writes, 0);
  status = 200;
  await assert.rejects(publish(initial, base, token), /变化/);
  assert.equal(writes, 1);
});
