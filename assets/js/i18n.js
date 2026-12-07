/* way to go — 한국어 / 영어 전환
   한국어는 index.html 에 그대로 있고, 영어 문구만 여기에 있습니다.
   data-i18n="키"  → 내용(innerHTML) 바꿈
   data-i18n-alt / data-i18n-aria / data-i18n-content → alt, aria-label, content 속성 바꿈 */
(() => {
  const EN = {
    langBtn: 'KR',
    langAria: '한국어로 보기',
    next: 'Swipe to explore',
    nextSub: 'Slide the screen with your finger for the next page',
    cover1: 'An AI interaction',
    cover2: 'that steps back',
    cover3: 'to keep you in the moment',
    t1: 'Overview', t2: 'Background', t3: 'Proposal', t4: 'Scenarios', t5: 'Value',
    s0: 'Cover', s1: 'Overview', s2: 'Background', s3: 'Proposal', s4: 'Scenarios', s5: 'Value',

    kicker: 'Becoming the new normal',
    hero: 'Everyday Life with AI',
    i1: 'Are we really',
    i2: 'keeping',
    i3: 'the moments',
    i4: 'that should be',
    i5: 'fully ours?',
    altLiving: 'A person lying on the living room floor, eye to eye with a cat',

    i2title: 'AI is moving closer, <br>and speaking to us first.',
    i2sub: 'From smartphones to AR glasses, <br>lighter, smaller devices are becoming part of everyday life, <br>and the AI inside them is growing more proactive.',
    card1: 'Lighter AR &amp; AI Devices',
    card2: 'AR Glasses Shipments, H1 2026',
    card3: 'Where AI Leaders Are Heading',
    q1: '“ChatGPT can now<br><b>start the conversation</b> first”',
    q2: '“AI will <b>make suggestions</b><br><b>before we even ask</b>”',
    altGlass: 'News article about AI lens development',
    altEarbud: 'News article about AI cheating devices',
    altHuawei: 'News article about Huawei AI glasses',

    b1title: 'Will AI be part of every moment? <br>Or rather, should it be?',
    b1sub: 'Not every moment needs AI. <br>Sometimes, a device stepping in only breaks the flow.',
    bub1: '<b>When I want to truly feel</b> a moment, <br>I’d rather AI stay out of it.',
    bub2: 'As convenient as AI is, <br><b>I don’t want my time with loved ones interrupted</b>.',

    b2title: 'AI has stepped in close. <br>Now it must know when to step back.',
    b2sub: 'This is why we need Calm Technology: <br>technology that stays in the background when it isn’t needed, <br>so our attention stays our own.',
    aiPill: 'AI outside the moment',
    aiHead: 'AI can help, but doesn’t step in first',
    aiSub: 'Reading context, handling simple tasks',
    humanPill: 'People in the moment',
    humanHead: 'People stay fully present in the moment',
    humanSub: 'Seeing, hearing, feeling, interpreting, responding',
    altWoman: 'Illustration of a person sitting on the grass, smiling',
    altAi: 'Illustration of an AI character holding a pencil',

    q3a: 'How should AI',
    q3b: 'help us',
    q3c: '?',
    q3d: 'step back',
    b3title: 'So how should<br>technology step back?',
    b3sub: 'It’s not about AI helping less. <br>It’s about changing how it helps, <br>so it can step back to suit each moment.',
    altGlasses: 'A person adjusting their glasses, lost in thought',

    p1s: 'away for your moments',
    p1a: 'In tune with the moment',
    p1b: 'On its own, without extra steps',

    p2t: 'In tune with the moment',
    p2s: 'The right way to step back differs from moment to moment. <br>What if technology could read the moment you’re in, and step back in a way that fits?',
    p2rk: 'Moments of connection',
    p2rt: 'Movement that responds<br>to the people you’re with',
    p2sk: 'Sensory moments',
    p2st: 'Movement that melts into<br>what you feel',
    altFireworks: 'Hand-drawn city bridge with fireworks',
    altSunset: 'Hand-drawn sunset over the city',
    altBirthday: 'Hand-drawn birthday party',
    altCheers: 'Hand-drawn glasses clinking',
    p3t: 'On its own, without extra steps',
    p3s: 'Having to switch AI off yourself pulls you out of the moment, <br>and takes away the help you still need.',
    p3lt: 'Manual control, every time',
    p3l1: 'Just on or off',
    p3l2: 'Switching it off<br>breaks the moment',
    p3l3: 'Once it’s off, <br>the help is gone too',
    p3rt: 'AI that knows when to step back',
    p3r1: 'Adapts to each context',
    p3r2: 'Appears when needed, <br>steps back when not',
    altManual: 'Illustration of a person in AR glasses raising a finger',
    altCalm: 'Illustration of a person in AR goggles smiling calmly',
    p4at: 'AI that keeps popping up, <br>even when unwanted',
    p4bt: 'AI that steps back, <br>in tune with the moment',
    u1s: '500m ahead',
    u1m: 'A restaurant you saved is nearby!',
    u2s: 'Rain expected tomorrow morning.',
    u2m: 'Set your alarm <b>10 min</b> earlier?',
    u2b1: 'Change',
    u2b2: 'Later',
    u3h: 'Messages',
    u3m: 'Reply to Mom’s message<br>like this?',
    u3i: 'Home soon, don’t worry~',
    u3b: 'Send',
    u4h: 'Shopping',
    u4m: '<b>An item you liked is on sale</b>!<br>Want to buy it now?',
    u5h: 'News',
    u5m: '3 new stories on your keyword <b>‘exhibition’</b>',
    p4card: 'An item you liked is on sale!<br>Want to buy it now?',

    ph3: 'Proposal · Design in progress',
    scT: 'Our Six Moments',
    scS: 'Through workshops and research, we chose six scenarios <br>and designed a way to step back that fits each one.',
    sc1a: 'With', sc1b: 'your beloved cat',
    sc2a: 'Enjoying', sc2b: 'a homemade meal',
    sc3a: 'Capturing', sc3b: 'a friend',
    sc4a: 'When', sc4b: 'your package arrives',
    sc5a: 'Greeting', sc5b: 'a long-awaited friend',
    sc6a: 'Looking up', sc6b: 'at the rain',
    vT: 'Life with AI is becoming the norm, <br>but the moment should still belong to people.',
    vB: 'Not switching off, but folding, fading, and blending away. <br>way to go designs how AI steps back, so people can keep their moments. <span class="pgap"></span>Starting with AR glasses, it can extend to any device with AI.',
    altValue: 'A person with eyes closed, feeling the breeze in the sunlight',
    home: 'Back to start',
    ph4: 'Scenarios · Design in progress',
    ph5: 'Value · Design in progress',
    rotate: 'Turn your phone sideways for a bigger view',
    desc: 'way to go, an AI interaction that steps back so you can fully live the moment',
  };

  const ATTRS = [['i18n', null], ['i18nAlt', 'alt'], ['i18nAria', 'aria-label'], ['i18nContent', 'content']];
  const sel = '[data-i18n],[data-i18n-alt],[data-i18n-aria],[data-i18n-content]';
  const KO = {};

  // 처음 HTML에 있는 한국어를 키별로 기억
  document.querySelectorAll(sel).forEach((el) => {
    ATTRS.forEach(([d, attr]) => {
      const k = el.dataset[d];
      if (k && !(k in KO)) KO[k] = attr ? el.getAttribute(attr) : el.innerHTML;
    });
  });

  let lang = 'ko';
  function apply(next) {
    lang = next === 'en' ? 'en' : 'ko';
    const dict = lang === 'en' ? EN : KO;
    document.documentElement.lang = lang;
    document.querySelectorAll(sel).forEach((el) => {
      ATTRS.forEach(([d, attr]) => {
        const k = el.dataset[d];
        if (!k || !(k in dict)) return;
        if (attr) el.setAttribute(attr, dict[k]);
        else if (el.innerHTML !== dict[k]) el.innerHTML = dict[k];
      });
    });
    try { localStorage.setItem('wtg-lang', lang); } catch (e) { /* 무시 */ }
  }

  // 주소에 ?lang=en 이 있거나, 전에 영어로 봤으면 영어로 시작
  let initial = 'ko';
  try { initial = localStorage.getItem('wtg-lang') || 'ko'; } catch (e) { /* 무시 */ }
  const q = new URLSearchParams(location.search).get('lang');
  if (q) initial = q.toLowerCase().startsWith('en') ? 'en' : 'ko';
  if (initial === 'en') apply('en');

  function toggle() {
    const nextLang = lang === 'en' ? 'ko' : 'en';
    const stage = document.getElementById('stage');
    if (!window.gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(nextLang); return; }
    gsap.to(stage, {
      opacity: 0, duration: 0.25, ease: 'power1.in',
      onComplete: () => { apply(nextLang); gsap.to(stage, { opacity: 1, duration: 0.45, ease: 'power1.out' }); },
    });
  }
  document.querySelectorAll('.lang').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); toggle(); }));

  window.WTG_LANG = { apply, toggle, get: () => lang };
})();
