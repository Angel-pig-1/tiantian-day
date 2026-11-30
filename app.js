const schedule = [
  { start: '07:40', end: '08:00', title: '起床，迎接今天', shortTitle: '天天起床', detail: '喝温水，晒一会儿太阳' },
  { start: '08:00', end: '08:30', title: '早餐 · 咖啡', detail: '早餐后喝，低因优先' },
  { start: '08:30', end: '11:30', title: '论文深度写作', detail: '专注写作，只做一个任务' },
  { start: '11:30', end: '12:00', title: '收尾缓冲', detail: '记下下一步，不开新任务' },
  { start: '12:00', end: '13:00', title: '午餐 · 散步', detail: '清淡一些，主食和蛋白质要吃够' },
  { start: '13:00', end: '14:00', title: '午后缓冲', detail: '喝水，散步，慢慢进入午后' },
  { start: '14:00', end: '14:50', title: '午睡一会儿', detail: '好好休息 50 分钟' },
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

const photos = [
  { src: 'assets/photo-1.webp', position: '50% 48%', mobilePosition: '58% 50%' },
  { src: 'assets/photo-2.webp', position: '50% 43%', mobilePosition: '54% 50%' },
  { src: 'assets/photo-3.webp', position: '50% 44%', mobilePosition: '50% 45%' },
  { src: 'assets/photo-4.webp', position: '50% 43%', mobilePosition: '50% 44%' }
];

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
      <time class="schedule-time">${item.start}—${item.end}</time>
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
    element.classList.toggle('is-current', index === state.index);
    element.classList.toggle('is-past', index < state.index && state.index !== schedule.length - 1);
    element.querySelector('.schedule-state').textContent = index === state.index ? '进行中' : index < state.index && state.index !== schedule.length - 1 ? '已完成' : '';
    if (index === state.index) element.setAttribute('aria-current', 'true');
    else element.removeAttribute('aria-current');
  });

  const completed = state.index === schedule.length - 1 ? 13 : state.index;
  document.querySelector('#completed-count').textContent = `${completed} / ${schedule.length}`;
  document.querySelector('#day-progress-bar').style.width = `${(state.index + state.progress / 100) / schedule.length * 100}%`;
}

function renderDate() {
  const date = new Date();
  const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'long' }).format(date);
  const dateLabel = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(date);
  document.querySelector('#today-label').textContent = `${dateLabel} · ${weekday}`;
}

function renderWeek(selected = todayIndex()) {
  const tabs = document.querySelector('#week-tabs');
  if (!tabs.children.length) {
    week.forEach((item, index) => {
      const button = document.createElement('button');
      button.className = 'week-tab';
      button.type = 'button';
      button.id = `week-tab-${index}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'week-panel');
      button.innerHTML = `${item.day}${index === todayIndex() ? '<span class="today-dot" aria-label="今天"></span>' : ''}`;
      button.addEventListener('click', () => selectWeekDay(index));
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const next = (index + direction + week.length) % week.length;
        selectWeekDay(next);
        tabs.children[next].focus();
      });
      tabs.appendChild(button);
    });
  }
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
      <p>把夜晚留给喜欢的事，到了 23:00 就安心休息。</p>
    </article>
  `;
  if (animate) {
    panel.classList.remove('is-changing');
    requestAnimationFrame(() => panel.classList.add('is-changing'));
  }
}

const heroImages = [...document.querySelectorAll('.hero-photo')];
const dotsContainer = document.querySelector('#photo-dots');
let photoIndex = Math.floor(Math.random() * photos.length);
let visibleImage = 0;
let photoTimer;

function applyPhotoPosition(image, photo) {
  image.style.objectPosition = window.matchMedia('(max-width: 640px)').matches ? photo.mobilePosition : photo.position;
}

function setPhoto(index, userInitiated = false) {
  const nextImage = heroImages[1 - visibleImage];
  const currentImage = heroImages[visibleImage];
  photoIndex = index;
  nextImage.src = photos[index].src;
  applyPhotoPosition(nextImage, photos[index]);
  const reveal = () => {
    nextImage.classList.add('is-visible');
    currentImage.classList.remove('is-visible');
    visibleImage = 1 - visibleImage;
  };
  if (nextImage.complete) reveal();
  else nextImage.addEventListener('load', reveal, { once: true });
  [...dotsContainer.children].forEach((dot, dotIndex) => {
    dot.classList.toggle('active', dotIndex === index);
    dot.setAttribute('aria-current', dotIndex === index ? 'true' : 'false');
  });
  if (userInitiated) restartPhotoTimer();
}

function randomPhoto() {
  let next = photoIndex;
  while (next === photoIndex) next = Math.floor(Math.random() * photos.length);
  setPhoto(next, true);
}

function restartPhotoTimer() {
  window.clearInterval(photoTimer);
  photoTimer = window.setInterval(randomPhoto, 12000);
}

function initPhotos() {
  photos.forEach((photo, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'photo-dot';
    dot.setAttribute('aria-label', `显示第 ${index + 1} 张照片`);
    dot.addEventListener('click', () => setPhoto(index, true));
    dotsContainer.appendChild(dot);
    if (index > 0) {
      const preload = new Image();
      preload.src = photo.src;
    }
  });
  heroImages[0].src = photos[photoIndex].src;
  applyPhotoPosition(heroImages[0], photos[photoIndex]);
  [...dotsContainer.children].forEach((dot, index) => dot.classList.toggle('active', index === photoIndex));
  document.querySelector('#shuffle-photo').addEventListener('click', randomPhoto);
  document.addEventListener('visibilitychange', () => document.hidden ? window.clearInterval(photoTimer) : restartPhotoTimer());
  window.matchMedia('(max-width: 640px)').addEventListener('change', () => {
    heroImages.forEach(image => {
      const index = photos.findIndex(photo => image.src.endsWith(photo.src));
      if (index >= 0) applyPhotoPosition(image, photos[index]);
    });
  });
  restartPhotoTimer();
}

function initNavigation() {
  const links = [...document.querySelectorAll('.nav-link, .mobile-nav-link')];
  const sections = ['now', 'day', 'week'].map(id => document.getElementById(id));
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${visible.target.id}`));
  }, { rootMargin: '-20% 0px -55% 0px', threshold: [0, .1, .5] });
  sections.forEach(section => observer.observe(section));
}

renderSchedule();
renderDate();
renderWeek();
updateNow();
initPhotos();
initNavigation();
window.setInterval(updateNow, 30000);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
