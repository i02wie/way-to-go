/* way to go — 한국어 / 영어 전환
   한국어는 index.html 에 그대로 있고, 영어 문구만 여기에 있습니다.
   data-i18n="키"  → 내용(innerHTML) 바꿈
   data-i18n-alt / data-i18n-aria / data-i18n-content → alt, aria-label, content 속성 바꿈 */
(() => {
  const EN = {
    langBtn: 'KR',
    langAria: '한국어로 보기',
    next: 'Swipe to explore',
    cover1: 'An AI interaction',
    cover2: 'that steps back',
    cover3: 'to keep you in the moment',
    t1: 'Overview', t2: 'Background', t3: 'Proposal', t4: 'Scenarios', t5: 'Value',
    s0: 'Cover', s1: 'Overview', s2: 'Background', s3: 'Proposal', s4: 'Scenarios', s5: 'Value',

    kicker: 'Becoming the new normal',
    hero: 'Everyday Life with AI',
    i1: 'Are we really',
    i2: 'protecting',
    i3: 'the moments',
    i4: 'people deserve',
    i5: 'to fully enjoy?',
    altLiving: 'A person lying on the living room floor, eye to eye with a cat',

    i2title: 'AI is now coming closer,<br>and speaking to us first.',
    i2sub: 'From smartphones to AR glasses, <br>lighter, smaller AR devices will soon be part of everyday life. <br>And companies are making the AI inside them ever more proactive.',
    card1: 'Lighter AR &amp; AI Devices',
    card2: 'AR Glasses Shipments, H1 2026',
    card3: 'Where AI Leaders Are Heading',
    q1: '“ChatGPT can now<br><b>start the conversation</b> first”',
    q2: '“AI will <b>make suggestions</b><br><b>before we even ask</b>”',
    altGlass: 'News article about AI lens development',
    altEarbud: 'News article about AI cheating devices',
    altHuawei: 'News article about Huawei AI glasses',

    b1title: 'Will AI be with us in every moment?<br>Or rather, should it be?',
    b1sub: 'Not every moment needs AI’s help. <br>In some moments, a device stepping in only breaks the flow.',
    bub1: '<b>To truly feel a moment</b>,<br>I’d rather AI stayed out of it.',
    bub2: 'However convenient AI may be,<br><b>I don’t want my time with loved ones interrupted</b>.',

    b2title: 'AI has come close.<br>Now it must know when to step back.',
    b2sub: 'We need Calm Technology: technology that stays in the background <br>when it isn’t needed, so it never steals our attention.',
    aiPill: 'AI outside the moment',
    aiHead: 'AI can, but doesn’t step in first',
    aiSub: 'Reads context and handles simple tasks in the background',
    humanPill: 'People in the moment',
    humanHead: 'People enjoy and focus on the moment',
    humanSub: 'Seeing, hearing, feeling, interpreting, responding',
    altWoman: 'Illustration of a person sitting on the grass, smiling',
    altAi: 'Illustration of an AI character holding a pencil',

    q3a: 'How should AI',
    q3b: 'help us',
    q3c: '?',
    q3d: 'step back',
    b3title: 'Then how should<br>technology step back?',
    b3sub: 'It’s not about AI helping less.<br>It’s about changing how it helps,<br>stepping back behind our moments as each situation calls for.',
    altGlasses: 'A person adjusting their glasses, lost in thought',

    p1s: 'So you can fully live every moment',
    p1a: 'Moving in tune with the moment',
    p1b: 'Acting on its own, without the fuss',

    p2t: 'Moving in tune with the moment',
    p2s: 'Stepping back should look different in every moment.<br>What if technology read the context of your moment and stepped back in a way that fits?',
    p2rk: 'Moments of connection',
    p2rt: 'Movement that responds<br>to the people you share it with',
    p2sk: 'Moments of the senses',
    p2st: 'Movement that blends into<br>what you want to feel',
    altFireworks: 'Hand-drawn city bridge with fireworks',
    altSunset: 'Hand-drawn sunset over the city',
    altBirthday: 'Hand-drawn birthday party',
    altCheers: 'Hand-drawn glasses clinking',
    p3t: 'Acting on its own, without the fuss',
    p3s: 'If you have to switch it off yourself, you can’t fully enjoy<br>the moment, and the help you need disappears too.',
    p3lt: 'Manual control, every time',
    p3l1: 'Only two choices:<br>on / off',
    p3l2: 'Switching it off<br>breaks the moment',
    p3l3: 'Once it’s off,<br>the help is gone too',
    p3rt: 'AI that knows when to step back',
    p3r1: 'Adapts to the situation<br>and context',
    p3r2: 'Appears when needed,<br>steps back when not',
    altManual: 'Illustration of a person in AR glasses raising a finger',
    altCalm: 'Illustration of a person in AR goggles smiling calmly',
    p4at: 'AI that keeps popping up,<br>even when you want peace',
    p4bt: 'AI that steps back on its own,<br>reading the moment',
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
    scS: 'Based on workshops and research, we chose six scenarios <br>and designed a fitting way to step back for each moment.',
    sc1a: 'Sharing a moment', sc1b: 'with someone dear',
    sc2a: 'Enjoying a dish', sc2b: 'you made yourself',
    sc3a: 'Capturing', sc3b: 'a friend on camera',
    sc4a: 'Holding a parcel', sc4b: 'with a fluttering heart',
    sc5a: 'Greeting a friend', sc5b: 'you’ve been waiting for',
    sc6a: 'Looking up at the rain', sc6b: 'and getting lost in the view',
    vT: 'Even as life with AI becomes the norm,<br>people should own their moments.',
    vB: 'Rather than simply switching off, an AI that folds, fades and blends away to make room.<br>way to go is an interaction project that protects people’s moments by designing how AI steps back to suit each situation.<br>This motion begins with AR glasses and can extend to every device where AI lives.',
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
