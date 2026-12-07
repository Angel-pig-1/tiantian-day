const schedule = [
  { start: '07:40', end: '08:00', title: '起床，迎接今天', shortTitle: '天天起床', detail: '喝温水，晒一会儿太阳' },
  { start: '08:00', end: '08:30', title: '早餐 · 咖啡', detail: '早餐后喝，低因优先' },
  { start: '08:30', end: '11:30', title: '论文深度写作', detail: '专注写作，只做一个任务' },
  { start: '11:30', end: '12:00', title: '收尾缓冲', detail: '记下下一步，不开新任务' },
  { start: '12:00', end: '13:00', title: '午餐 · 散步', detail: '清淡一些，主食和蛋白质要吃够' },
  { start: '13:00', end: '14:00', title: '午后缓冲', detail: '喝水，散步，慢慢进入午后' },
  { start: '14:00', end: '14:50', title: '午睡一会儿', detail: '好好休息 50 分钟哦' },
  { start: '14:50', end: '16:30', title: '阅读 · 修改', detail: '精读文献，整理论证，推进研究计划' },
  { start: '16:30', end: '17:30', title: '自由支配', detail: '加餐、语言，或处理生活小事' },
  { start: '17:30', end: '18:30', title: '健身 · 恢复', detail: '按周表训练，状态不好就休息' },
  { start: '18:30', end: '19:30', title: '晚餐 · 洗澡', detail: '补充蛋白质，想一会儿格格' },
  { start: '19:30', end: '21:30', title: '娱乐 · 社交', detail: '和朋友们玩，或者好好约会' },
  { start: '21:30', end: '23:00', title: '放松 · 入睡', detail: '23:00 睡觉，不熬夜补任务' },
  { start: '23:00', end: '07:40', title: '好好睡觉', detail: '今夜安心休息，明天见' }
];

const week = [
  { day: '周一', focus: '论文新写＋阅读文献', training: '练胸', evening: '自由娱乐', note: '从重要的事开始，新的一周不必着急。' },
  { day: '周二', focus: '论文新写＋阅读文献', training: '练背', evening: '新语言 30 分钟', note: '保持自己的节奏，把每件事做好一点。' },
  { day: '周三', focus: '论文新写＋研究计划', training: '休息散步', evening: '朋友 · 约会', note: '一周过半，给生活留一点柔软。' },
  { day: '周四', focus: '论文新写＋修改', training: '练腿', evening: '新语言 30 分钟', note: '专注推进，也记得抬头看看身边。' },
  { day: '周五', focus: '一周整合＋申博材料', training: '休息拉伸', evening: '朋友 · 约会', note: '收好这一周，轻轻松松去见喜欢的人。' },
  { day: '周六', focus: '轻阅读 2 小时，其余留白', training: '轻松跑 5 公里', evening: '共同活动', note: '读一点，动一点，把大块时间留给生活。' },
  { day: '周日', focus: '完全休息，可复盘 20 分钟', training: '休息', evening: '好好放松', note: '今天不用证明什么，休息本身就是安排。' }
];

const photos = Array.from({ length: 5 }, (_, index) => ({ base: `assets/photo-${index + 1}` }));

const minutes = time => {
  const [hours, mins] = time.split(':').map(Number);
  return hours * 60 + mins;
};

const formatTime = time => time.padStart(5, '0');
const params = new URLSearchParams(window.location.search);
const previewTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(params.get('time') || '') ? params.get('time') : null;
const nowMinutes = () => previewTime ? minutes(previewTime) : new Date().getHours() * 60 + new Date().getMinutes();
const todayIndex = () => (new Date().getDay() + 6) % 7;

function getScheduleState() {
  const currentMinutes = nowMinutes();
  const overnight = schedule.length - 1;
  let index = schedule.findIndex((item, itemIndex) => {
    const start = minutes(item.start);
    let end = minutes(item.end);
    let point = currentMinutes;
    if (itemIndex === overnight) {
      end += 24 * 60;
      if (point < minutes('07:40')) point += 24 * 60;
    }
    return point >= start && point < end;
  });
  if (index < 0) index = 0;
  const nextIndex = (index + 1) % schedule.length;
  const start = minutes(schedule[index].start);
  let end = minutes(schedule[index].end);
  let point = currentMinutes;
  if (index === overnight) {
    end += 24 * 60;
    if (point < minutes('07:40')) point += 24 * 60;
  }
  return { index, nextIndex, progress: Math.min(100, Math.max(0, (point - start) / (end - start) * 100)) };
}

function renderSchedule() {
  const timeline = document.querySelector('#timeline');
  timeline.innerHTML = schedule.map((item, index) => `
    <article class="schedule-item" data-index="${index}">
      <time class="schedule-time">${item.start}–${item.end}</time>
      <div class="schedule-copy">
        <h3>${item.shortTitle || item.title}</h3>
        <p>${item.detail}</p>
      </div>
      <span class="schedule-state"></span>
    </article>
  `).join('');
}

function updateNow() {
  const state = getScheduleState();
  const current = schedule[state.index];
  const next = schedule[state.nextIndex];
  const displayTime = previewTime || new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });

  document.querySelector('#clock').textContent = formatTime(displayTime);
  document.querySelector('#current-status').textContent = `现在 · 至 ${current.end}`;
  document.querySelector('#current-title').textContent = current.title;
  document.querySelector('#current-detail').textContent = current.detail;
  document.querySelector('#next-title').textContent = next.shortTitle || next.title;
  document.querySelector('#next-time').textContent = next.start;

  document.querySelectorAll('.schedule-item').forEach((element, index) => {
    const isPast = index < state.index && state.index !== schedule.length - 1;
    element.classList.toggle('is-current', index === state.index);
    element.classList.toggle('is-past', isPast);
    element.querySelector('.schedule-state').textContent = index === state.index ? '进行中' : isPast ? '已完成' : '';
    if (index === state.index) element.setAttribute('aria-current', 'true');
    else element.removeAttribute('aria-current');
  });

  const completed = state.index === schedule.length - 1 ? 13 : state.index;
  document.querySelector('#completed-count').textContent = `${completed} / ${schedule.length}`;
  const progress = (state.index + state.progress / 100) / schedule.length;
  document.querySelector('#day-progress-bar').style.transform = `scaleX(${progress})`;
}

function renderDate() {
  const date = new Date();
  const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'long' }).format(date);
  const dateLabel = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(date);
  document.querySelector('#today-label').textContent = `${dateLabel} · ${weekday}`;
}

function renderWeek(selected = todayIndex()) {
  const tabs = document.querySelector('#week-tabs');
  week.forEach((item, index) => {
    const button = document.createElement('button');
    button.className = 'week-tab';
    button.type = 'button';
    button.id = `week-tab-${index}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', 'week-panel');
    button.innerHTML = `${item.day}${index === todayIndex() ? '<span class="today-dot" aria-hidden="true"></span><span class="sr-only">今天</span>' : ''}`;
    button.addEventListener('click', () => selectWeekDay(index));
    button.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowLeft') next = (index - 1 + week.length) % week.length;
      else if (event.key === 'ArrowRight') next = (index + 1) % week.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = week.length - 1;
      else if (!['Enter', ' ', 'Spacebar'].includes(event.key)) return;
      event.preventDefault();
      selectWeekDay(next);
      tabs.children[next].focus();
    });
    tabs.appendChild(button);
  });
  selectWeekDay(selected, false);
}

function selectWeekDay(index, animate = true) {
  const item = week[index];
  document.querySelectorAll('.week-tab').forEach((tab, tabIndex) => {
    tab.setAttribute('aria-selected', String(tabIndex === index));
    tab.tabIndex = tabIndex === index ? 0 : -1;
  });
  const panel = document.querySelector('#week-panel');
  panel.setAttribute('aria-labelledby', `week-tab-${index}`);
  panel.innerHTML = `
    <article class="week-card primary">
      <span class="week-number">${item.day}${index === todayIndex() ? ' · 今天' : ''}</span>
      <h3>学习重点</h3>
      <p>${item.focus}</p>
    </article>
    <article class="week-card">
      <span class="week-number">身体也需要节奏</span>
      <h3>${item.training}</h3>
      <p>${item.note}</p>
    </article>
    <article class="week-card">
      <span class="week-number">晚间安排</span>
      <h3>${item.evening}</h3>
      <p>把夜晚留给喜欢的事，到了 23:00 就安心休息哦。</p>
    </article>
  `;
  if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    panel.classList.remove('is-changing');
    requestAnimationFrame(() => panel.classList.add('is-changing'));
  }
}

const heroPictures = [...document.querySelectorAll('.hero-picture')];
const ambientImage = document.querySelector('.ambient-image');
const dotsContainer = document.querySelector('#photo-dots');
let photoIndex = 0;
let visiblePicture = 0;
let photoRequest = 0;

function updatePhotoDots() {
  [...dotsContainer.children].forEach((dot, index) => {
    dot.classList.toggle('active', index === photoIndex);
    if (index === photoIndex) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}

function setPictureSources(picture, photo) {
  const sources = picture.querySelectorAll('source');
  sources[0].srcset = `${photo.base}-mobile.avif`;
  sources[1].srcset = `${photo.base}-desktop.avif`;
  sources[2].srcset = `${photo.base}-mobile.webp`;
  const image = picture.querySelector('img');
  image.src = `${photo.base}-desktop.webp`;
  return image;
}

async function setPhoto(index) {
  if (index === photoIndex && heroPictures[visiblePicture].dataset.index === String(index)) return;
  const request = ++photoRequest;
  const nextPicture = heroPictures[1 - visiblePicture];
  const currentPicture = heroPictures[visiblePicture];
  const nextImage = setPictureSources(nextPicture, photos[index]);
  try {
    await nextImage.decode();
  } catch {
    return;
  }
  if (request !== photoRequest) return;
  nextPicture.dataset.index = String(index);
  nextPicture.classList.add('is-visible');
  currentPicture.classList.remove('is-visible');
  visiblePicture = 1 - visiblePicture;
  photoIndex = index;
  ambientImage.style.backgroundImage = `url("${photos[index].base}-desktop.webp")`;
  updatePhotoDots();
}

function randomPhoto() {
  let next = photoIndex;
  while (next === photoIndex) next = Math.floor(Math.random() * photos.length);
  setPhoto(next);
}

function initPhotos() {
  photos.forEach((photo, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'photo-dot';
    dot.setAttribute('aria-label', `显示第 ${index + 1} 张照片`);
    dot.addEventListener('click', () => setPhoto(index));
    dotsContainer.appendChild(dot);
  });
  updatePhotoDots();
  document.querySelector('#shuffle-photo').addEventListener('click', randomPhoto);
  const preloadRemaining = () => {
    const variant = window.matchMedia('(max-width: 639px)').matches ? 'mobile' : 'desktop';
    photos.slice(1).forEach(photo => {
      const image = new Image();
      image.src = `${photo.base}-${variant}.webp`;
    });
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(preloadRemaining, { timeout: 4000 });
  else window.setTimeout(preloadRemaining, 1500);
}

function initNavigation() {
  const links = [...document.querySelectorAll('.nav-link, .mobile-nav-link')];
  const sections = ['now', 'day', 'week', 'gallery', 'records'].map(id => document.getElementById(id));
  let ticking = false;
  let navigationLockedUntil = 0;
  let navigationLockTimer;

  function setActive(id) {
    links.forEach(link => {
      const isCurrent = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function syncWithScroll() {
    if (performance.now() < navigationLockedUntil) {
      ticking = false;
      return;
    }
    const position = window.scrollY + window.innerHeight * .35;
    let current = 'now';
    sections.forEach(section => {
      if (section.offsetTop <= position) current = section.id;
    });
    setActive(current);
    ticking = false;
  }

  links.forEach(link => {
    link.addEventListener('click', () => {
      setActive(link.getAttribute('href').slice(1));
      navigationLockedUntil = performance.now() + 900;
      window.clearTimeout(navigationLockTimer);
      navigationLockTimer = window.setTimeout(syncWithScroll, 900);
    });
  });
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(syncWithScroll);
  }, { passive: true });
  window.addEventListener('resize', syncWithScroll);
  syncWithScroll();
}

function initLetter() {
  const dialog = document.querySelector('#letter-dialog');
  const sheet = document.querySelector('#letter-sheet');
  const trigger = document.querySelector('#letter-open');
  const closeButton = document.querySelector('#letter-close');
  const backButton = document.querySelector('#letter-back');
  const archiveView = document.querySelector('#archive-view');
  const letterView = document.querySelector('#letter-view');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let archiveBuilt = false;
  let writingFrames = [];
  let writingTimers = [];
  let closeTimer;
  let gesture;
  let selectedId;

  function buildArchive() {
    if (archiveBuilt) return;
    const container = document.querySelector('#archive-groups');
    const groups = new Map();
    [...letterArchive].sort((a, b) => b.sort.localeCompare(a.sort)).forEach(item => {
      if (!groups.has(item.group)) {
        const section = document.createElement('section');
        section.className = 'archive-group';
        const heading = document.createElement('h4');
        heading.textContent = item.group;
        section.appendChild(heading);
        groups.set(item.group, section);
        container.appendChild(section);
      }
      const button = document.createElement('button');
      button.className = 'archive-card';
      button.type = 'button';
      button.dataset.letterId = item.id;
      button.setAttribute('aria-label', `阅读${item.title}，${item.date}`);
      button.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>
        <span class="archive-card-copy"><span class="archive-card-author">${item.author || '天天 → 晴晴'}</span><span class="archive-card-title">${item.title}</span><span class="archive-card-preview">${item.preview}</span></span>
        <span class="archive-card-date">${item.date}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
      `;
      button.addEventListener('click', () => selectLetter(item.id));
      groups.get(item.group).appendChild(button);
    });
    archiveBuilt = true;
  }

  function appendAccessibleText(row, text) {
    const accessibleText = document.createElement('span');
    accessibleText.className = 'sr-only';
    accessibleText.textContent = text;
    row.appendChild(accessibleText);
  }

  function appendLine(body, line, className = '') {
    const row = document.createElement('div');
    row.className = `handwritten-line ${line.name || 'drawing-line'} ${className}`.trim();
    row.style.aspectRatio = `${line.width} / ${line.height}`;
    row.setAttribute('aria-label', line.text);
    appendAccessibleText(row, line.text);
    const image = document.createElement('img');
    image.className = 'handwritten-glyph';
    image.src = line.src;
    image.width = line.width;
    image.height = line.height;
    image.alt = '';
    image.draggable = false;
    image.setAttribute('aria-hidden', 'true');
    row.appendChild(image);
    const steps = line.steps || (line.stepCount
      ? Array.from({ length: line.stepCount }, (_, index) => (line.stepStart || 0) + (100 - (line.stepStart || 0)) * (index + 1) / line.stepCount)
      : [16, 36, 60, 82, 100]);
    steps.forEach(position => writingFrames.push({ image, position }));
    body.appendChild(row);
  }

  function clearWriting() {
    writingTimers.forEach(timer => window.clearTimeout(timer));
    writingTimers = [];
  }

  function writeLetter(delay = 85) {
    clearWriting();
    const images = [...letterView.querySelectorAll('.handwritten-glyph')];
    images.forEach(image => {
      image.style.clipPath = '';
      image.style.opacity = '';
    });
    if (reduceMotion.matches) {
      dialog.classList.remove('is-writing');
      return;
    }
    dialog.classList.add('is-writing');
    images.forEach(image => image.decode().catch(() => {}));
    if (!dialog.open || letterView.hidden) return;
    writingFrames.forEach((frame, index) => {
      writingTimers.push(window.setTimeout(() => {
        frame.image.style.clipPath = `inset(0 ${100 - frame.position}% 0 0)`;
      }, index * delay));
    });
  }

  function updateScrollState() {
    requestAnimationFrame(() => sheet.classList.toggle('is-scrollable', sheet.scrollHeight > sheet.clientHeight + 4));
  }

  function showArchive() {
    clearWriting();
    dialog.classList.remove('is-reading', 'is-writing');
    letterView.hidden = true;
    archiveView.hidden = false;
    sheet.scrollTop = 0;
    updateScrollState();
  }

  function selectLetter(id) {
    const item = letterArchive.find(entry => entry.id === id);
    if (!item) return;
    clearWriting();
    selectedId = id;
    archiveView.hidden = true;
    letterView.hidden = false;
    dialog.classList.add('is-reading');
    backButton.focus({ preventScroll: true });
    document.querySelector('#letter-correspondents').textContent = item.author || '天天 → 晴晴';
    document.querySelector('#letter-date').textContent = item.detailDate || item.date;
    document.querySelector('#letter-detail-title').textContent = item.title;
    const body = document.querySelector('#letter-body');
    body.replaceChildren();
    writingFrames = [];
    if (item.kind === 'handwriting') (item.lines || letterLines).forEach(line => appendLine(body, line));
    else if (item.parts) item.parts.forEach(part => appendLine(body, part, part.name));
    else appendLine(body, { ...item, text: `${item.title}。${item.preview}` }, 'drawing-line');
    sheet.scrollTop = 0;
    updateScrollState();
    writeLetter(item.writeDelay || 85);
  }

  function openLetter() {
    if (dialog.open) return;
    if (typeof letterArchive === 'undefined') {
      const attempt = Number(trigger.dataset.loadAttempt || 0);
      if (attempt > 30) return;
      trigger.dataset.loadAttempt = attempt + 1;
      trigger.setAttribute('aria-busy', 'true');
      window.setTimeout(openLetter, 150);
      return;
    }
    delete trigger.dataset.loadAttempt;
    trigger.removeAttribute('aria-busy');
    buildArchive();
    showArchive();
    window.clearTimeout(closeTimer);
    dialog.classList.remove('is-closing');
    document.body.classList.add('letter-open');
    dialog.showModal();
    updateScrollState();
  }

  function closeLetter() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    clearWriting();
    sheet.style.transform = '';
    sheet.style.opacity = '';
    sheet.style.transition = '';
    dialog.classList.add('is-closing');
    closeTimer = window.setTimeout(() => dialog.close(), reduceMotion.matches ? 0 : 160);
  }

  function resetGesture() {
    gesture = undefined;
    sheet.style.transform = '';
    sheet.style.opacity = '';
    sheet.style.transition = '';
  }

  trigger.addEventListener('click', openLetter);
  closeButton.addEventListener('click', closeLetter);
  backButton.addEventListener('click', () => {
    showArchive();
    document.querySelector(`[data-letter-id="${selectedId}"]`)?.focus();
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeLetter();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeLetter();
  });
  dialog.addEventListener('close', () => {
    showArchive();
    document.body.classList.remove('letter-open');
    dialog.classList.remove('is-closing');
    resetGesture();
    trigger.focus();
  });
  sheet.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || event.target.closest('button')) return;
    const onHandle = event.target.closest('#letter-swipe-zone');
    if (!onHandle && sheet.classList.contains('is-scrollable')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, delta: 0 };
    sheet.setPointerCapture(event.pointerId);
    sheet.style.transition = 'none';
  });
  sheet.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const horizontal = Math.abs(event.clientX - gesture.x);
    const vertical = event.clientY - gesture.y;
    if (horizontal > Math.abs(vertical)) return;
    gesture.delta = Math.min(0, vertical);
    sheet.style.transform = `translateY(${gesture.delta}px)`;
    sheet.style.opacity = String(Math.max(.55, 1 + gesture.delta / 400));
  });
  sheet.addEventListener('pointerup', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const shouldClose = gesture.delta < -72;
    resetGesture();
    if (shouldClose) closeLetter();
  });
  sheet.addEventListener('pointercancel', resetGesture);
  window.addEventListener('resize', updateScrollState);
}

renderSchedule();
renderDate();
renderWeek();
updateNow();
initPhotos();
initNavigation();
initLetter();
window.setInterval(updateNow, 30000);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    let canReloadOnUpdate = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!canReloadOnUpdate) {
        canReloadOnUpdate = true;
        return;
      }
      if (reloading) return;
      reloading = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
