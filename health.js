(() => {
  const storageKey = 'tiantian-health-v1';
  const syncIdKey = 'tiantian-health-sync-id';
  const deletedKey = 'tiantian-health-deleted';
  const apiBase = 'https://api.restful-api.dev/objects';
  let syncId = localStorage.getItem(syncIdKey) || '';
  let deleted = loadDeleted();
  let syncing = false;
  let syncPending = false;
  let syncTimer;
  let syncWaiters = [];
  const typeMeta = {
    routine: { label: '规律作息', short: '作息' },
    noHeadache: { label: '今天没头痛', short: '舒适' },
    workout: { label: '完成健身', short: '健身' },
    headache: { label: '头痛', short: '头痛' }
  };
  const levelLabels = { mild: '轻一些', moderate: '比较明显', severe: '很难受' };
  let entries = loadEntries();
  let period = 'day';
  let selectedDate = new Date();

  const tabs = [...document.querySelectorAll('#records-tabs [role="tab"]')];
  const summary = document.querySelector('#records-summary');
  const chart = document.querySelector('#records-chart');
  const list = document.querySelector('#records-list');
  const announcement = document.querySelector('#health-announcement');
  const form = document.querySelector('#headache-form');
  const timeInput = document.querySelector('#headache-time');

  function loadEntries() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(stored) ? stored.filter(item => typeMeta[item.type] && !Number.isNaN(new Date(item.at).getTime())) : [];
    } catch {
      return [];
    }
  }

  function loadDeleted() {
    try {
      const stored = JSON.parse(localStorage.getItem(deletedKey) || '{}');
      return stored && typeof stored === 'object' ? stored : {};
    } catch {
      return {};
    }
  }

  function writeLocal() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(entries));
      localStorage.setItem(deletedKey, JSON.stringify(deleted));
    } catch {
      announce('浏览器没有允许保存，请检查隐私设置。');
    }
  }

  function setSyncStatus(text, state) {
    document.querySelector('#sync-status').textContent = text;
    document.querySelector('#sync-indicator').className = `sync-indicator is-${state}`;
  }

  function queueSync() {
    setSyncStatus('等待同步…', 'pending');
    window.clearTimeout(syncTimer);
    syncTimer = window.setTimeout(syncNow, 700);
  }

  function saveEntries() {
    writeLocal();
    queueSync();
  }

  async function remoteRequest(path = '', options = {}) {
    const response = await fetch(`${apiBase}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    if (!response.ok) throw new Error(`Sync failed: ${response.status}`);
    return response.status === 204 ? {} : response.json();
  }

  function mergeData(remoteEntries = [], remoteDeleted = {}) {
    const merged = new Map();
    const deletedTimes = { ...remoteDeleted, ...deleted };
    [...remoteEntries, ...entries].forEach(item => {
      const current = merged.get(item.id);
      const itemTime = new Date(item.updatedAt || item.at).getTime();
      const currentTime = current ? new Date(current.updatedAt || current.at).getTime() : 0;
      if (!current || itemTime >= currentTime) merged.set(item.id, item);
    });
    Object.keys(deletedTimes).forEach(key => { deleted[key] = deletedTimes[key]; });
    return [...merged.values()].filter(item => !deleted[item.id]);
  }

  async function syncNow() {
    if (syncing) {
      syncPending = true;
      return new Promise(resolve => syncWaiters.push(resolve));
    }
    if (!navigator.onLine) {
      setSyncStatus('离线保存中，联网后补传', 'offline');
      return;
    }
    syncing = true;
    setSyncStatus('正在同步…', 'pending');
    try {
      if (!syncId) {
        const created = await remoteRequest('', {
          method: 'POST',
          body: JSON.stringify({ name: storageKey, data: { entries: [], deleted: {}, updatedAt: new Date().toISOString() } })
        });
        syncId = created.id;
        localStorage.setItem(syncIdKey, syncId);
      }
      document.querySelector('#health-sync-code').value = syncId;
      const remote = await remoteRequest(`/${syncId}`);
      entries = mergeData(remote.data?.entries || [], remote.data?.deleted || {});
      writeLocal();
      render();
      await remoteRequest(`/${syncId}`, {
        method: 'PATCH',
        body: JSON.stringify({ data: { entries, deleted, updatedAt: new Date().toISOString() } })
      });
      const time = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
      setSyncStatus(`已同步 · ${time}`, 'synced');
    } catch {
      setSyncStatus('同步暂不可用，记录已保存在本机', 'offline');
    } finally {
      syncing = false;
      const waiters = syncWaiters;
      syncWaiters = [];
      if (syncPending) {
        syncPending = false;
        syncNow().then(() => waiters.forEach(resolve => resolve()));
      } else {
        waiters.forEach(resolve => resolve());
      }
    }
  }

  function markDeleted(ids) {
    const now = new Date().toISOString();
    ids.forEach(key => { deleted[key] = now; });
  }

  function announce(message) {
    announcement.textContent = message;
    window.clearTimeout(announce.timer);
    announce.timer = window.setTimeout(() => { announcement.textContent = ''; }, 3200);
  }

  function pad(value) { return String(value).padStart(2, '0'); }
  function dateKey(date) { return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
  function localInputValue(date) { return `${dateKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`; }
  function id() { return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`; }
  function escapeHTML(value) { const span = document.createElement('span'); span.textContent = value; return span.innerHTML; }

  function getRange(view = period, date = selectedDate) {
    let start;
    let end;
    if (view === 'day') {
      start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      end = new Date(start); end.setDate(end.getDate() + 1);
    } else if (view === 'week') {
      start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const offset = (start.getDay() + 6) % 7;
      start.setDate(start.getDate() - offset);
      end = new Date(start); end.setDate(end.getDate() + 7);
    } else if (view === 'month') {
      start = new Date(date.getFullYear(), date.getMonth(), 1);
      end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    } else {
      start = new Date(date.getFullYear(), 0, 1);
      end = new Date(date.getFullYear() + 1, 0, 1);
    }
    return { start, end };
  }

  function inRange(item, range) {
    const time = new Date(item.at).getTime();
    return time >= range.start.getTime() && time < range.end.getTime();
  }

  function periodEntries(range = getRange()) {
    return entries.filter(item => inRange(item, range)).sort((a, b) => new Date(b.at) - new Date(a.at));
  }

  function countsFor(items) {
    return items.reduce((counts, item) => {
      counts[item.type] = (counts[item.type] || 0) + 1;
      return counts;
    }, { routine: 0, noHeadache: 0, workout: 0, headache: 0 });
  }

  function formatPeriodLabel() {
    const { start, end } = getRange();
    if (period === 'day') {
      const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'long' }).format(start);
      return `${start.getMonth() + 1} 月 ${start.getDate()} 日 · ${weekday}`;
    }
    if (period === 'week') {
      const last = new Date(end); last.setDate(last.getDate() - 1);
      return `${start.getMonth() + 1}/${start.getDate()} – ${last.getMonth() + 1}/${last.getDate()}`;
    }
    if (period === 'month') return `${start.getFullYear()} 年 ${start.getMonth() + 1} 月`;
    return `${start.getFullYear()} 年`;
  }

  function renderQuickActions() {
    const today = dateKey(new Date());
    document.querySelectorAll('[data-health-type]').forEach(button => {
      const type = button.dataset.healthType;
      const recorded = entries.some(item => item.type === type && dateKey(new Date(item.at)) === today);
      button.classList.toggle('is-recorded', recorded);
      button.setAttribute('aria-pressed', String(recorded));
      button.querySelector('.health-action-status').textContent = recorded ? '今天已记录 · 再点撤销' : '点一下，记录今天';
    });
  }

  function renderSummary(items) {
    const counts = countsFor(items);
    summary.innerHTML = Object.entries(typeMeta).map(([type, meta]) => `
      <div class="records-stat ${type === 'headache' ? 'is-headache' : ''}"><strong>${counts[type]}</strong><span>${meta.label}</span></div>
    `).join('');
  }

  function dayItems(key) {
    return entries.filter(item => dateKey(new Date(item.at)) === key);
  }

  function healthStatus(items) {
    const good = ['routine', 'noHeadache', 'workout'].filter(type => items.some(item => item.type === type)).length;
    const headache = items.some(item => item.type === 'headache');
    const level = good === 3 ? 'all' : good === 2 ? 'some' : good === 1 ? 'one' : 'empty';
    const label = `${good ? `${good} 项良好状态` : '没有良好状态记录'}${headache ? '，有头痛记录' : ''}`;
    return { level, headache, label };
  }

  function statusDot(items) {
    const status = healthStatus(items);
    return `<i class="health-status-dot status-${status.level} ${status.headache ? 'has-headache' : ''}" title="${status.label}"></i>`;
  }

  function renderWeekChart() {
    const { start } = getRange();
    const weekdays = ['一', '二', '三', '四', '五', '六', '日'];
    chart.innerHTML = `<div class="records-week-grid">${weekdays.map((weekday, index) => {
      const date = new Date(start); date.setDate(date.getDate() + index);
      const key = dateKey(date);
      const items = dayItems(key);
      const count = items.length;
      return `<button type="button" class="records-chart-day ${key === dateKey(new Date()) ? 'is-today' : ''}" data-drill-date="${key}"><span>周${weekday}</span><strong>${count}</strong><span class="records-day-status">${statusDot(items)}<small>${count ? `${items.filter(item => item.type !== 'headache').length} 次坚持` : '无记录'}</small></span></button>`;
    }).join('')}</div>`;
  }

  function renderMonthChart() {
    const { start } = getRange();
    const firstOffset = (start.getDay() + 6) % 7;
    const days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let index = 0; index < firstOffset; index++) cells.push('<span class="records-calendar-blank"></span>');
    for (let day = 1; day <= days; day++) {
      const date = new Date(start.getFullYear(), start.getMonth(), day);
      const key = dateKey(date);
      const items = dayItems(key);
      const status = healthStatus(items);
      cells.push(`<button type="button" class="records-calendar-day ${key === dateKey(new Date()) ? 'is-today' : ''}" data-drill-date="${key}" aria-label="${day} 日，${status.label}"><span>${day}</span><span class="records-calendar-dots">${statusDot(items)}</span></button>`);
    }
    chart.innerHTML = `<div class="records-calendar-weekdays">${['一','二','三','四','五','六','日'].map(day => `<span>${day}</span>`).join('')}</div><div class="records-calendar">${cells.join('')}</div><div class="records-calendar-legend"><span><i class="health-status-dot status-all"></i>全部坚持</span><span><i class="health-status-dot status-some"></i>两项良好</span><span><i class="health-status-dot status-one"></i>一项良好</span><span><i class="health-status-dot status-empty has-headache"></i>有头痛</span></div>`;
  }

  function renderYearChart() {
    const year = selectedDate.getFullYear();
    chart.innerHTML = `<div class="records-year-grid">${Array.from({ length: 12 }, (_, index) => {
      const start = new Date(year, index, 1);
      const end = new Date(year, index + 1, 1);
      const items = periodEntries({ start, end });
      return `<button type="button" data-drill-month="${index}"><span>${index + 1} 月</span><strong>${items.length}</strong><small>头痛 ${items.filter(item => item.type === 'headache').length} 次</small></button>`;
    }).join('')}</div>`;
  }

  function renderChart(items) {
    if (period === 'day') {
      chart.innerHTML = `<p class="records-day-message">${items.length ? `今天有 ${items.length} 条记录，每一次照顾自己都算数。` : '今天还没有记录，从一件小事开始吧。'}</p>`;
    } else if (period === 'week') renderWeekChart();
    else if (period === 'month') renderMonthChart();
    else renderYearChart();
  }

  function renderList(items) {
    if (!items.length) {
      list.innerHTML = '<p class="records-empty">这个周期还没有记录。</p>';
      return;
    }
    list.innerHTML = `<h3>记录明细</h3>${items.map(item => {
      const date = new Date(item.at);
      const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
      const dateLabel = period === 'day' ? time : `${date.getMonth() + 1}/${date.getDate()} · ${time}`;
      const detail = item.type === 'headache' ? `${levelLabels[item.level] || '已记录'}${item.note ? ` · ${escapeHTML(item.note)}` : ''}` : '已完成';
      return `<article class="records-entry ${item.type === 'headache' ? 'is-headache' : ''}"><span class="records-entry-dot"></span><div><strong>${typeMeta[item.type].label}</strong><p>${detail}</p></div><time>${dateLabel}</time><button type="button" data-delete-record="${item.id}" aria-label="删除${typeMeta[item.type].label}记录">删除</button></article>`;
    }).join('')}`;
  }

  function render() {
    const items = periodEntries();
    document.querySelector('#records-period-label').textContent = formatPeriodLabel();
    tabs.forEach(tab => {
      const selected = tab.dataset.period === period;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    const current = getRange(period, new Date()).start.getTime();
    document.querySelector('#records-next').disabled = getRange().start.getTime() >= current;
    renderQuickActions();
    renderSummary(items);
    renderChart(items);
    renderList(items);
  }

  function selectPeriod(nextPeriod) {
    period = nextPeriod;
    selectedDate = new Date();
    render();
  }

  document.querySelectorAll('[data-health-type]').forEach(button => {
    button.addEventListener('click', () => {
      const type = button.dataset.healthType;
      const today = dateKey(new Date());
      const existing = entries.filter(item => item.type === type && dateKey(new Date(item.at)) === today);
      if (existing.length) {
        const ids = new Set(existing.map(item => item.id));
        markDeleted(existing.map(item => item.id));
        entries = entries.filter(item => !ids.has(item.id));
        announce(`已撤销今天的${typeMeta[type].label}记录。`);
      } else {
        if (type === 'noHeadache' && entries.some(item => item.type === 'headache' && dateKey(new Date(item.at)) === today)) {
          announce('今天已经有头痛记录，先不用标记“没头痛”哦。');
          return;
        }
        entries.push({ id: id(), type, at: new Date().toISOString(), updatedAt: new Date().toISOString() });
        announce(`已记下：${typeMeta[type].label}。`);
      }
      saveEntries();
      render();
    });
  });

  document.querySelector('#headache-open').addEventListener('click', () => {
    timeInput.value = localInputValue(new Date());
    form.hidden = false;
    timeInput.focus();
  });
  document.querySelector('#headache-cancel').addEventListener('click', () => { form.hidden = true; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const date = new Date(timeInput.value);
    if (Number.isNaN(date.getTime())) return;
    const key = dateKey(date);
    markDeleted(entries.filter(item => item.type === 'noHeadache' && dateKey(new Date(item.at)) === key).map(item => item.id));
    entries = entries.filter(item => !(item.type === 'noHeadache' && dateKey(new Date(item.at)) === key));
    entries.push({
      id: id(), type: 'headache', at: date.toISOString(), updatedAt: new Date().toISOString(),
      level: new FormData(form).get('headache-level'),
      note: document.querySelector('#headache-note').value.trim()
    });
    document.querySelector('#headache-note').value = '';
    form.hidden = true;
    selectedDate = date;
    period = 'day';
    saveEntries();
    render();
    announce('已记下这次头痛，记得好好休息。');
  });

  tabs.forEach((tab, index) => {
    tab.setAttribute('aria-controls', 'records-chart');
    chart.setAttribute('role', 'tabpanel');
    tab.addEventListener('click', () => selectPeriod(tab.dataset.period));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectPeriod(tabs[next].dataset.period);
      tabs[next].focus();
    });
  });

  document.querySelector('#records-previous').addEventListener('click', () => {
    if (period === 'day') selectedDate.setDate(selectedDate.getDate() - 1);
    else if (period === 'week') selectedDate.setDate(selectedDate.getDate() - 7);
    else if (period === 'month') selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1);
    else selectedDate.setFullYear(selectedDate.getFullYear() - 1);
    render();
  });
  document.querySelector('#records-next').addEventListener('click', () => {
    if (period === 'day') selectedDate.setDate(selectedDate.getDate() + 1);
    else if (period === 'week') selectedDate.setDate(selectedDate.getDate() + 7);
    else if (period === 'month') selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1);
    else selectedDate.setFullYear(selectedDate.getFullYear() + 1);
    render();
  });

  chart.addEventListener('click', event => {
    const day = event.target.closest('[data-drill-date]');
    const month = event.target.closest('[data-drill-month]');
    if (day) {
      const [year, monthIndex, date] = day.dataset.drillDate.split('-').map(Number);
      selectedDate = new Date(year, monthIndex - 1, date);
      period = 'day';
      render();
    } else if (month) {
      selectedDate = new Date(selectedDate.getFullYear(), Number(month.dataset.drillMonth), 1);
      period = 'month';
      render();
    }
  });
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-delete-record]');
    if (!button) return;
    markDeleted([button.dataset.deleteRecord]);
    entries = entries.filter(item => item.id !== button.dataset.deleteRecord);
    saveEntries();
    render();
    announce('这条记录已删除。');
  });
  document.querySelector('#health-sync-copy').addEventListener('click', async () => {
    if (!syncId) return;
    const input = document.querySelector('#health-sync-code');
    try {
      await navigator.clipboard.writeText(syncId);
      announce('同步码已复制，请妥善保存。');
    } catch {
      input.select();
      document.execCommand('copy');
      announce('同步码已复制，请妥善保存。');
    }
  });

  document.querySelector('#health-sync-load').addEventListener('click', async () => {
    const input = document.querySelector('#health-sync-import');
    const code = input.value.trim();
    if (!/^[a-f0-9]{32}$/i.test(code)) {
      announce('请粘贴完整的同步码。');
      return;
    }
    try {
      const remote = await remoteRequest(`/${code}`);
      if (remote.name !== storageKey) throw new Error('Invalid sync code');
      syncId = code;
      localStorage.setItem(syncIdKey, syncId);
      document.querySelector('#health-sync-code').value = syncId;
      await syncNow();
      input.value = '';
      announce('已载入这份云端记录。');
    } catch {
      announce('没有找到这份记录，请检查同步码。');
    }
  });

  window.addEventListener('online', syncNow);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncNow();
  });
  window.setInterval(syncNow, 60000);
  window.addEventListener('storage', event => {
    if (event.key === storageKey) entries = loadEntries();
    else if (event.key === deletedKey) deleted = loadDeleted();
    else if (event.key === syncIdKey) syncId = localStorage.getItem(syncIdKey) || '';
    else return;
    render();
  });

  render();
  if (syncId) document.querySelector('#health-sync-code').value = syncId;
  window.setTimeout(syncNow, 1200);
})();
