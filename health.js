(() => {
  const storageKey = 'tiantian-health-v1';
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

  function saveEntries() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(entries));
    } catch {
      announce('浏览器没有允许保存，请检查隐私设置。');
    }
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

  function renderWeekChart() {
    const { start } = getRange();
    const weekdays = ['一', '二', '三', '四', '五', '六', '日'];
    chart.innerHTML = `<div class="records-week-grid">${weekdays.map((weekday, index) => {
      const date = new Date(start); date.setDate(date.getDate() + index);
      const key = dateKey(date);
      const items = dayItems(key);
      const count = items.length;
      return `<button type="button" class="records-chart-day ${key === dateKey(new Date()) ? 'is-today' : ''}" data-drill-date="${key}"><span>周${weekday}</span><strong>${count}</strong><small>${count ? `${items.filter(item => item.type !== 'headache').length} 次坚持` : '无记录'}</small></button>`;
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
      const dots = Object.keys(typeMeta).filter(type => items.some(item => item.type === type)).map(type => `<i class="dot-${type}"></i>`).join('');
      cells.push(`<button type="button" class="records-calendar-day ${key === dateKey(new Date()) ? 'is-today' : ''}" data-drill-date="${key}" aria-label="${day} 日，${items.length} 条记录"><span>${day}</span><span class="records-calendar-dots">${dots}</span></button>`);
    }
    chart.innerHTML = `<div class="records-calendar-weekdays">${['一','二','三','四','五','六','日'].map(day => `<span>${day}</span>`).join('')}</div><div class="records-calendar">${cells.join('')}</div>`;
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
        entries = entries.filter(item => !ids.has(item.id));
        announce(`已撤销今天的${typeMeta[type].label}记录。`);
      } else {
        if (type === 'noHeadache' && entries.some(item => item.type === 'headache' && dateKey(new Date(item.at)) === today)) {
          announce('今天已经有头痛记录，先不用标记“没头痛”哦。');
          return;
        }
        entries.push({ id: id(), type, at: new Date().toISOString() });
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
    entries = entries.filter(item => !(item.type === 'noHeadache' && dateKey(new Date(item.at)) === key));
    entries.push({
      id: id(), type: 'headache', at: date.toISOString(),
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
    entries = entries.filter(item => item.id !== button.dataset.deleteRecord);
    saveEntries();
    render();
    announce('这条记录已删除。');
  });
  window.addEventListener('storage', event => {
    if (event.key !== storageKey) return;
    entries = loadEntries();
    render();
  });

  render();
})();
