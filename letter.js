const letterLines = [{"name":"salutation","text":"晴晴：","src":"assets/letter/salutation.webp","width":245,"height":107,"steps":[45.714,80.408,100]},{"name":"line-1","text":"这是天天！天天看到了晴晴给天天做的计划，好","src":"assets/letter/line-1.webp","width":1445,"height":110,"steps":[7.612,12.803,16.609,21.453,24.567,30.104,34.256,38.408,41.869,43.599,47.059,51.765,57.093,62.284,66.436,70.934,77.163,82.353,91.349,94.325,100]},{"name":"line-2","text":"感动好感动！有晴晴做女朋友天天感到好幸福！","src":"assets/letter/line-2.webp","width":1500,"height":114,"steps":[6.667,12.133,17.733,23.2,28.667,31.2,35.333,40.667,47.2,55.667,59.867,64.0,68.933,72.733,78.0,82.8,88.333,91.867,94.133,97.0,100]},{"name":"line-3","text":"接下来，我们一起加油吧！一起努力、相爱、结婚，好吗？","src":"assets/letter/line-3.webp","width":1550,"height":112,"steps":[6.129,9.677,13.871,15.935,20.516,25.161,27.871,32.903,37.419,42.258,48.065,50.839,53.548,56.387,63.226,66.129,68.71,72.903,76.774,78.71,82.581,87.097,89.032,93.548,97.419,100]},{"name":"line-4","text":"天天爱你！爱全部的你，任何时候的你，直至灵魂。","src":"assets/letter/line-4.webp","width":1430,"height":115,"steps":[5.804,10.0,14.545,18.671,22.378,27.273,32.168,37.063,41.399,47.203,49.301,54.685,59.79,65.035,69.93,74.336,79.58,81.469,85.874,89.51,93.007,97.203,100]},{"name":"signature","text":"天天","src":"assets/letter/signature.webp","width":195,"height":93,"steps":[53.846,100]},{"name":"date","text":"2026.12.1","src":"assets/letter/date.webp","width":270,"height":90,"steps":[100]}];
const letterArchive = [
  {
    id: 'postcard-from-qingqing',
    title: '晴晴寄来的明信片',
    preview: '我爱你。想要明亮的日子，和你一起，靠着沙滩和大海。',
    author: '晴晴 → 天天',
    date: '2026.12.2 · 13:45 收到',
    detailDate: '写于 2026.12.1 晚 · 收于 2026.12.2 13:45',
    group: '2026 年 12 月',
    sort: '2026-12-02T13:45:00',
    kind: 'drawing',
    name: 'postcard-full',
    text: '晴晴写给天天的明信片。我爱你，我想要明亮的日子，和你一起。',
    src: 'assets/letter/postcard.webp',
    width: 1600,
    height: 1120,
    stepCount: 30
  },
  {
    id: 'believe-in-us',
    title: 'Believe in us',
    preview: '要相信自己，相信晴晴，believe in us!',
    date: '2026.12.2 · 11:33',
    group: '2026 年 12 月',
    sort: '2026-12-02T11:33:00',
    kind: 'drawing',
    name: 'believe-full',
    text: '晴晴：昨晚和晴晴 talk so much! 天天知道了，要相信自己，相信晴晴，believe in us!',
    src: 'assets/letter/believe-full.webp',
    width: 1190,
    height: 550,
    stepCount: 40
  },
  {
    id: 'note-today',
    title: '今天的晴晴',
    preview: '无关你的变化，我都 love you! 天天爱你！',
    date: '2026.12.1 · 15:00',
    group: '2026 年 12 月',
    sort: '2026-12-01T16:00:00',
    kind: 'drawing',
    src: 'assets/letter/note-today.webp',
    width: 1800,
    height: 437,
    parts: [
      { name: 'note-line-1', text: '今天晴晴长了新痘痘，有些难过，但是，天天眼里', src: 'assets/letter/note-line-1.webp', width: 1800, height: 170, steps: [12.18,16.36,20.55,24.73,28.91,33.09,37.27,41.45,45.64,49.82,54,58.18,62.36,66.55,70.73,74.91,79.09,83.27,87.45,91.64,95.82,100] },
      { name: 'note-line-2', text: '的晴晴就是晴晴，无关你的变化，我都 love you!', src: 'assets/letter/note-line-2.webp', width: 1800, height: 150, steps: [3.7,7.41,11.11,14.81,18.52,22.22,25.93,29.63,33.33,37.04,40.74,44.44,48.15,51.85,55.56,59.26,62.96,66.67,70.37,74.07,77.78,81.48,85.19,88.89,92.59,96.3,100] },
      { name: 'note-line-3', text: '天天爱你！', src: 'assets/letter/note-line-3.webp', width: 1800, height: 137, steps: [28,46,64,82,100] }
    ]
  },
  {
    id: 'drawing',
    title: '晴晴打工',
    preview: '加油！下班见',
    date: '2026.12.1 · 15:00',
    group: '2026 年 12 月',
    sort: '2026-12-01T15:00:00',
    kind: 'drawing',
    src: 'assets/letter/drawing.webp',
    width: 1380,
    height: 650,
    parts: [
      { name: 'drawing-title', text: '晴晴打工', src: 'assets/letter/drawing-title.webp', width: 515, height: 205, steps: [25,50,75,100] },
      { name: 'drawing-art', text: '晴晴打工的兔子画', src: 'assets/letter/drawing-art.webp', width: 760, height: 650, steps: [20,40,60,80,100] },
      { name: 'drawing-note', text: '加油！下班见', src: 'assets/letter/drawing-note.webp', width: 625, height: 215, steps: [16.67,33.33,50,66.67,83.33,100] }
    ]
  },
  {
    id: 'first-letter',
    title: '给晴晴的第一封信',
    preview: '天天爱你！爱全部的你，任何时候的你，直至灵魂。',
    date: '12 月 1 日',
    group: '2026 年 12 月',
    sort: '2026-12-01T12:00:00',
    kind: 'handwriting'
  }
];
