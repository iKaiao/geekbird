// Only these public properties can be changed through the management page.
const fields = ['defaultTheme', 'announcement', 'bookingOpen', 'bookingUrl', 'feedbackOpen', 'feedbackUrl', 'emergencyQQ'];
const property = /^([ \t]*([a-zA-Z]+):[ \t]*)([^\r\n]+),[ \t]*$/gm;

export function readSettings(source) {
  const values = {};
  for (const [, , key, literal] of source.matchAll(property)) {
    if (!fields.includes(key)) continue;
    if (Object.hasOwn(values, key)) throw new Error('设置项重复，请检查 config.js。');
    values[key] = JSON.parse(literal);
  }
  if (fields.some(key => typeof values[key] !== (key.endsWith('Open') ? 'boolean' : 'string'))) {
    throw new Error('网站配置格式已更改，请刷新后再试。');
  }
  return values;
}

export function validateSettings(values) {
  if (!['dark', 'light', 'system'].includes(values.defaultTheme)) throw new Error('请选择网站默认外观。');
  if (values.announcement.length > 120) throw new Error('公告最多填写 120 个字符。');
  if (values.emergencyQQ && !/^[1-9]\d{4,14}$/.test(values.emergencyQQ)) {
    throw new Error('QQ 号应为 5 至 15 位数字，开头不能是 0。');
  }
  for (const [key, name] of [['booking', '预约'], ['feedback', '反馈']]) {
    const value = values[key + 'Url'];
    if (!values[key + 'Open'] && !value) continue;
    let url;
    try { url = new URL(value); } catch {}
    if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
        value.length > 4096 || /[\s\\]/.test(value) ||
        ['geekbird.org', 'www.geekbird.org', 'ikaiao.github.io', 'localhost', '127.0.0.1', '47.120.64.37'].includes(url.hostname)) {
      throw new Error('请为' + name + '填写有效的外部 HTTP(S) 链接。');
    }
  }
  if (fields.some(key => /github_pat_|gh[pousr]_/i.test(values[key]))) {
    throw new Error('网站配置是公开的，请移除可能的密钥。');
  }
}

export function updateSettings(source, values) {
  readSettings(source);
  validateSettings(values);
  // Preserve comments and any non-editable parts. Never evaluate downloaded JavaScript.
  return source.replace(property, (line, prefix, key) =>
    fields.includes(key) ? prefix + JSON.stringify(values[key]) + ',' : line);
}

const endpoint = 'https://api.github.com/repos/iKaiao/geekbird/contents/config.js';

async function github(url, token, body) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(url, {
      method: body ? 'PUT' : 'GET', headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store', credentials: 'omit', redirect: 'error',
      referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(18000),
    });
  } catch {
    throw new Error('GitHub 连接中断，请先检查配置历史，确认是否已经提交。');
  }
  if (!response.ok) {
    const errors = {
      401: '令牌无效或已过期，请重新输入。',
      403: 'GitHub 拒绝写入，请检查仓库权限和 API 限额。',
      404: '无法访问配置，请确认该令牌能访问 iKaiao/geekbird。',
      409: '配置在编辑期间发生了变化，请重新读取后再修改。',
      422: '提交未通过 GitHub 验证，请检查分支写入规则。',
    };
    throw new Error(errors[response.status] || 'GitHub 暂时无法处理请求，请稍后重试。');
  }
  return response.json();
}

export async function readLatest(token) {
  const file = await github(endpoint + '?ref=main', token);
  if (!file.sha || file.encoding !== 'base64' || !file.content) throw new Error('无法读取 GitHub 配置。');
  const bytes = Uint8Array.from(atob(file.content), c => c.charCodeAt(0));
  const source = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  return { sha: file.sha, source, values: readSettings(source) };
}

export async function publish(initial, values, token) {
  if (!/^github_pat_[a-z0-9_]+$/i.test(token)) throw new Error('请使用仅限本仓库的 GitHub 细粒度令牌。');
  validateSettings(values);
  const current = await readLatest(token);
  if (current.source.replaceAll('\r\n', '\n') !== initial.replaceAll('\r\n', '\n')) {
    throw new Error('仓库中的设置已更新。请重新读取后再修改，以免覆盖他人的提交。');
  }
  const source = updateSettings(current.source, values);
  const encoded = btoa(String.fromCharCode(...new TextEncoder().encode(source)));
  const result = await github(endpoint, token, {
    branch: 'main', sha: current.sha, message: '通过极客鸟后台更新站点设置', content: encoded,
  });
  if (!result.commit?.sha || !result.content?.sha) throw new Error('未确认提交结果，请检查配置历史。');
  return { source, values: readSettings(source), sha: result.content.sha, commit: result.commit.sha };
}
