(() => {
  const wallView = document.querySelector('#gallery-wall-view');
  const vinylView = document.querySelector('#vinyl-view');
  const tabs = [...document.querySelectorAll('[data-gallery-view]')];
  const audio = document.querySelector('#vinyl-audio');
  const disc = document.querySelector('#vinyl-disc');
  const visual = document.querySelector('.vinyl-visual');
  const playButton = document.querySelector('#vinyl-play');
  const progress = document.querySelector('#vinyl-progress');
  const status = document.querySelector('#vinyl-status');
  let selected = 0;
  let vinylVisible = false;

  function selectView(view) {
    const vinyl = view === 'vinyl';
    vinylVisible = vinyl;
    wallView.hidden = vinyl;
    vinylView.hidden = !vinyl;
    tabs.forEach(tab => {
      const active = tab.dataset.galleryView === view;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    if (vinylVisible) upgradeRecord(selected);
  }

  function upgradeRecord(index) {
    const record = vinylRecords[index];
    const image = new Image();
    image.src = record.thumb;
    image.decode().then(() => {
      if (!vinylVisible || selected !== index) return;
      document.querySelector('#vinyl-cover-image').src = record.thumb;
      document.querySelector('#vinyl-label-image').src = record.thumb;
    }).catch(() => {});
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectView(tab.dataset.galleryView));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      selectView(tabs[next].dataset.galleryView);
      tabs[next].focus();
    });
  });

  function selectRecord(index) {
    selected = index;
    const record = vinylRecords[index];
    document.querySelector('#vinyl-cover-image').src = record.preview || record.thumb;
    document.querySelector('#vinyl-cover-image').alt = record.alt;
    document.querySelector('#vinyl-label-image').src = record.preview || record.thumb;
    document.querySelector('#vinyl-title').textContent = record.title;
    document.querySelector('#vinyl-caption').textContent = `${record.birthday ? '农历生日 · ' : ''}${record.alt}`;
    document.querySelectorAll('[data-vinyl-index]').forEach((button, buttonIndex) => {
      button.setAttribute('aria-pressed', String(buttonIndex === index));
    });
    if (vinylVisible) upgradeRecord(index);
  }

  vinylRecords.forEach((record, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'vinyl-shelf-item';
    button.dataset.vinylIndex = index;
    button.setAttribute('aria-pressed', String(index === selected));
    button.setAttribute('aria-label', `选择唱片：${record.title}`);
    const image = document.createElement('img');
    image.src = record.preview || record.thumb;
    image.alt = '';
    image.width = 160;
    image.height = 160;
    const label = document.createElement('span');
    label.textContent = record.title;
    button.append(image, label);
    button.addEventListener('click', () => selectRecord(index));
    document.querySelector('#vinyl-shelf').appendChild(button);
  });

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '00:00';
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  }

  function setPlaying(playing) {
    disc.classList.toggle('is-spinning', playing);
    visual.classList.toggle('is-playing', playing);
    playButton.setAttribute('aria-label', playing ? '暂停 A Thousand Years' : '播放 A Thousand Years');
    playButton.innerHTML = playing
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"/></svg>';
  }

  playButton.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); return; }
    try {
      await audio.play();
      status.textContent = '';
    } catch {
      status.textContent = '音乐暂时无法播放，请再试一次。';
    }
  });
  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => { setPlaying(false); status.textContent = '播放完毕，再听一遍吧。'; });
  audio.addEventListener('loadedmetadata', () => {
    progress.disabled = false;
    document.querySelector('#vinyl-duration').textContent = formatTime(audio.duration);
  });
  audio.addEventListener('timeupdate', () => {
    progress.value = audio.duration ? Math.round(audio.currentTime / audio.duration * 1000) : 0;
    document.querySelector('#vinyl-current-time').textContent = formatTime(audio.currentTime);
  });
  audio.addEventListener('error', () => { status.textContent = '音乐加载失败，请检查网络后再试。'; });
  progress.addEventListener('input', () => {
    if (audio.duration) audio.currentTime = Number(progress.value) / 1000 * audio.duration;
  });

  selectRecord(0);
})();
