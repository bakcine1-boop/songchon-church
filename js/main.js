(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav, progress, active link */
  const nav = $('#nav'), bar = $('.progress');
  const darkSecs = $$('.hero, .dark, .scene, .epi');
  const links = $$('.nav ul a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const rail = $('.rail'), railLinks = rail ? $$('a', rail) : [];
  const story = $('#story-scenes');
  let ticking = false;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const probe = 70;
    const overDark = darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    const inHero = $('.hero').getBoundingClientRect().bottom > probe;
    nav.classList.toggle('solid', !overDark);
    nav.classList.toggle('dark', overDark && !inHero);
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s; });
    links.forEach(a => a.classList.toggle('on', cur && a.getAttribute('href') === '#' + cur.id));
    if (rail && story) { const r = story.getBoundingClientRect(); rail.classList.toggle('show', r.top < innerHeight * .5 && r.bottom > innerHeight * .5); }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* mobile menu */
  const btn = $('.menu-btn'), sheet = $('#sheet');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    sheet.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* reveal */
  const rvs = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rvs.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(el => io.observe(el));
  }
  requestAnimationFrame(() => $$('.hero .rv').forEach(el => el.classList.add('in')));

  /* scenes */
  const scenes = $$('.scene');
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('inview'); railLinks.forEach(a => a.classList.toggle('on', a.dataset.r === e.target.id)); }
    }), { threshold: 0.45 });
    scenes.forEach(s => so.observe(s));
  } else scenes.forEach(s => s.classList.add('inview'));

  /* route map: list <-> pins */
  const stops = $$('.stops li'), pins = $$('.map .pin');
  const setStop = id => {
    stops.forEach(s => s.classList.toggle('on', s.dataset.id === id));
    pins.forEach(p => { const on = p.dataset.id === id; p.querySelector('circle.ring').setAttribute('r', on ? 22 : 0); });
  };
  stops.forEach(s => { s.addEventListener('mouseenter', () => setStop(s.dataset.id)); s.addEventListener('click', () => setStop(s.dataset.id)); });
  pins.forEach(p => p.addEventListener('click', () => setStop(p.dataset.id)));
  if (stops[0]) setStop(stops[0].dataset.id);

  /* youtube click-to-play */
  $$('.yt').forEach(b => {
    const go = () => {
      if (b.classList.contains('on')) return;
      b.classList.add('on');
      const f = document.createElement('iframe');
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.title = b.getAttribute('aria-label') || '영상';
      f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0&playsinline=1${b.dataset.start ? '&start=' + b.dataset.start : ''}`;
      b.innerHTML = ''; b.appendChild(f);
    };
    b.addEventListener('click', go);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });


  /* 다음 세대 퀴즈 */
  const qz = $('#quiz');
  if (qz) {
    const Q = [
      ['1991년 10월, 송촌장로교회가 첫 예배를 드린 곳은 어디일까요?', ['밭에 친 비닐하우스 천막', '새마을금고 3층', '붉은 벽돌 예배당'], 0, '대덕구 중리동 산2번지 밭의 비닐하우스였습니다. 장년 열한 명, 어린이 일곱 명이 모였습니다.'],
      ['천막 다음으로 교회가 들어간 집은 누가 마련했을까요?', ['구청', '두 성도가 사서 바쳤습니다', '다른 교회가 빌려주었습니다'], 1, '윤정중·조순연 권사가 송촌동 192-1번지 주택을 사서 교회에 바쳤습니다.'],
      ['교회본관 정면에 붙은 두 글자 Α와 Ω는 무슨 뜻일까요?', ['처음과 마지막', '빛과 소금', '믿음과 소망'], 0, '그리스어 알파벳의 처음과 끝 글자로, 처음과 마지막을 주관하시는 하나님을 뜻합니다.'],
      ['교회가 해마다 충무체육관에서 연 잔치에 초대한 분들은?', ['어린이', '할아버지 할머니', '외국인 노동자'], 1, '‘할아버지 할머니 초청 행복축제’입니다. 2010년에는 5,700명이 모였다고 전해집니다.'],
      ['송촌장로교회가 시작해 전국 공모전으로 키운 운동은?', ['정직운동', '나무 심기 운동', '절약 운동'], 0, '‘나부터 정직’. 2015년 발대식을 열었고 지금은 한국정직운동본부가 UCC 공모전을 엽니다.']
    ];
    let i = 0, score = 0;
    const qEl = $('.qz-q', qz), oEl = $('.qz-opts', qz), fb = $('.qz-fb', qz), nx = $('.qz-next', qz), n = $('.qz-n', qz);
    const show = () => {
      const [q, opts] = Q[i];
      n.textContent = `${i + 1} / ${Q.length}`; qEl.textContent = q; fb.textContent = ''; nx.hidden = true; oEl.innerHTML = '';
      opts.forEach((o, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.addEventListener('click', () => pick(k, b)); oEl.appendChild(b); });
    };
    const pick = (k, btn) => {
      const ans = Q[i][2];
      $$('button', oEl).forEach((b, x) => { b.disabled = true; if (x === ans) b.classList.add('ok'); });
      if (k === ans) score++; else btn.classList.add('no');
      fb.textContent = (k === ans ? '맞았습니다. ' : '아쉽습니다. ') + Q[i][3];
      nx.textContent = i < Q.length - 1 ? '다음 문제' : '결과 보기'; nx.hidden = false;
    };
    let done = false;
    nx.addEventListener('click', () => {
      if (done) { done = false; i = 0; score = 0; show(); return; }
      if (i < Q.length - 1) { i++; show(); return; }
      done = true;
      n.textContent = '끝'; qEl.textContent = `다섯 문제 가운데 ${score}문제를 맞혔습니다.`; oEl.innerHTML = '';
      fb.textContent = '천막에서 시작한 서른다섯 해의 이야기를 함께 기억해 주세요.'; nx.textContent = '처음부터 다시'; nx.hidden = false;
    });
    show();
  }

  /* countdown to 2027-05-30 (KST) */
  const dd = $('#dday');
  if (dd) {
    const target = new Date('2027-04-02T00:00:00+09:00').getTime();
    const days = Math.ceil((target - Date.now()) / 86400000);
    dd.firstChild.nodeValue = days > 0 ? days : (days === 0 ? 'D-Day' : '120');
    const lbl = $('#ddayLbl'); if (days <= 0 && lbl) lbl.textContent = '창립 120주년을 맞았습니다';
  }
})();
