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


  /* 지붕 순서 맞히기 */
  const pool = $('#rgPool'), ground = $('#rgGround'), msg = $('#rgMsg'), reset = $('#rgReset');
  if (pool) {
    const roofs = $$('.roofline li').map((li, i) => ({ i, svg: $('svg', li).outerHTML, date: $('b', li).textContent, name: $('strong', li).textContent }));
    let next = 0;
    const deal = () => {
      next = 0; pool.innerHTML = ''; ground.innerHTML = '';
      msg.textContent = '가장 먼저 예배드린 지붕은 어느 것일까요?';
      roofs.map(r => r).sort(() => Math.random() - .5).forEach(r => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'rg-card';
        b.innerHTML = `${r.svg}<span>${r.name}</span>`; b.setAttribute('aria-label', r.name);
        b.addEventListener('click', () => {
          if (r.i === next) {
            const li = document.createElement('li'); li.innerHTML = `${r.svg}<b>${r.date}</b><span>${r.name}</span>`; ground.appendChild(li);
            b.remove(); next++;
            msg.textContent = next < roofs.length ? `맞았습니다. ${r.date} ${r.name}. 다음 지붕은?` : '여섯 지붕이 모두 섰습니다. 천막에서 유리 건물까지, 서른다섯 해의 순서입니다.';
          } else {
            b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
            msg.textContent = `‘${r.name}’은 아직 차례가 아닙니다. ${next ? roofs[next - 1].name + ' 다음' : '가장 먼저'} 지붕을 찾아보세요.`;
          }
        });
        pool.appendChild(b);
      });
    };
    reset.addEventListener('click', deal);
    deal();
  }
})();
