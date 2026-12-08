/* way to go — 화면 전환과 애니메이션 */
(() => {
  const STAGE_W = 2560, STAGE_H = 1440, CONTENT_W = 2140;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.getElementById('stage');
  const viewport = document.getElementById('viewport');
  const panels = [...document.querySelectorAll('.panel')];
  const tabs = [...document.querySelectorAll('.tab')];
  // 스탠바이미(webOS) 등 느린 TV 기기: 무거운 흐림 효과·그림자를 빼서 가볍게
  const LITE = /Web0S|webOS|SmartTV|NetCast/i.test(navigator.userAgent) || !!(window.PalmSystem || window.webOSSystem) || location.protocol === 'file:' || /[?&]lite\b/.test(location.search);
  document.documentElement.classList.toggle('lite', LITE);
  const blur = (px) => (LITE ? {} : { filter: `blur(${px}px)` });
  // 스탠바이미 앱: 사진은 기기 안 파일이라 처음에 다 불러 두고 미리 풀어 둠
  // (나중에 불러오기(lazy)면 페이지를 넘기는 순간 사진을 읽고 푸느라 화면이 턱 걸림)
  if (LITE) {
    document.querySelectorAll('img').forEach((im) => {
      if (im.loading === 'lazy') im.loading = 'eager';
      if (im.decode) im.decode().catch(() => {});
    });
  }

  /* ---------- 화면 모드: 가로 = 2560×1440 무대, 세로 = 위아래 스크롤 ---------- */
  const MOBILE_W = 780; // 세로 화면은 폭 780px 기준으로 만들고 화면 폭에 맞게 확대/축소
  const isPortrait = () => window.innerHeight > window.innerWidth;
  const MOBILE = isPortrait();
  document.documentElement.classList.toggle('m', MOBILE);

  function fit() {
    if (MOBILE) {
      const z = window.innerWidth / MOBILE_W;
      stage.style.zoom = z;
      stage.style.setProperty('--screen-h', `${window.innerHeight / z}px`);
      const mnav = document.querySelector('.m-nav');
      if (mnav) mnav.style.zoom = z;
      return;
    }
    const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stage.style.transform = `scale(${s}) translate(-50%, -50%)`;
  }
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (isPortrait() !== MOBILE) { location.reload(); return; }
    if (MOBILE && window.innerWidth === lastW) return; // 휴대폰 주소창 높이 변화는 무시
    lastW = window.innerWidth;
    fit();
  });
  fit();

  // 스탠바이미 앱 (애옹님 요청): 제안-4(As is / To be) 페이지는 빼고, 제안의 페이지 점 개수도 그만큼 줄임
  if (LITE) {
    const p4 = document.querySelector('.s-prop4');
    if (p4) {
      const panel = p4.closest('.panel');
      p4.remove();
      const d = panel && panel.querySelector('.dots');
      if (d) d.dataset.count = panel.querySelectorAll('.slide').length;
    }
  }
  /* ---------- 슬라이드 순서 (섹션, 하위 페이지) ---------- */
  const order = [];
  panels.forEach((p) => {
    const sec = +p.dataset.sec;
    const n = p.querySelectorAll('.slide').length;
    for (let i = 0; i < n; i++) order.push({ sec, sub: i });
  });

  // 점 표시 만들기
  panels.forEach((p) => {
    const dots = p.querySelector('.dots');
    if (!dots) return;
    const sec = +p.dataset.sec;
    for (let i = 0; i < +dots.dataset.count; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `${i + 1}번째 페이지`);
      b.addEventListener('click', () => go(order.findIndex((o) => o.sec === sec && o.sub === i)));
      dots.appendChild(b);
    }
  });

  let pos = 0;
  let busy = false, queued = -1;
  let current = { sec: 0, sub: 0 };

  function setTabs(sec) {
    tabs.forEach((t) => {
      const s = +t.dataset.sec;
      t.classList.toggle('is-left', s <= sec);
      t.classList.toggle('is-current', s === sec);
      t.setAttribute('aria-current', s === sec ? 'true' : 'false');
    });
  }
  function setDots(sec, sub) {
    const dots = panels[sec].querySelector('.dots');
    if (!dots) return;
    [...dots.children].forEach((d, i) => d.classList.toggle('is-active', i === sub));
  }
  function slideEl(sec, sub) {
    return panels[sec].querySelectorAll('.slide')[sub];
  }

  /* ---------- 넘김 안내: 표지에서만 보임 ---------- */
  const GUIDE_UNTIL = 0; // 표지에서만
  const guide = document.getElementById('swipeGuide');
  function setGuide(p, sec, animate) {
    if (!guide || MOBILE) return;
    const on = p <= GUIDE_UNTIL;
    guide.classList.toggle('is-on', on);
    guide.classList.toggle('on-cover', p === 0);
    stage.classList.toggle('guide-on', on);
    // 안내는 지금 열린 페이지 기준: 오른쪽 위(숫자 탭 바로 왼쪽), 아래 가운데
    const l = tabs.filter((t) => +t.dataset.sec <= sec).length * 84;
    const r = tabs.filter((t) => +t.dataset.sec > sec).length * 84;
    const v = { '--guide-l': l + 'px', '--guide-r': r + 'px' };
    if (animate && !reduceMotion && !LITE) gsap.to(guide, { ...v, duration: 1.0, ease: 'power3.inOut' });
    else gsap.set(guide, v);
  }

  /* ---------- 이동 ---------- */
  function go(target) {
    if (target < 0 || target >= order.length || target === pos) return;
    if (busy) return; // 넘기는 중 입력은 버림 (모아 뒀다 나중에 넘어가면 리모컨·터치가 늦게 먹는 것처럼 보임)
    const from = order[pos];
    const to = order[target];
    busy = true;
    panels[to.sec].classList.add('is-vis'); // 스탠바이미: 보이는 칸만 그림 (아래 CSS의 content-visibility)
    leave(slideEl(from.sec, from.sub));

    const dur = reduceMotion ? 0 : (LITE ? 0.25 : 1.0);
    const EASE = LITE ? 'power3.out' : 'power3.inOut'; // 스탠바이미: 손 떼자마자 바로 움직이기 시작하게
    const tl = gsap.timeline({ onComplete: () => { busy = false; panels.forEach((p, i) => p.classList.toggle('is-vis', i === current.sec)); prebuildSoon(); const qt = queued; queued = -1; if (qt >= 0) go(qt); } });

    if (from.sec !== to.sec) {
      const track = panels[to.sec].querySelector('.track');
      gsap.set(track, { x: -to.sub * CONTENT_W });
      setTabs(to.sec);
      if (LITE) {
        // 스탠바이미: 폭을 매 프레임 바꾸면 화면 전체를 다시 계산·다시 그려서 버벅임 → 폭은 한 번에 바꾸고 위치(transform)만 움직임
        const fp = panels[from.sec], tp = panels[to.sec];
        const lo = Math.min(from.sec, to.sec), hi = Math.max(from.sec, to.sec);
        const kids = [...panels[lo].parentElement.children];
        const moving = kids.slice(kids.indexOf(panels[lo]) + 1, kids.indexOf(panels[hi]) + 1);
        const dx = to.sec > from.sec ? CONTENT_W : -CONTENT_W;
        gsap.set(fp, { width: 0, overflow: 'visible' }); // 떠나는 페이지 내용은 제자리에 둔 채 (덮이거나 밀려남)
        gsap.set(tp, { width: CONTENT_W });
        tl.fromTo(moving, { x: dx }, { x: 0, duration: dur, ease: EASE, force3D: true }, 0)
          .add(() => gsap.set(moving, { clearProps: 'transform' }))
          .add(() => gsap.set(fp, { clearProps: 'overflow' }));
      } else {
        tl.to(panels[from.sec], { width: 0, duration: dur, ease: EASE }, 0)
          .fromTo(panels[to.sec], { width: 0 }, { width: CONTENT_W, duration: dur, ease: EASE }, 0);
      }
    } else {
      const track = panels[to.sec].querySelector('.track');
      tl.to(track, { x: -to.sub * CONTENT_W, duration: reduceMotion ? 0 : (LITE ? 0.25 : 0.9), ease: EASE }, 0);
    }
    setDots(to.sec, to.sub);
    // 등장 애니메이션의 "처음 상태(숨김)"를 장면이 들어오기 전에 바로 적용해야, 넘길 때 완성된 모습이 잠깐 보였다 사라지지 않음
    enter(slideEl(to.sec, to.sub));

    pos = target;
    current = to;
    setGuide(pos, to.sec, true);
    try { history.replaceState(null, '', `#${to.sec}-${to.sub + 1}`); } catch (e) { /* 무시 */ }
  }
  const next = () => go(pos + 1);
  const prev = () => go(pos - 1);

  /* ---------- 입력: 키보드 / 휠 / 스와이프 / 클릭 ---------- */
  window.addEventListener('keydown', (e) => {
    if (MOBILE) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key) && !(e.key === 'Enter' && e.target.closest('button'))) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(order.length - 1);
  });

  let wheelLock = 0;
  viewport.addEventListener('wheel', (e) => {
    if (MOBILE) return;
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 12) return;
    const now = Date.now();
    if (now < wheelLock) return;
    wheelLock = now + 1100;
    d > 0 ? next() : prev();
  }, { passive: false });

  // 스와이프: 스탠바이미(webOS) 웹뷰는 터치가 touch / pointer / mouse 중 어느 것으로 올지 기기마다 달라서
  // 셋 다 듣고, 손을 떼기 전에 일정 거리 이상 밀리면 바로 넘김 (중간에 pointercancel 이 와도 넘어가도록)
  let sx = 0, sy = 0, tracking = false, swiped = false, swipeLock = 0;
  // 탭·버튼·카드 위에서 시작한 터치는 손이 조금 흔들려도 누르기로 보도록 더 길게 밀어야 넘어감
  let onCtl = false;
  const swipeStart = (x, y, t) => { if (MOBILE) return; sx = x; sy = y; lx = x; ly = y; tracking = true; swiped = false; onCtl = !!(t && t.closest && t.closest('.tab, button, a, [data-action], .lang')); };
  let lx = 0, ly = 0; // 마지막으로 본 손가락 위치 (터치가 중간에 취소돼도 그만큼 민 걸로 판단)
  const swipeCheck = (x, y, end) => {
    if (!end) { lx = x; ly = y; }
    if (!tracking || MOBILE) return;
    if (end) tracking = false;
    if (swiped) return;
    const dx = x - sx, dy = y - sy;
    const min = Math.max(onCtl ? 70 : 20, Math.min(window.innerWidth, window.innerHeight) * (onCtl ? 0.08 : (end ? 0.02 : 0.03)));
    if (Math.max(Math.abs(dx), Math.abs(dy)) < min) return;
    const now = Date.now();
    if (now < swipeLock) return;
    swiped = true;
    swipeLock = now + 250;
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    d < 0 ? next() : prev();
  };
  const pt = (e) => (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]) || e;
  const opts = { passive: true, capture: true };
  window.addEventListener('touchstart', (e) => { const t = pt(e); swipeStart(t.clientX, t.clientY, e.target); }, opts);
  window.addEventListener('touchmove', (e) => {
    if (!MOBILE && e.cancelable) e.preventDefault();
    const t = pt(e); swipeCheck(t.clientX, t.clientY, false);
  }, { passive: false, capture: true });
  window.addEventListener('touchend', (e) => { const t = pt(e); swipeCheck(t.clientX, t.clientY, true); }, opts);
  window.addEventListener('touchcancel', () => swipeCheck(lx, ly, true), opts);
  window.addEventListener('pointercancel', () => swipeCheck(lx, ly, true), opts);
  window.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch' || !tracking) swipeStart(e.clientX, e.clientY, e.target); }, opts);
  window.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') swipeCheck(e.clientX, e.clientY, false); }, opts);
  window.addEventListener('pointerup', (e) => swipeCheck(e.clientX, e.clientY, true), opts);
  if (!window.PointerEvent) {
    window.addEventListener('mousedown', (e) => swipeStart(e.clientX, e.clientY, e.target), opts);
    window.addEventListener('mousemove', (e) => { if (e.buttons) swipeCheck(e.clientX, e.clientY, false); }, opts);
    window.addEventListener('mouseup', (e) => swipeCheck(e.clientX, e.clientY, true), opts);
  }
  // 이미지·글자를 끌면 브라우저 기본 끌기가 시작돼 스와이프가 끊기므로 막음
  window.addEventListener('dragstart', (e) => { if (!MOBILE) e.preventDefault(); }, true);
  // 스와이프로 넘긴 직후 손 뗄 때 생기는 클릭(카드·버튼 눌림)은 무시
  window.addEventListener('click', (e) => { if (swiped && !MOBILE) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);

  tabs.forEach((t) => t.addEventListener('click', () => {
    if (MOBILE) return;
    const sec = +t.dataset.sec;
    // 지금 열린 섹션의 탭을 누르면 접히면서 앞 섹션(1번이면 표지)으로 돌아감
    const target = sec === current.sec ? sec - 1 : sec;
    go(order.findIndex((o) => o.sec === target && o.sub === 0));
  }));
  document.querySelectorAll('[data-action="next"]').forEach((b) => b.addEventListener('click', next));
  document.querySelectorAll('[data-action="home"]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (MOBILE) window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    else go(0);
  }));

  /* ---------- 페이지별 등장 애니메이션 ---------- */
  const q = (root, sel) => root.querySelectorAll(sel);
  const running = new Map();
  let marquee = null;

  // AR 글래스 출하량 그래프: 막대 → 선 → 점, 숫자 올라감
  function chartIn(el, tl, at) {
    const count = el.querySelector('.count');
    const num = { v: 0 };
    count.textContent = '+0';
    return tl.from(q(el, '.bar'), { scaleY: 0, duration: 1.0, ease: 'power3.out', stagger: 0.25 }, at + 0.1)
      .from(q(el, '.chart-line-clip'), { clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power2.inOut' }, at + 0.7)
      .from(q(el, '.bar-dot'), { scale: 0, duration: 0.4, ease: 'back.out(3)' }, at + 1.3)
      .from(q(el, '.percent'), { opacity: 0, scale: 0.6, duration: 0.5, ease: 'back.out(2.5)' }, at + 0.8)
      .to(num, { v: 449, duration: 1.2, ease: 'power2.out', onUpdate: () => { count.textContent = '+' + Math.round(num.v); } }, at + 0.8);
  }

  const intros = {
    cover(el) {
      const tl = gsap.timeline();
      tl.from(q(el, '.wtg-letter'), { yPercent: 110, opacity: 0, duration: 1.1, ease: 'power4.out', stagger: 0.08 })
        .from(q(el, '.chip'), { opacity: 0, y: 40, scale: 0.85, duration: 0.7, ease: 'back.out(2)', stagger: 0.14 }, 0.35)
        .from(q(el, '.lang, .next-hint'), { opacity: 0, y: -20, duration: 0.6, ease: 'power2.out', stagger: 0.1 }, 0.6);
      // 스탠바이미: 표지의 화살표는 숨겨져 있으므로(손 안내가 대신) 보이지 않는 반복 애니메이션을 돌리지 않음
      if (LITE) return [tl];
      const nudge = gsap.to(q(el, '.next-arrow'), { x: 16, duration: 0.8, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.4 });
      return [tl, nudge];
    },
    intro1(el) {
      const tl = gsap.timeline();
      tl.fromTo(q(el, '.bg-photo'), { scale: 1.12 }, { scale: 1, duration: 3, ease: 'power2.out' })
        .from(q(el, '.chip'), { opacity: 0, y: 30, scale: 0.8, duration: 0.6, ease: 'back.out(2)', stagger: 0.22 }, 0.9);
      return [tl];
    },
    intro2(el) {
      const tl = gsap.timeline();
      if (MOBILE) return [tl]; // 세로 화면: 카드를 넘길 때마다 따로 재생 (startMobile)
      // 제목·설명·회색 카드(제목 포함)는 처음부터 고정
      tl.from(q(el, '.news'), { opacity: 0, y: 60, rotate: (i) => [-4, 3, -2][i], duration: 0.7, ease: 'back.out(1.6)', stagger: 0.15 }, 0.7)
        .from(q(el, '.quote'), { opacity: 0, x: 60, duration: 0.7, ease: 'power3.out', stagger: 0.18 }, 0.8);
      // 세로 화면: 출하량 그래프는 카드를 넘겨 볼 때마다 따로 재생 (startMobile)
      if (!MOBILE) chartIn(el, tl, 0.7);
      return [tl];
    },
    bg1(el) {
      const tl = gsap.timeline();
      // 제목·설명·회색 영역은 처음부터 고정
      tl.from(q(el, '.bubble'), { opacity: 0, scale: 0.7, transformOrigin: '0% 100%', duration: 0.7, ease: 'back.out(1.8)', stagger: 0.35 }, 0.4)
        .from(q(el, '.bubble .hl'), { scaleX: 0, duration: 0.7, ease: 'power2.inOut', stagger: 0.35 }, 0.9)
        .from(q(el, '.bubble p b'), { backgroundSize: '0% 100%', duration: 0.7, ease: 'power2.inOut', stagger: 0.35 }, 0.9);
      if (!marquee && !reduceMotion && !(LITE && !MOBILE)) { // 스탠바이미 가로: CSS 애니메이션으로 (매 프레임 JS 없이)
        marquee = gsap.to(el.querySelector('.film-row'), { x: -2970, duration: 60, ease: 'none', repeat: -1 });
      }
      marquee && marquee.play();
      return [tl];
    },
  };

  intros.bg2 = (el) => {
    const tl = gsap.timeline();
    if (LITE) return [tl]; // 스탠바이미 앱 (애옹님 요청): 배경-2는 움직임 없이 완성된 화면 그대로
    // 제목·설명, 원 그라데이션은 피그마 그대로 고정
    if (!MOBILE) tl.from(q(el, '.ring'), { opacity: 0, scale: LITE ? 1 : 0.6, duration: 1.4, ease: 'power3.out', stagger: 0.12 }, 0.1)
      .from(q(el, '.calm-woman'), { opacity: 0, duration: 1.6, ease: 'power1.out' }, 0.7)
      .from(q(el, '.ai-char'), { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out' }, 0.6)
      .from(q(el, '.calm-col > *'), { opacity: 0, y: 24, duration: 0.6, ease: 'power3.out', stagger: 0.1 }, 1.0);
    // 계속 움직이는 효과: 점선 원이 천천히 돌고, 빛이 숨 쉬듯 커졌다 작아짐, AI 캐릭터는 살짝 떠 있음
    // 스탠바이미(가벼운 모드)에선 큰 원 3개 회전은 빼고 (화면 전체를 매 프레임 다시 그려서 버벅임)
    const loops = [
      ...(LITE ? [] : [
        gsap.to(q(el, '.ring-1'), { rotation: 360, duration: 240, ease: 'none', repeat: -1 }),
        gsap.to(q(el, '.ring-2'), { rotation: -360, duration: 160, ease: 'none', repeat: -1 }),
        gsap.to(q(el, '.ring-3'), { rotation: 360, duration: 120, ease: 'none', repeat: -1 }),
      ]),
      LITE && !MOBILE ? null : gsap.to(q(el, '.ai-char'), { y: -12, duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.5 }), // 스탠바이미 가로는 CSS로
    ];
    return [tl, ...loops].filter(Boolean);
  };

  intros.bg3 = (el) => {
    const tl = gsap.timeline();
    const chips = q(el, '.chip');
    const morph = el.querySelector('.morph');
    const from = morph.querySelector('.m-from'), to = morph.querySelector('.m-to');
    const after = [...chips].slice([...chips].indexOf(morph) + 1); // 바뀌는 블럭 뒤의 블럭(할까?)
    const pad = morph.offsetWidth - from.offsetWidth;
    const fromW = morph.offsetWidth, toW = to.offsetWidth + pad;
    el.classList.remove('is-morphed');
    // 할까? 블럭이 옮겨 갈 자리 = 애니메이션이 끝난 뒤 CSS(is-morphed)가 정하는 자리와 정확히 같게 (끝날 때 1px 튀는 현상 방지)
    let shift = 0;
    if (!MOBILE && after.length) {
      const leftOf = () => parseFloat(getComputedStyle(after[0]).left) || 0;
      const before = leftOf();
      el.classList.add('is-morphed'); const target = leftOf(); el.classList.remove('is-morphed');
      shift = target - before;
    }
    // 1) 아래 검정 글씨 먼저  2) 위 하얀 블럭들  3) 가운데 블럭이 기울어지며 문구가 바뀜
    // 가벼운 모드: 화면 가득한 사진을 확대/이동하지 않음 (넘길 때 버벅임의 주원인)
    if (!LITE) tl.fromTo(q(el, '.bg-photo'), { scale: 1.1, xPercent: -1.5 }, { scale: 1, xPercent: 0, duration: 3.2, ease: 'power2.out' }, 0);
    tl.from(q(el, '.side-fade'), { opacity: 0, duration: 1.2 }, 0.2)
      .from(chips, { opacity: 0, y: 30, scale: 0.8, duration: 0.6, ease: 'back.out(2)', stagger: 0.25 }, 0.5);
    // 세로 화면: 문구 전환은 스크롤 방향이 정함 (아래로 → 바뀜, 위로 → 원래대로)
    if (MOBILE) {
      const breathe = gsap.to(q(el, '.bg-photo img'), { scale: 1.04, duration: 9, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 3.2 });
      el._morphReady = false;
      const ready = gsap.delayedCall(1.4, () => { el._morphReady = true; });
      const reset = { revert: () => { el._morphReady = false; el._morphTl && el._morphTl.kill(); el.classList.remove('is-morphed'); gsap.set([morph, from, to], { clearProps: 'all' }); } };
      return [tl, breathe, ready, reset];
    }
    tl
      .addLabel('morph', 2.3)
      .set(morph, { width: fromW }, 'morph')
      .to(morph, { width: toW, rotation: -10, backgroundColor: '#d0e6a3', duration: 0.8, ease: 'back.out(1.7)' }, 'morph')
      .to(after, { x: shift, duration: 0.8, ease: 'back.out(1.7)' }, 'morph')
      .to(from, { yPercent: -110, opacity: 0, duration: 0.35, ease: 'power2.in' }, 'morph')
      .fromTo(to, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, 'morph+=0.3')
      .add(() => { // 끝난 뒤엔 CSS 상태로 고정 (언어를 바꿔도 폭이 맞게)
        el.classList.add('is-morphed');
        gsap.set([morph, from, to, ...after], { clearProps: 'width,transform,backgroundColor,opacity' });
      });
    // 사진이 아주 천천히 다가왔다 멀어짐
    // (스탠바이미: 화면 가득한 사진을 계속 움직이면 기기가 쉬지 못하므로 생략)
    const breathe = LITE ? null : gsap.to(q(el, '.bg-photo img'), { scale: 1.04, duration: 9, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 3.2 });
    const reset = { revert: () => el.classList.remove('is-morphed') };
    return [tl, breathe, reset].filter(Boolean);
  };

  intros.prop1 = (el) => {
    const cards = [...q(el, '.pola')];
    const slogan = el.querySelector('.prop-slogan');
    const blocks = q(el, '.prop-block > *');
    const rnd = gsap.utils.random;
    // 폴라로이드 더미의 중심 = 슬로건 자리
    const cx = slogan.offsetLeft + (MOBILE ? slogan.offsetWidth / 2 : 0); // 가로 화면은 left가 이미 가운데
    const cy = slogan.offsetTop + slogan.offsetHeight / 2;
    const w = cards[0].offsetWidth, h = cards[0].offsetHeight || w * 1.14;
    const dist = MOBILE ? 620 : 1200;
    const pile = cards.map((c, i) => ({
      x: cx - w / 2 + rnd(-50, 50), y: cy - h / 2 + rnd(-30, 30), r: rnd(-16, 16),
      a: (i / cards.length) * Math.PI * 2 + rnd(-0.25, 0.25), // 퍼져 나갈 방향
    }));
    const tl = gsap.timeline();
    tl.set(cards, { x: (i) => pile[i].x, y: (i) => pile[i].y - 60, rotation: (i) => pile[i].r, scale: 1.15, opacity: 0 }, 0)
      .set(blocks, { opacity: 0 }, 0)
      .fromTo(slogan, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0)
      // 1) 슬로건이 보이는 자리에 사진이 한 장씩 툭툭 떨어져 쌓임
      .to(cards, { y: (i) => pile[i].y, scale: 1, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.11 }, 0.1)
      .addLabel('spread', 2.0)
      // 2) 사방으로 퍼지며 사라짐
      .to(cards, {
        x: (i) => pile[i].x + Math.cos(pile[i].a) * dist,
        y: (i) => pile[i].y + Math.sin(pile[i].a) * dist * 0.7,
        rotation: (i) => pile[i].r + rnd(-45, 45), scale: 0.8,
        duration: 1.4, ease: 'power3.out', stagger: { each: 0.025, from: 'end' },
      }, 'spread')
      .to(cards, { opacity: 0, duration: 0.9, ease: 'power1.in', stagger: { each: 0.025, from: 'end' } }, 'spread+=0.1')
      // 3) 슬로건은 퍼질 때 같이 사라지고, 위아래 글이 나타남
      .to(slogan, { opacity: 0, scale: 1.12, ...blur(8), duration: 0.7, ease: 'power2.in' }, 'spread')
      .fromTo(blocks, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 'spread+=0.5');
    // 세로 화면: 사진이 쌓인 뒤엔 스크롤 방향이 정함 (아래로 → 퍼짐, 위로 → 다시 모임)
    if (MOBILE) {
      tl.addPause('spread');
      el._p1 = tl;
      const reset = { revert: () => { el._p1 = null; } };
      return [tl, reset];
    }
    return [tl];
  };

  // 제안 2~4 공통: 번호+제목, 부제
  // (제목·부제는 처음부터 고정)
  const headIn = (tl) => tl;

  intros.prop2 = (el) => {
    const tl = gsap.timeline();
    if (LITE && !MOBILE) return [tl]; // 스탠바이미 가로 (애옹님 요청): 제안-2는 움직임 없이 완성된 화면 그대로
    const sks = [...q(el, '.sk')]; // 불꽃 → 일몰 → 생일 → 건배 (아래 → 위)
    headIn(tl, el);
    // 손그림 종이가 위에서 한 장씩 툭 내려앉음
    sks.forEach((sk, i) => {
      tl.from(sk, { opacity: 0, y: -90, rotation: [-9, 8, -10, 9][i], scale: 1.08, duration: 0.8, ease: 'back.out(1.4)' }, 0.7 + i * 0.32);
    });
    tl.from(q(el, '.cap-sense > *'), { opacity: 0, x: -24, duration: 0.6, ease: 'power3.out', stagger: 0.12 }, 1.5)
      .from(q(el, '.cap-rel > *'), { opacity: 0, x: -24, duration: 0.6, ease: 'power3.out', stagger: 0.12 }, 2.1);
    // 반복: 관계의 순간(왼쪽 2장)은 옆으로 비켜서듯 물러났다 돌아오고,
    //       감각의 순간(오른쪽 2장)은 풍경 속으로 녹아들듯 흐려졌다 돌아옴
    const rel = q(el, '.sk-birthday, .sk-cheers');
    const sense = q(el, '.sk-fireworks, .sk-sunset');
    const loop = gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 3.6 });
    loop.to(rel, { x: -70, y: 24, rotation: -5, scale: 0.92, opacity: 0, duration: 1.1, ease: 'power2.in', stagger: 0.18 }, 0)
      .to(rel, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.1, ease: 'power2.out', stagger: 0.18 }, 2.6)
      .to(sense, { opacity: 0, scale: 1.05, ...blur(14), duration: 1.8, ease: 'sine.inOut', stagger: 0.3 }, 0.5)
      .to(sense, { opacity: 1, scale: 1, ...blur(0), duration: 1.8, ease: 'sine.inOut', stagger: 0.3 }, 3.2);
    return [tl, loop];
  };

  intros.prop3 = (el) => {
    const tl = gsap.timeline();
    if (MOBILE) return [tl]; // 세로 화면: 카드를 넘길 때마다 따로 재생 (startMobile)
    if (LITE) return [tl]; // 스탠바이미 가로 (애옹님 요청): 제안-3도 움직임 없이 완성된 화면 그대로
    headIn(tl, el);
    // 섹션별 배경과 제목은 고정
    tl.from(q(el, '.p3-ill'), { opacity: 0, y: 20, duration: 0.9, ease: 'power2.out', stagger: 0.15 }, 0.9)
      // 왼쪽: 말풍선이 정신없이 튀어나옴 / 오른쪽: 조용히 떠오름
      .from(q(el, '.box-manual .bub'), { opacity: 0, scale: 0.6, duration: 0.45, ease: 'back.out(3)', stagger: 0.18 }, 1.4)
      .from(q(el, '.box-calm .bub'), { opacity: 0, y: 24, duration: 1.1, ease: 'power2.out', stagger: 0.35 }, 1.9);
    return [tl];
  };

  // As is 알림창: 저마다 다른 방향에서 살짝 등장 (서로 별개의 알림처럼 보이게)
  const UI_IN = {
    'ui-msg':     { x: -48, y: 0,  rotation: 0,  scale: 1,    ease: 'power3.out' },
    'ui-weather': { x: 48,  y: 0,  rotation: 0,  scale: 1,    ease: 'power3.out' },
    'ui-pin':     { x: 0,   y: 0,  rotation: 0,  scale: 0.88, ease: 'power2.out' },
    'ui-shop':    { x: -32, y: 24, rotation: -3, scale: 1,    ease: 'power3.out' },
    'ui-news':    { x: 0,   y: 44, rotation: 0,  scale: 1,    ease: 'power3.out' },
  };
  const uiIn = (u) => UI_IN[[...u.classList].find((c) => UI_IN[c])] || { x: 0, y: 30, rotation: 0, scale: 1, ease: 'power3.out' };
  // 등장 순서와 간격도 일부러 불규칙하게
  const UI_ORDER = [['ui-msg', 0.8], ['ui-weather', 1.4], ['ui-pin', 2.0], ['ui-shop', 2.6], ['ui-news', 3.2]];

  intros.prop4 = (el) => {
    const tl = gsap.timeline();
    // To be 카드는 As is 알림 다섯 개가 다 나온 뒤에 등장 (마지막 알림 3.2초 + 0.6초)
    const TOBE_AT = MOBILE ? 0.6 : 4.0;
    // As is / To be 글은 처음부터 고정
    // As is: 알림이 하나씩, 저마다 다른 방향에서 나타나 쌓임
    if (!MOBILE) UI_ORDER.forEach(([c, t]) => {
      const u = el.querySelector('.' + c); if (!u) return;
      const v = uiIn(u);
      tl.from(u, { opacity: 0, x: v.x, y: v.y, rotation: v.rotation, scale: v.scale, duration: 0.6, ease: v.ease }, t);
    });
    tl
      // To be: 카드가 부드럽게 나타남
      .from(q(el, '.calm-card, .calm-glow'), { opacity: 0, scale: 0.94, duration: 0.8, ease: 'power2.out' }, TOBE_AT);

    // 반복: 오른쪽부터 가루처럼 파사삭 부서져 사라졌다가 다시 나타남
    const card = el.querySelector('.calm-card');
    const glow = el.querySelector('.calm-glow');
    const box = card.parentElement;
    let dust = box.querySelector('.calm-dust');
    if (!dust) {
      dust = document.createElement('div');
      dust.className = 'calm-dust';
      dust.setAttribute('aria-hidden', 'true');
      const cols = ['#fff', '#fff', '#fff', '#f2f2f2', '#e4ffa1', '#c9c9c9'];
      for (let n = 0; n < (LITE ? 32 : 380); n++) {
        const fx = Math.random(), fy = Math.random();
        // 둥근 모서리 밖 점은 버림
        const r = 40 / 738, ry = 40 / 229;
        const cx = Math.min(Math.max(fx, r), 1 - r), cy = Math.min(Math.max(fy, ry), 1 - ry);
        if (((fx - cx) / r) ** 2 + ((fy - cy) / ry) ** 2 > 1) { n--; continue; }
        const d = document.createElement('i');
        const sz = (LITE ? 14 : 6) + Math.random() * 12;
        d.style.cssText = `width:${sz}px;height:${sz}px;background:${cols[n % cols.length]}`;
        d.dataset.fx = fx; d.dataset.fy = fy;
        dust.appendChild(d);
      }
      box.appendChild(dust);
    }
    const bits = [...dust.children];
    bits.forEach((d) => {
      d.style.left = (card.offsetLeft + d.dataset.fx * card.offsetWidth) + 'px';
      d.style.top = (card.offsetTop + d.dataset.fy * card.offsetHeight) + 'px';
    });
    const SWEEP = 1.5;
    // 카드가 다 나타나고 약 1.2초 뒤에 부서지기 시작 (가벼운 모드는 등장이 1.6배 빠름)
    const loop = gsap.timeline({ repeat: -1, repeatDelay: 0, delay: LITE && !MOBILE ? (TOBE_AT + 0.8) / 1.6 + 1.2 : TOBE_AT + 2.0 });
    // 가벼운 모드(스탠바이미): CSS 변수 대신 clip-path 값을 직접 넣음 (TV 브라우저에서 카드가 통째로 사라지던 문제)
    const cutP = { c: -8 };
    const setCut = () => { card.style.clipPath = card.style.webkitClipPath = cutP.c <= 0 ? 'none' : `inset(0px ${cutP.c.toFixed(2)}% 0px 0px round 40px)`; };
    if (LITE) setCut();
    if (LITE) loop.fromTo(cutP, { c: -8 }, { c: 100, duration: SWEEP, ease: 'none', onUpdate: setCut, onStart: setCut }, 0);
    else loop.fromTo(card, { '--cut': '-8%' }, { '--cut': '100%', duration: SWEEP, ease: 'none' }, 0);
    loop
      .to(glow, { opacity: 0, duration: SWEEP, ease: 'power1.in' }, 0);
    bits.forEach((d) => {
      const at = (1 - d.dataset.fx) * SWEEP * 0.94;
      loop.fromTo(d, { opacity: 1, x: 0, y: 0, scale: 1 }, {
        opacity: 0, x: 40 + Math.random() * 200, y: -(30 + Math.random() * 170), scale: 0.2,
        duration: 0.9 + Math.random() * 0.9, ease: 'power2.out', immediateRender: false,
      }, at);
    });
    if (LITE) loop.add(() => { cutP.c = -8; setCut(); }, 3.4);
    loop.set(card, { '--cut': '-8%', opacity: 0, scale: 0.94 }, 3.4)
      .to([card, glow], { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out' }, 3.4)
      .to({}, { duration: 1.2 }, 4.4); // 다시 나타난 뒤 1.2초 머물고 또 부서짐
    return [tl, loop];
  };

  // 시나리오: 6가지 순간 영상 캐러셀 (가운데 카드 + 양옆 살짝 보임)
  // 영상은 assets/video/scenario-1.mp4 ~ scenario-6.mp4 로 넣으면 자동으로 재생됨
  const SC_PITCH = 1088, SC_HOLD = 4.8;
  // 가로 화면: 가운데 영상은 더 크게, 양옆은 더 작게 (세로 화면은 그대로)
  const SC_MAIN = MOBILE ? 1 : 1.15, SC_SIDE = MOBILE ? 0.94 : 0.78;
  // 가로 화면: 시나리오 영상은 사이트를 열 때 미리 불러 둠 (페이지에 오자마자 바로 재생되게)
  function makeOne(el) {
    let v = el.querySelector('.sc-one');
    if (v) return v;
    v = document.createElement('video');
    v.className = 'sc-one';
    v.muted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.preload = 'auto';
    v.src = 'assets/video/scenario-all.mp4';
    el.querySelector('.sc-stage').appendChild(v);
    return v;
  }
  // (스탠바이미는 첫 화면이 먼저 뜨도록 3초 뒤에 불러옴)
  // 스탠바이미(가벼운 모드)는 <video> 대신 움직이는 그림(anim-N.webp)을 써서 미리 불러올 필요 없음

  intros.scen = (el) => {
    const cards = [...q(el, '.sc-card')];
    const caps = [...q(el, '.sc-cap')];
    const N = cards.length;
    let cur = 0, timer = null, starter = null, alive = true;
    const offOf = (i) => { let o = ((i - cur) % N + N) % N; if (o > 3) o -= N; return o; };
    caps.forEach((c) => gsap.set(c.children, { rotation: -5, transformOrigin: '0 0' }));
    gsap.set(caps, { autoAlpha: 0 });
    // 자막은 가운데 카드 왼쪽 아래 모서리를 따라감 (카드 중심 1070,384 기준으로 같이 커짐)
    if (SC_MAIN !== 1) gsap.set(caps, { x: (789 - 1070) * (SC_MAIN - 1), y: (715 - 384) * (SC_MAIN - 1) });
    // 가로 화면: 두 줄 자막 덩어리의 가운데를 카드 가운데(1070)에 맞춤
    if (!MOBILE) caps.forEach((c) => {
      const ps = [...c.children];
      const l = Math.min(...ps.map((p) => p.offsetLeft)), r = Math.max(...ps.map((p) => p.offsetLeft + p.offsetWidth));
      gsap.set(c, { x: 1070 - (c.offsetLeft + (l + r) / 2) });
    });

    // 영상은 가운데 카드 하나만 불러와 재생 (스탠바이미는 영상을 동시에 여러 개 못 띄움)
    // 양옆 카드는 첫 장면 이미지(scenario-N.webp)를 카드 배경으로 보여 줌
    cards.forEach((c) => {
      const v = c.querySelector('video');
      if (v && !c.querySelector('.sc-poster')) {
        const im = document.createElement('img');
        im.className = 'sc-poster'; im.alt = ''; im.src = v.dataset.src.replace('.mp4', '.webp');
        c.appendChild(im);
      }
    });
    const unload = (c) => {
      const v = c.querySelector('video');
      c.classList.remove('has-video');
      if (!v) return;
      v.pause(); v.onended = v.onerror = v.onplaying = v.ontimeupdate = null;
      if (v.getAttribute('src')) { v.removeAttribute('src'); try { v.load(); } catch (e) { /* 무시 */ } }
    };

    function showCap(i, delay = 0) {
      const ps = caps[i].children;
      gsap.set(caps[i], { autoAlpha: 1 });
      // 스탠바이미: 글자 확대(scale) 없이 살짝 올라오며 나타남 (글자를 매 프레임 다시 그리지 않게)
      if (LITE && !MOBILE) gsap.fromTo(ps, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.1, delay, overwrite: true });
      else gsap.fromTo(ps, { opacity: 0, scale: 0.5, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'back.out(2.2)', stagger: 0.14, delay, overwrite: true });
    }
    function hideCap(i) {
      gsap.to(caps[i].children, { opacity: 0, y: -24, duration: 0.3, ease: 'power2.in', stagger: 0.05, overwrite: true,
        onComplete: () => gsap.set(caps[i], { autoAlpha: 0 }) });
    }
    // 가로 화면: 영상 6개를 이어 붙인 한 개의 영상(scenario-all.mp4)을 가운데 카드 자리에 띄워 끊김 없이 재생
    // (TV에서 영상을 바꿔 끼울 때마다 생기던 검은 화면을 없앰). 지금 몇 번째 영상인지에 따라 카드가 따라 움직임.
    // 스탠바이미(webOS)는 <video>를 화면 맨 위 별도 층에 그려서, 숨기거나 다시 켤 때 검게 깜빡이고 움직이면 늦게 따라옴
    // → 가벼운 모드에선 영상 대신 움직이는 그림(assets/video/anim-N.webp, 15fps)을 카드 안에 넣어 카드와 똑같이 움직이게 함
    const ANIM = LITE && !MOBILE;
    if (ANIM) cards.forEach((c, i) => { const im = c.querySelector('.sc-poster'); if (im) { im.decoding = 'sync'; im.src = `assets/img/still-${i + 1}.webp`; if (im.decode) im.decode().catch(() => {}); } });
    const ONE = false; // (이어 붙인 영상 방식은 안 씀: 웹은 카드마다 영상, 스탠바이미는 움직이는 그림)
    let one = null, oneSeg = 5, oneTick = null, oneFailed = false, seekTo = -1, resumer = null;
    if (ONE) {
      one = makeOne(el);
      gsap.set(one, { x: 0, scale: SC_MAIN });
      one.classList.remove('is-on');
      one.onerror = () => { oneFailed = true; one.classList.remove('is-on'); schedule(); };
    }
    const segOf = () => Math.min(N - 1, Math.floor((one.currentTime + 0.05) / oneSeg));
    function startOne(seek) {
      if (one.duration) oneSeg = one.duration / N;
      if (seek) { try { one.currentTime = cur * oneSeg + 0.02; } catch (e) { /* 무시 */ } }
      const p = one.play(); if (p && p.catch) p.catch(() => {});
      if (oneTick) oneTick.kill();
      const tick = () => {
        if (!alive) return;
        if (one.duration) oneSeg = one.duration / N;
        if (!one.paused && !one.seeking && !resumer && seekTo < 0 && one.currentTime > cur * oneSeg + 0.1) one.classList.add('is-on');
        const sg = segOf();
        if (seekTo >= 0) { if (!one.seeking && sg === seekTo) seekTo = -1; } // 넘기는 중(탐색 중)엔 카드를 되돌리지 않음
        else if (one.classList.contains('is-on') && !one.paused) {
          // 지금 영상이 끝나기 직전(0.12초 전)에 미리 멈추고 다음 카드로 (다음 장면이 이전 카드 위에 비치지 않게)
          const end = (cur + 1) * oneSeg;
          if (sg !== cur || one.currentTime >= end - 0.12) goTo(sg !== cur ? sg : cur + 1);
        }
        oneTick = gsap.delayedCall(0.04, tick);
      };
      tick();
    }
    function schedule() {
      if (timer) timer.kill();
      timer = null;
      if (ONE && !oneFailed) return;
      if (ANIM) { // 스탠바이미 가로: 영상 대신 장면 사진(still-N.webp)만, 5초마다 다음 카드로
        timer = gsap.delayedCall(2.5, () => { if (alive) goTo(cur + 1); }); // 사진이라 빠르게 (2.5초 간격)
        return;
      }
      cards.forEach((c, i) => { if (i !== cur) unload(c); });
      const card = cards[cur], v = card.querySelector('video');
      const fallback = (sec) => { if (timer) timer.kill(); timer = gsap.delayedCall(sec, () => { if (alive) goTo(cur + 1); }); };
      if (v && v.dataset.src && !v.dataset.failed) {
        // 'playing' 직후엔 아직 검은 화면일 수 있어서, 실제로 재생 시간이 흐른 뒤에 영상을 보이게 함 (그 전엔 첫 장면 사진)
        v.onplaying = () => { if (timer) { timer.kill(); timer = null; } };
        v.ontimeupdate = () => { if (v.currentTime > 0.5) { card.classList.add('has-video'); v.ontimeupdate = null; } };
        v.onended = () => { if (alive) goTo(cur + 1); };
        v.onerror = () => { v.dataset.failed = '1'; fallback(SC_HOLD); };
        // 카드가 움직이는 동안 영상을 켜면 TV(webOS)에서 영상 화면이 다시 잡히며 검게 깜빡임
        // → 이전 영상을 먼저 내리고, 카드 이동이 끝난 뒤에 재생 시작 (그동안은 첫 장면 사진)
        if (starter) starter.kill();
        starter = gsap.delayedCall(0, () => { // 웹·세로 화면은 바로 재생
          if (!alive) return;
          if (!v.getAttribute('src')) { v.preload = 'auto'; v.poster = v.dataset.src.replace('.mp4', '.webp'); v.src = v.dataset.src; }
          else { try { v.currentTime = 0; } catch (e) { /* 무시 */ } }
          const p = v.play(); if (p && p.catch) p.catch(() => {});
        });
        fallback(SC_HOLD + 13); // 영상이 끝내 안 나오면 그래도 다음 카드로
      } else {
        fallback(SC_HOLD);
      }
    }
    function place(animate) {
      cards.forEach((c, i) => {
        const o = offOf(i);
        c.classList.toggle('is-current', o === 0);
        const prevO = +(c.dataset.off ?? o);
        c.dataset.off = o;
        const jump = Math.abs(prevO - o) > 1;
        const vars = { x: o * SC_PITCH, scale: o === 0 ? SC_MAIN : SC_SIDE, opacity: Math.abs(o) <= 1 ? 1 : 0 };
        if (!animate || jump) gsap.set(c, vars);
        else gsap.to(c, { ...vars, duration: 0.9, ease: 'power3.inOut', overwrite: true });
      });
    }
    function moveTo(nn) { // 카드·자막 옮기기 + 영상도 새 가운데 카드와 함께 옆에서 밀려 들어옴
      const d = offOf(nn);
      hideCap(cur);
      cur = nn;
      place(true);
      showCap(cur, 0.55);
      // TV(webOS)는 움직이는 영상 화면이 카드보다 늦게 따라와서, 카드가 움직이는 동안엔 영상을 잠깐 멈추고 감춤
      // → 새 카드는 그 영상의 첫 장면 사진(=멈춘 화면과 같은 장면)으로 들어오고, 자리 잡으면 그 자리에서 이어서 재생
      if (ONE && one && !oneFailed) {
        one.pause();
        one.classList.remove('is-on');
        if (resumer) resumer.kill();
        resumer = gsap.delayedCall(0.95, () => { resumer = null; if (alive && cur === nn) { const p = one.play(); if (p && p.catch) p.catch(() => {}); } });
      }
    }
    function goTo(n) {
      const nn = ((n % N) + N) % N;
      if (nn === cur) return;
      moveTo(nn);
      if (ONE && !oneFailed) { seekTo = cur; const mine = cur; gsap.delayedCall(2, () => { if (seekTo === mine) seekTo = -1; }); try { one.currentTime = cur * oneSeg + 0.02; } catch (e) { seekTo = -1; } return; }
      schedule();
    }
    const onClick = (e) => {
      const card = e.target.closest('.sc-card');
      if (!card) return;
      const o = offOf(+card.dataset.i);
      if (o !== 0) goTo(cur + o);
    };
    el.addEventListener('click', onClick);
    // 세로 화면: 자동 넘김은 그대로 두고, 손가락으로 옆으로 밀어서도 넘김
    let tx = 0, ty = 0, tOn = false;
    const onTS = (e) => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; tOn = true; };
    const onTE = (e) => {
      if (!tOn) return; tOn = false;
      const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) goTo(cur + (dx < 0 ? 1 : -1));
    };
    if (MOBILE) {
      el.addEventListener('touchstart', onTS, { passive: true });
      el.addEventListener('touchend', onTE, { passive: true });
    }

    cards.forEach((c) => { delete c.dataset.off; });
    place(false);
    const tl = gsap.timeline();
    // 제목·부가설명은 고정
    tl.from(q(el, '.sc-stage'), { x: 360, opacity: 0, duration: 1.1, ease: 'power3.out' }, 0.3)
      .add(() => { showCap(cur); if (!(ONE && !oneFailed) && !ANIM) schedule(); }, 1.0);
    if (ANIM) schedule();
    // 넘어오자마자 영상 재생 (자막 애니메이션을 기다리지 않음)
    if (ONE && !oneFailed) startOne(true);
    const ctl = {
      kill() {
        alive = false;
        if (timer) timer.kill();
        if (starter) starter.kill();
        if (oneTick) oneTick.kill();
        if (resumer) resumer.kill();
        if (one) { one.pause(); one.classList.remove('is-on'); one.onerror = null; } // 영상은 내리지 않고 멈춰만 둠 (다시 올 때 검은 화면 없이 바로 재생)
        el.removeEventListener('click', onClick);
        el.removeEventListener('touchstart', onTS);
        el.removeEventListener('touchend', onTE);
        cards.forEach((c) => { const a = c.querySelector('.sc-anim'); if (a) a.remove(); });
        cards.forEach((c) => { unload(c); gsap.killTweensOf(c); gsap.set(c, { clearProps: 'all' }); delete c.dataset.off; });
        caps.forEach((c) => { gsap.killTweensOf(c.children); gsap.set([c, ...c.children], { clearProps: 'all' }); });
      },
    };
    return [tl, ctl];
  };

  intros.value = (el) => {
    const tl = gsap.timeline();
    if (!LITE) tl.fromTo(q(el, '.v-photo img'), { scale: 1.14 }, { scale: 1, duration: 3.2, ease: 'power2.out' }, 0);
    tl
      .from(q(el, '.v-shade'), { opacity: 0, duration: 1.4, ease: 'power1.out' }, 0.3)
      .from(q(el, '.v-title'), { opacity: 0, y: 50, ...blur(10), duration: 1.2, ease: 'power3.out' }, 0.8)
      .from(q(el, '.v-body'), { opacity: 0, y: 30, duration: 1.0, ease: 'power3.out' }, 1.5)
      .from(q(el, '.v-home'), { opacity: 0, y: -20, duration: 0.7, ease: 'power2.out' }, 2.0);
    if (LITE) return [tl]; // 스탠바이미: 화면 가득한 사진의 끝없는 확대·이동 생략
    const drift = gsap.to(q(el, '.v-photo img'), { scale: 1.04, xPercent: -1, duration: 9, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 3.2 });
    return [tl, drift];
  };

  function enter(el) {
    const name = el && el.dataset.slide;
    if (!name || !intros[name]) return;
    // 1초 안에 다시 들어온 장면: 예약된 되돌리기를 지금 먼저 끝내야 새 애니메이션이 꼬이지 않음 (글·칩이 안 보이던 문제)
    if (reverting.has(el)) reverting.get(el).undo();
    el.classList.add('is-live'); // 지금 보이는 장면 (CSS 반복 애니메이션은 이 장면에서만 돎)
    // 스탠바이미: 옆 장면은 미리 준비해 둔 것을 씀 (넘기는 순간에 애니메이션을 새로 만드느라 멈칫하지 않게)
    let anims = PRE ? pre.get(el) : null;
    if (anims) pre.delete(el);
    else anims = LITE && !reduceMotion ? build(el) : intros[name](el);
    running.set(el, anims);
    // 가벼운 모드: 페이지가 다 넘어간 뒤에 등장 애니메이션 시작 (넘기는 동안 동시에 돌면 버벅임)
    if (LITE && !reduceMotion) {
      gsap.delayedCall(0.2, () => { if (running.get(el) === anims) anims.forEach((a) => a && a.resume && a.resume()); });
    }
  }
  // 스탠바이미: 등장 애니메이션은 확대·회전 없이 위치·투명도로만 (TV가 글자·그림을 매 프레임 다시 그리지 않게)
  // 등장(from/fromTo)에만 적용. 반복 효과·바뀌는 동작(to)은 그대로라 디자인은 유지됨
  let INTRO = false;
  if (LITE && !MOBILE) {
    const T = gsap.core.Timeline.prototype;
    const strip = (tl, v) => {
      if (!INTRO || !v || typeof v !== 'object' || tl.repeat()) return v; // 반복 효과(To be 가루 등)는 그대로
      const o = { ...v };
      delete o.scale; delete o.rotation; delete o.rotate; delete o.filter;
      if (typeof o.ease === 'string' && o.ease.startsWith('back')) o.ease = 'power3.out'; // 튕김도 부드럽게
      return o;
    };
    const f = T.from, ft = T.fromTo;
    T.from = function (t, v, p) { return f.call(this, t, strip(this, v), p); };
    T.fromTo = function (t, a, b, p) { return ft.call(this, t, strip(this, a), strip(this, b), p); };
  }
  // 등장 애니메이션을 멈춘 채로 만들어 둠 (1.6배 빠르게)
  function build(el) {
    INTRO = true;
    let anims;
    try { anims = intros[el.dataset.slide](el); } finally { INTRO = false; }
    anims.forEach((a) => a && a.pause && a.pause());
    if (anims[0] && anims[0].timeScale) anims[0].timeScale(1.6);
    return anims;
  }
  const PRE = LITE && !MOBILE && !reduceMotion;
  const pre = new Map(), reverting = new Map(); // reverting: 떠난 장면의 '처음 상태로 되돌리기' 예약
  const NO_PRE = { scen: 1 }; // 만들자마자 스스로 움직이는 장면은 미리 만들지 않음
  let preCall = null;
  function prebuildSoon() {
    if (!PRE) return;
    if (preCall) preCall.kill();
    preCall = gsap.delayedCall(1.2, () => { // 넘김과 이전 장면 정리가 끝난 뒤, 손이 쉬는 동안
      preCall = null;
      if (busy) return;
      const want = new Set([pos - 1, pos + 1].filter((i) => i >= 0 && i < order.length).map((i) => slideEl(order[i].sec, order[i].sub)));
      pre.forEach((anims, el) => { if (!want.has(el)) { pre.delete(el); anims.forEach((a) => a && (a.revert ? a.revert() : a.kill())); } });
      want.forEach((el) => {
        const name = el && el.dataset.slide;
        if (!name || !intros[name] || NO_PRE[name] || pre.has(el) || running.has(el) || reverting.has(el)) return;
        try { pre.set(el, build(el)); } catch (e) { /* 미리 못 만들면 넘길 때 만듦 */ }
      });
    });
  }
  function leave(el) {
    const anims = running.get(el);
    if (!anims) return;
    running.delete(el);
    gsap.delayedCall(reduceMotion ? 0 : 1.0, () => { if (!running.has(el)) el.classList.remove('is-live'); });
    // 화면에서 사라진 뒤 초기화해서, 다시 들어오면 처음부터 재생
    const undo = () => { if (reverting.get(el) !== job) return; reverting.delete(el); job.call.kill(); anims.forEach((a) => a.revert ? a.revert() : a.kill()); };
    const job = { undo, call: gsap.delayedCall(reduceMotion ? 0 : 1.0, () => undo()) };
    reverting.set(el, job);
    if (el.dataset.slide === 'bg1' && marquee) gsap.delayedCall(1.0, () => marquee.pause());
  }

  /* ---------- 시작 ---------- */
  /* ---------- 세로 화면: 위아래 스크롤 + 상단 섹션 메뉴 ---------- */
  function startMobile() {
    gsap.set(panels, { clearProps: 'width' });
    // 피그마 Mobile: 옆으로 넘겨 보는 줄 만들기
    const swipe = (slideSel, items, beforeSel) => {
      const slide = document.querySelector(slideSel);
      if (!slide) return null;
      const row = document.createElement('div');
      row.className = 'm-swipe';
      const first = slide.querySelector(beforeSel);
      slide.insertBefore(row, first);
      items.forEach((it) => row.appendChild(it));
      return row;
    };
    const col = (slide, sels) => {
      const d = document.createElement('div');
      d.className = 'bg2-col';
      sels.forEach((s) => { const e = slide.querySelector(s); if (e) d.appendChild(e); });
      return d;
    };
    const row2 = swipe('.s-intro2', [...document.querySelectorAll('.s-intro2 .card')], '.card');
    // 옆으로 넘기는 줄: 화면에 있는 동안 카드를 한 장씩 오른쪽 끝까지 갔다가 다시 왼쪽으로, 계속 왔다 갔다 (직접 만지면 잠시 멈췄다가 다시 시작)
    const autoNext = (row) => {
      let t = null, shown = false, dir = 1;
      const flip = () => {
        const kids = [...row.children], max = row.scrollWidth - row.clientWidth;
        const pos = kids.map((k) => Math.min(max, Math.max(0, k.offsetLeft - kids[0].offsetLeft)));
        let i = 0;
        pos.forEach((x, j) => { if (Math.abs(x - row.scrollLeft) < Math.abs(pos[i] - row.scrollLeft)) i = j; });
        if (row.scrollLeft >= max - 2) dir = -1; else if (row.scrollLeft <= 2) dir = 1;
        const n = Math.max(0, Math.min(kids.length - 1, i + dir));
        row.scrollTo({ left: pos[n], behavior: reduceMotion ? 'auto' : 'smooth' });
        t = setTimeout(flip, 3600);
      };
      const start = (wait) => { clearTimeout(t); t = setTimeout(flip, wait); };
      const pause = () => { if (shown) start(6000); };
      row.addEventListener('pointerdown', pause, { passive: true });
      row.addEventListener('touchstart', pause, { passive: true });
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting && !shown) {
          shown = true; start(1600);
        } else if (!en.isIntersecting && shown) {
          shown = false; clearTimeout(t);
          row.scrollLeft = 0; dir = 1; // 다시 내려오면 처음부터
        }
      }, { threshold: 0.6 }).observe(row);
    };
    if (row2) autoNext(row2);
    const bg2 = document.querySelector('.s-bg2');
    if (bg2) {
      const c1 = col(bg2, ['.ai-char', '.calm-ai']);
      const c2 = col(bg2, ['.glow', '.calm-woman', '.calm-human']);
      const row = document.createElement('div');
      row.className = 'm-swipe';
      row.append(c1, c2);
      bg2.appendChild(row);
      autoNext(row);
    }
    const row3 = swipe('.s-prop3', [...document.querySelectorAll('.s-prop3 .p3-box')], '.p3-box');
    if (row3) autoNext(row3);

    // 옆으로 넘기는 카드: 카드가 화면에 들어올 때마다 저마다의 등장 애니메이션을 처음부터
    const cardAnims = [];
    const addCard = (el, make, after) => { if (el) cardAnims.push({ el, make, after, tl: null }); };
    if (row2) {
      const [k1, k2, k3] = row2.children;
      addCard(k1, (c) => gsap.timeline().from(q(c, '.news'), { opacity: 0, y: 60, rotate: (i) => [-4, 3, -2][i], duration: 0.7, ease: 'back.out(1.6)', stagger: 0.15 }, 0.1));
      addCard(k2, (c) => chartIn(c, gsap.timeline(), 0), (c) => { c.querySelector('.count').textContent = '+449'; });
      addCard(k3, (c) => gsap.timeline().from(q(c, '.quote'), { opacity: 0, x: 60, duration: 0.7, ease: 'power3.out', stagger: 0.18 }, 0.1));
    }
    if (bg2) {
      const [k1, k2] = bg2.querySelectorAll('.bg2-col');
      addCard(k1, (c) => gsap.timeline()
        .from(q(c, '.ai-char'), { opacity: 0, scale: 0.85, duration: 0.9, ease: 'power3.out' }, 0)
        .from(q(c, '.calm-col > *'), { opacity: 0, y: 24, duration: 0.6, ease: 'power3.out', stagger: 0.1 }, 0.3));
      addCard(k2, (c) => gsap.timeline()
        .from(q(c, '.glow'), { opacity: 0, scale: 0.8, duration: 1.2, ease: 'power3.out' }, 0)
        .from(q(c, '.calm-woman'), { opacity: 0, duration: 1.2, ease: 'power1.out' }, 0.3)
        .from(q(c, '.calm-col > *'), { opacity: 0, y: 24, duration: 0.6, ease: 'power3.out', stagger: 0.1 }, 0.5));
    }
    if (row3) {
      // 왼쪽: 말풍선이 정신없이 튀어나옴 / 오른쪽: 조용히 떠오름
      addCard(row3.children[0], (c) => gsap.timeline()
        .from(q(c, '.p3-ill'), { opacity: 0, y: 20, duration: 0.8, ease: 'power2.out' }, 0)
        .from(q(c, '.bub'), { opacity: 0, scale: 0.6, duration: 0.45, ease: 'back.out(3)', stagger: 0.18 }, 0.4));
      addCard(row3.children[1], (c) => gsap.timeline()
        .from(q(c, '.p3-ill'), { opacity: 0, y: 20, duration: 0.8, ease: 'power2.out' }, 0)
        .from(q(c, '.bub'), { opacity: 0, y: 24, duration: 1.1, ease: 'power2.out', stagger: 0.35 }, 0.5));
    }
    const checkCards = () => {
      const vh = window.innerHeight;
      cardAnims.forEach((a) => {
        const r = a.el.getBoundingClientRect(), rr = a.el.parentElement.getBoundingClientRect();
        const h = Math.max(0, Math.min(r.right, rr.right) - Math.max(r.left, rr.left)) / (r.width || 1);
        const vIn = r.top < vh * 0.85 && r.bottom > vh * 0.1;
        if (h >= 0.6 && vIn) {
          if (!a.tl) a.tl = a.make(a.el);
        } else if (a.tl && (h < 0.5 || r.bottom < 0 || r.top > vh)) {
          a.tl.progress(1).revert(); a.tl = null;
          a.after && a.after(a.el);
        }
      });
    };
    let cardRaf = 0;
    const queueCards = () => { if (!cardRaf) cardRaf = requestAnimationFrame(() => { cardRaf = 0; checkCards(); }); };
    window.addEventListener('scroll', queueCards, { passive: true });
    document.querySelectorAll('.m-swipe').forEach((r) => r.addEventListener('scroll', queueCards, { passive: true }));
    queueCards();

    // 배경-3 문구: 스크롤 방향에 따라 "어떤 도움을 제공해야" ↔ "언제, 어떻게 물러나야"
    const bg3 = document.querySelector('.s-bg3');
    const setMorph = (on) => {
      const morph = bg3.querySelector('.morph');
      const from = morph.querySelector('.m-from'), to = morph.querySelector('.m-to');
      if (bg3.classList.contains('is-morphed') === on || bg3._morphing === on) return;
      bg3._morphTl && bg3._morphTl.kill();
      bg3._morphing = on;
      const pad = 24;
      bg3.classList.remove('is-morphed');
      gsap.set([morph, from, to], { clearProps: 'all' });
      const fromW = from.offsetWidth + pad, toW = to.offsetWidth + pad;
      const t = gsap.timeline({ onComplete: () => {
        bg3._morphing = null;
        bg3.classList.toggle('is-morphed', on);
        gsap.set([morph, from, to], { clearProps: 'all' });
      } });
      if (on) {
        t.set(morph, { width: fromW })
          .to(morph, { width: toW, rotation: -10, backgroundColor: '#d0e6a3', duration: 0.8, ease: 'back.out(1.7)' }, 0)
          .to(from, { yPercent: -110, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
          .fromTo(to, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, 0.3);
      } else {
        t.set(morph, { width: toW, rotation: -10, backgroundColor: '#d0e6a3' })
          .set(to, { opacity: 1 })
          .set(from, { opacity: 0 })
          .to(morph, { width: fromW, rotation: 0, backgroundColor: '#ffffff', duration: 0.7, ease: 'back.out(1.4)' }, 0)
          .to(to, { yPercent: 110, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
          .fromTo(from, { yPercent: -110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, 0.25);
      }
      bg3._morphTl = t;
    };
    // 제안-4 As is 알림: 화면에 들어오면 나타나고, 벗어나면 사라짐
    const uis = UI_ORDER.map(([c]) => document.querySelector('.s-prop4 .' + c)).filter(Boolean);
    uis.forEach((u) => { const v = uiIn(u); gsap.set(u, { opacity: 0, x: v.x, y: v.y, rotation: v.rotation, scale: v.scale }); });
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY, dir = y > lastY ? 1 : y < lastY ? -1 : 0;
      lastY = y;
      const vh = window.innerHeight;
      if (bg3 && dir && bg3._morphReady) {
        const r = bg3.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) setMorph(dir > 0);
      }
      const p1 = document.querySelector('.s-prop1');
      if (p1 && dir && p1._p1) {
        const r = p1.getBoundingClientRect(), tl = p1._p1, at = tl.labels.spread;
        if (r.bottom > 0 && r.top < vh && tl.time() >= at - 0.01) {
          if (dir > 0 && tl.time() < tl.duration() && (tl.paused() || tl.reversed() || p1._p1back)) {
            p1._p1back && p1._p1back.kill(); p1._p1back = null; tl.play();
          } else if (dir < 0 && tl.time() > at + 0.01 && !p1._p1back) {
            tl.pause(); p1._p1back = tl.tweenTo(at, { duration: Math.min(1.2, tl.time() - at), ease: 'power2.inOut', onComplete: () => { p1._p1back = null; } });
          }
        }
      }
      let k = 0; // 한꺼번에 보이게 되면 하나씩 차례로
      uis.forEach((u, i) => {
        const r = u.getBoundingClientRect();
        const show = r.top < vh * 0.82 && r.bottom > vh * 0.12;
        if (u._shown === show) return;
        u._shown = show;
        const v = uiIn(u);
        gsap.to(u, show
          ? { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 0.6, ease: v.ease, delay: (k++) * 0.4, overwrite: true }
          : { opacity: 0, x: v.x * 0.6, y: v.y * 0.6, rotation: v.rotation, scale: v.scale, duration: 0.35, ease: 'power2.in', overwrite: true });
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const nav = document.createElement('nav');
    nav.className = 'm-nav';
    nav.setAttribute('aria-label', '섹션');
    tabs.forEach((t) => {
      const sec = +t.dataset.sec;
      const a = document.createElement('a');
      a.href = '#';
      a.dataset.sec = sec;
      a.innerHTML = t.innerHTML;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = a.classList.contains('is-current') ? sec - 1 : sec;
        const y = target === 0 ? 0 : panels[target].getBoundingClientRect().top + window.scrollY - nav.getBoundingClientRect().height;
        window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
      nav.appendChild(a);
    });
    // 메뉴는 확대/축소되는 무대 밖(body)에 두고 화면 맨 위에 고정 (휴대폰 브라우저 호환)
    nav.style.zoom = window.innerWidth / MOBILE_W;
    document.body.appendChild(nav);
    const links = [...nav.children];

    // 지금 보고 있는 섹션 표시
    const secObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const sec = +en.target.dataset.sec;
        links.forEach((l) => l.classList.toggle('is-current', +l.dataset.sec === sec));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    panels.forEach((p) => secObs.observe(p));

    // 화면에 들어오면 등장 애니메이션 (한 번만)
    // 표지·개요는 화면을 벗어나면 처음 상태로 돌려놓아, 다시 보일 때마다(위로든 아래로든) 새로 등장
    const REPLAY = new Set(['cover', 'intro1', 'intro2']);
    const slideObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const el = en.target, replay = REPLAY.has(el.dataset.slide);
        if (!en.isIntersecting) {
          if (replay && running.has(el)) {
            const anims = running.get(el);
            running.delete(el);
            anims.forEach((a) => (a.revert ? a.revert() : a.kill()));
          }
          return;
        }
        if (en.intersectionRatio < 0.25 || running.has(el)) return;
        if (!replay) slideObs.unobserve(el);
        enter(el);
      });
    }, { threshold: [0, 0.25] });
    document.querySelectorAll('.slide[data-slide]').forEach((el) => slideObs.observe(el));

  }

  function start() {
    if (MOBILE) { startMobile(); return; }
    const m = location.hash.match(/^#(\d)-(\d)$/);
    let startPos = 0;
    if (m) {
      const idx = order.findIndex((o) => o.sec === +m[1] && o.sub === +m[2] - 1);
      if (idx > 0) startPos = idx;
    }
    pos = startPos;
    current = order[pos];
    panels.forEach((p, i) => { p.classList.toggle('is-open', i === current.sec); p.classList.toggle('is-vis', i === current.sec); });
    gsap.set(panels, { width: (i) => (i === current.sec ? CONTENT_W : 0) });
    gsap.set(panels[current.sec].querySelector('.track'), { x: -current.sub * CONTENT_W });
    setTabs(current.sec);
    setDots(current.sec, current.sub);
    setGuide(pos, current.sec, false);
    const first = slideEl(current.sec, current.sub);
    enter(first);
    prebuildSoon();
    // 스탠바이미 앱: 켜자마자 첫 화면이 완성된 모습으로 바로 보이게 (등장 애니메이션 생략)
    if (LITE) { const a = running.get(first); if (a && a[0] && a[0].progress) a[0].progress(1); }
  }
  /* ---------- 30초 동안 아무 조작이 없으면 한글 표지(첫 화면)로 돌아감 (가로·세로 모두) ---------- */
  // 영상·자동 넘김 같은 자동 애니메이션은 조작으로 치지 않음. 클릭·키·휠·터치·마우스 움직임·스크롤만 셈.
  const IDLE_MS = 30 * 1000;
  let idleTimer = 0;
  function resetIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(goHomeIdle, IDLE_MS);
  }
  const atHome = () => (MOBILE ? window.scrollY < 4 : pos === 0);
  function home() {
    if (MOBILE) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelectorAll('.m-swipe').forEach((r) => { r.scrollLeft = 0; });
    } else go(0);
  }
  function goHomeIdle() {
    const L = window.WTG_LANG;
    const needLang = L && L.get() !== 'ko';
    if (atHome() && !needLang) { resetIdle(); return; }
    if (!MOBILE && busy) { idleTimer = setTimeout(goHomeIdle, 1500); return; }
    // 화면을 살짝 어둡게 했다가 (영어였으면 한글로 바꾸고) 첫 화면으로
    const target = MOBILE ? document.body : stage;
    gsap.to(target, {
      opacity: 0, duration: reduceMotion ? 0 : 0.35, ease: 'power1.in',
      onComplete: () => {
        if (needLang) L.apply('ko');
        home();
        gsap.to(target, { opacity: 1, duration: reduceMotion ? 0 : 0.6, ease: 'power1.out', clearProps: 'opacity' });
      },
    });
    resetIdle();
  }
  {
    let lastMove = 0;
    const throttled = () => {
      const now = Date.now();
      if (now - lastMove > 1000) { lastMove = now; resetIdle(); }
    };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((t) => window.addEventListener(t, resetIdle, { passive: true, capture: true }));
    window.addEventListener('pointermove', throttled, { passive: true });
    window.addEventListener('scroll', throttled, { passive: true }); // 페이지 스크롤만 (자동으로 넘어가는 카드 줄은 제외)
    resetIdle();
  }

  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, LITE ? 300 : 1500))]).then(start);
  } else start();
})();
