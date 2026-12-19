(() => {
  'use strict';

  const config = window.GEEKBIRD_CONFIG || {};

  function externalUrl(value) {
    if (typeof value !== 'string' || !value || value.length > 4096 || /\s/.test(value)) return null;
    try {
      const url = new URL(value);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
      if (url.origin === location.origin || ['geekbird.org', 'www.geekbird.org', 'localhost', '127.0.0.1', '47.120.64.37'].includes(url.hostname)) return null;
      return url.href;
    } catch {
      return null;
    }
  }

  function setLinks(key, statusId, message) {
    const open = key === 'bookingUrl' ? config.bookingOpen : config.feedbackOpen;
    const href = open === false ? null : externalUrl(config[key]);
    for (const link of document.querySelectorAll('[data-config-link="' + key + '"]')) {
      if (href) {
        link.href = href;
        link.removeAttribute('aria-disabled');
      } else {
        link.removeAttribute('href');
        link.setAttribute('aria-disabled', 'true');
        link.title = message;
      }
    }
    const status = document.querySelector(statusId);
    if (status) {
      status.hidden = Boolean(href);
      status.textContent = href ? '' : message;
    }
  }

  setLinks('bookingUrl', '#booking-status', '预约入口暂未开放，可以联系志愿者咨询。');
  setLinks('feedbackUrl', '#feedback-status', '反馈入口暂未开放。');

  const notice = document.querySelector('[data-announcement]');
  if (notice && typeof config.announcement === 'string' && config.announcement.trim()) {
    notice.textContent = config.announcement.trim();
    notice.parentElement.hidden = false;
  }
  const bookingNote = document.querySelector('.appointment .note');
  if (bookingNote) bookingNote.hidden = config.bookingOpen === false || !externalUrl(config.bookingUrl);

  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  if (menu && nav) {
    function toggle(open) {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? '收起导航' : '展开导航');
      nav.classList.toggle('expanded', open);
    }
    menu.hidden = false;
    nav.classList.add('collapsible');
    menu.addEventListener('click', () => {
      const open = !nav.classList.contains('expanded');
      toggle(open);
      if (open) nav.querySelector('a[href]').focus();
    });
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) toggle(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('expanded')) {
        toggle(false);
        menu.focus();
      }
    });
    document.addEventListener('focusin', event => {
      if (!menu.contains(event.target) && !nav.contains(event.target)) toggle(false);
    });
  }

  const dialog = document.querySelector('#contact');
  if (dialog) {
    const number = dialog.querySelector('[data-qq]');
    const copy = dialog.querySelector('[data-copy-qq]');
    const status = dialog.querySelector('.copy-status');
    const available = /^[1-9]\d{4,14}$/.test(config.emergencyQQ);
    number.textContent = available ? config.emergencyQQ : 'QQ 号暂未公布';
    copy.hidden = !available;
    dialog.querySelector('p').hidden = !available;

    for (const trigger of document.querySelectorAll('[data-contact]')) {
      trigger.addEventListener('click', () => {
        status.textContent = '';
        dialog.showModal();
      });
    }
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });

    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(number.textContent);
        status.textContent = '已复制，可以到 QQ 搜索了。';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(number);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = '请手动复制选中的 QQ 号。';
      }
    });
  }

  // A direct link to a service should show the matching advice immediately.
  const firstService = document.querySelector('.service-detail');
  if (firstService) {
    function showService() {
      const service = document.getElementById(location.hash.slice(1));
      if (!service?.classList.contains('service-detail')) return;
      if (firstService !== service) firstService.open = false;
      service.open = true;
      service.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    showService();
    window.addEventListener('hashchange', showService);
  }
})();
