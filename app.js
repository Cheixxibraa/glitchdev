const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

// The branded opening plays once on each visit, then hands off to the hero.
const preloader = document.querySelector('#preloader');
const introProgress = document.querySelector('#introProgress');
const introPercent = document.querySelector('#introPercent');
const skipIntro = document.querySelector('#skipIntro');
const prefersLessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let introTimeline;
let introClosed = false;
function closeIntro() {
  if (introClosed) return;
  introClosed = true;
  document.body.classList.remove('is-loading');
  preloader?.setAttribute('aria-hidden', 'true');
  if (preloader) preloader.hidden = true;
  if (gsap && !prefersLessMotion) {
    gsap.fromTo('.hero-name-line', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .85, stagger: .12, ease: 'power4.out' });
    gsap.fromTo(['.hero-manifesto', '.hero-bottom', '.hero-index'], { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, stagger: .1, delay: .12, ease: 'power3.out' });
    gsap.fromTo('.scene-wrap', { scale: .88, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.2, delay: .12, ease: 'power3.out' });
  }
}
function launchIntro() {
  if (!preloader) { closeIntro(); return; }
  if (prefersLessMotion) { closeIntro(); return; }
  const letters = preloader.querySelectorAll('.preloader-word > span');
  if (gsap) {
    const counter = { value: 0 };
    introTimeline = gsap.timeline({ onComplete: closeIntro });
    introTimeline.fromTo(letters, { yPercent: 115, autoAlpha: 0, rotateX: -35 }, { yPercent: 0, autoAlpha: 1, rotateX: 0, duration: .8, stagger: .12, ease: 'power4.out' }, .08)
      .fromTo('.preloader-overline', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .45 }, .28)
      .fromTo('.preloader-track', { autoAlpha: 0, scaleX: .7 }, { autoAlpha: 1, scaleX: 1, duration: .4 }, .5)
      .to(counter, { value: 100, duration: 1.45, ease: 'power2.inOut', onUpdate: () => {
        if (introProgress) introProgress.style.transform = `scaleX(${counter.value / 100})`;
        if (introPercent) introPercent.textContent = String(Math.round(counter.value)).padStart(2, '0');
      } }, .32)
      .to('.preloader-code', { rotate: 0, scale: 1.08, duration: .55, yoyo: true, repeat: 1, ease: 'back.out(2)' }, .75)
      .to(preloader, { yPercent: -110, duration: .82, ease: 'expo.inOut' }, '+=.12');
  } else {
    let count = 0;
    const timer = window.setInterval(() => {
      count = Math.min(100, count + 4);
      if (introProgress) introProgress.style.transform = `scaleX(${count / 100})`;
      if (introPercent) introPercent.textContent = String(count).padStart(2, '0');
      if (count === 100) {
        clearInterval(timer);
        preloader.classList.add('is-exiting');
        window.setTimeout(closeIntro, 850);
      }
    }, 55);
  }
}
skipIntro?.addEventListener('click', () => {
  if (introTimeline) introTimeline.progress(1);
  else { preloader?.classList.add('is-exiting'); window.setTimeout(closeIntro, 850); }
});
launchIntro();

const canvas = document.querySelector('#scene');
const sceneWrap = document.querySelector('.scene-wrap');

// Three.js stays an ES module. If the page is opened directly as a file, keep
// the typography and cursor effects working and leave the visual fallback in place.
async function startScene() {
  try {
    const THREE = await import('https://esm.sh/three@0.186.0');
    renderScene(THREE);
  } catch (error) {
    canvas?.setAttribute('aria-label', 'La scène 3D se charge via l’aperçu web local.');
    console.info('Three.js is unavailable in this preview; showing the scene fallback.');
  }
}

function renderScene(THREE) {
if (canvas && sceneWrap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 7.3);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  scene.add(new THREE.AmbientLight(0xd8e3ce, 1.5));
  const keyLight = new THREE.PointLight(0xcaff52, 30, 18);
  keyLight.position.set(3, 2.4, 4);
  scene.add(keyLight);
  const violetLight = new THREE.PointLight(0xa77bff, 24, 15);
  violetLight.position.set(-3, -1.5, 2);
  scene.add(violetLight);

  const object = new THREE.Group();
  scene.add(object);
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshPhysicalMaterial({ color: 0xcaff52, metalness: .72, roughness: .19, clearcoat: 1, clearcoatRoughness: .1, emissive: 0x344c0a, emissiveIntensity: .32, flatShading: true })
  );
  object.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.115, 1),
    new THREE.MeshBasicMaterial({ color: 0xd6ff8b, wireframe: true, transparent: true, opacity: .55 })
  );
  object.add(wire);

  const haloMaterial = new THREE.MeshBasicMaterial({ color: 0xb58dff, transparent: true, opacity: .78, side: THREE.DoubleSide });
  const haloA = new THREE.Mesh(new THREE.TorusGeometry(1.48, .009, 8, 160), haloMaterial);
  haloA.rotation.set(.8, .3, -.3);
  object.add(haloA);
  const haloB = new THREE.Mesh(new THREE.TorusGeometry(1.72, .006, 8, 160), new THREE.MeshBasicMaterial({ color: 0xcbff4d, transparent: true, opacity: .55 }));
  haloB.rotation.set(1.25, -.45, .25);
  object.add(haloB);

  const nodeGeometry = new THREE.SphereGeometry(.045, 12, 12);
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xe1ffad });
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
    node.position.set(Math.cos(angle) * 1.5, Math.sin(angle) * 1.5, (i % 2 ? .2 : -.25));
    object.add(node);
  }

  const particleCount = 550;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const radius = 2.25 + Math.random() * 2.4;
    const angle = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (Math.random() - .5) * 6;
    positions[i * 3 + 2] = (Math.random() - .5) * 4 - 1;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xd7e9b0, size: .016, transparent: true, opacity: .75, sizeAttenuation: true }));
  scene.add(particles);

  let pointerX = 0;
  let pointerY = 0;
  const scrollMotion = { turn: 0, tilt: 0, lift: 0, scale: 1, introScale: 0 };
  let dragging = false;
  let previousX = 0;
  let previousY = 0;
  let targetRotationY = 0;
  let targetRotationX = 0;
  sceneWrap.addEventListener('pointerdown', (event) => {
    dragging = true;
    previousX = event.clientX;
    previousY = event.clientY;
    sceneWrap.setPointerCapture(event.pointerId);
  });
  sceneWrap.addEventListener('pointermove', (event) => {
    const rect = sceneWrap.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - .5) * 2;
    pointerY = ((event.clientY - rect.top) / rect.height - .5) * 2;
    if (dragging) {
      targetRotationY += (event.clientX - previousX) * .008;
      targetRotationX += (event.clientY - previousY) * .006;
      previousX = event.clientX;
      previousY = event.clientY;
    }
  });
  const release = () => { dragging = false; };
  sceneWrap.addEventListener('pointerup', release);
  sceneWrap.addEventListener('pointercancel', release);

  const resize = () => {
    const rect = sceneWrap.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 640 ? 8.4 : 7.3;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(sceneWrap);
  resize();

  gsap?.to(scrollMotion, {
    turn: .72,
    tilt: -.18,
    lift: -.24,
    scale: .78,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .8 }
  });

  const clock = new THREE.Clock();
  let frame;
  const render = () => {
    frame = requestAnimationFrame(render);
    const t = clock.getElapsedTime();
    object.rotation.y += (targetRotationY + t * .11 + scrollMotion.turn - object.rotation.y) * .035;
    object.rotation.x += (targetRotationX + pointerY * .1 + scrollMotion.tilt - object.rotation.x) * .035;
    object.rotation.z = Math.sin(t * .23) * .08 + pointerX * .06;
    object.position.y += (scrollMotion.lift - object.position.y) * .04;
    object.scale.setScalar(scrollMotion.scale * scrollMotion.introScale);
    core.rotation.y = -t * .12;
    wire.rotation.y = t * .09;
    haloA.rotation.z += .0024;
    haloB.rotation.x -= .0018;
    particles.rotation.y = t * .012;
    keyLight.position.x = 2.8 + pointerX * .55;
    renderer.render(scene, camera);
  };
  render();

  // Tiny GSAP entry movement; the canvas remains usable when motion is reduced.
  if (gsap) {
    gsap.to(scrollMotion, { introScale: 1, duration: 1.4, ease: 'elastic.out(1, 0.55)' });
    gsap.fromTo(core.material, { emissiveIntensity: .05 }, { emissiveIntensity: .38, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  } else {
    scrollMotion.introScale = 1;
  }
  window.addEventListener('pagehide', () => cancelAnimationFrame(frame), { once: true });
}
}
startScene();

// Mobile navigation.
const menuToggle = document.querySelector('#menuToggle');
const nav = document.querySelector('#nav');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

// Split visible copy into words so the reading reveal can follow the scroll in both directions.
const splitTargets = document.querySelectorAll(
  '.studio h2, .studio-text .big-copy, .studio-text>p, .section-title, .service-row h3, .service-row p, .work-intro h2, .work-intro p, .project-meta h3, .stack h2, .stack-content>p, .contact h2, .contact-bottom>p'
);
function splitWords(element) {
  if (element.dataset.wordReveal === 'true') return [...element.querySelectorAll('.word-ink')];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) if (walker.currentNode.textContent.trim()) textNodes.push(walker.currentNode);
  textNodes.forEach((textNode) => {
    const fragment = document.createDocumentFragment();
    textNode.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        fragment.append(document.createTextNode(part));
        return;
      }
      const mask = document.createElement('span');
      const ink = document.createElement('span');
      mask.className = 'word-mask';
      ink.className = 'word-ink';
      ink.textContent = part;
      mask.append(ink);
      fragment.append(mask);
    });
    textNode.replaceWith(fragment);
  });
  element.dataset.wordReveal = 'true';
  return [...element.querySelectorAll('.word-ink')];
}

const reduceMotion = prefersLessMotion;
if (!reduceMotion && gsap && ScrollTrigger) {
  splitTargets.forEach((element) => {
    const words = splitWords(element);
    if (element.closest('.hero')) {
      gsap.fromTo(words, { yPercent: 112, opacity: .1 }, { yPercent: 0, opacity: 1, duration: .85, stagger: .08, delay: .2, ease: 'power3.out' });
      return;
    }
    gsap.fromTo(words,
      { yPercent: 112, opacity: .16 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 1,
        stagger: .035,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 88%', end: 'bottom 61%', scrub: .55 }
      }
    );
  });

  document.querySelectorAll('.section-head, .studio-stats, .service-row, .project-card, .project-placeholder, .contact-actions, .quote-panel, .contact-email, .social-row').forEach((element) => {
    gsap.fromTo(element, { y: 28, opacity: .4 }, {
      y: 0,
      opacity: 1,
      ease: 'none',
      scrollTrigger: { trigger: element, start: 'top 94%', end: 'top 67%', scrub: .65 }
    });
  });

  const progress = document.querySelector('#scrollProgress');
  if (progress) gsap.to(progress, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: true } });

  const backToTop = document.querySelector('#backToTop');
  ScrollTrigger.create({
    start: 480,
    onEnter: () => backToTop?.classList.add('shown'),
    onLeaveBack: () => backToTop?.classList.remove('shown')
  });
  ScrollTrigger.create({
    start: 100,
    onEnter: () => document.querySelector('.topbar')?.classList.add('scrolled'),
    onLeaveBack: () => document.querySelector('.topbar')?.classList.remove('scrolled')
  });

  document.fonts?.ready?.then(() => ScrollTrigger.refresh());
} else if (!reduceMotion) {
  const readingBlocks = [
    ...splitTargets,
    ...document.querySelectorAll('.section-head, .studio-stats, .service-row, .project-card, .project-placeholder, .contact-actions, .quote-panel, .contact-email, .social-row')
  ];
  readingBlocks.forEach((element) => element.classList.add('reading-copy'));
  splitTargets.forEach((element) => {
    splitWords(element).forEach((word, index) => word.style.setProperty('--word-step', index));
    if (element.closest('.hero')) element.classList.add('is-readable');
  });
  const readingObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-readable', entry.isIntersecting));
  }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
  readingBlocks.forEach((element) => readingObserver.observe(element));

  const progress = document.querySelector('#scrollProgress');
  const backToTop = document.querySelector('#backToTop');
  const topbar = document.querySelector('.topbar');
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    backToTop?.classList.toggle('shown', scrollY > 480);
    topbar?.classList.toggle('scrolled', scrollY > 100);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();
}

// A small custom pointer shaped like the GlitchDev code cursor mark.
const customCursor = document.querySelector('#customCursor');
const hasPrecisePointer = matchMedia('(pointer: fine)').matches;
if (customCursor && hasPrecisePointer) {
  const moveX = gsap?.quickTo(customCursor, 'x', { duration: .18, ease: 'power3' });
  const moveY = gsap?.quickTo(customCursor, 'y', { duration: .18, ease: 'power3' });
  document.body.classList.add('custom-cursor-active');
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    if (moveX && moveY) {
      moveX(event.clientX);
      moveY(event.clientY);
    } else {
      customCursor.style.left = `${event.clientX}px`;
      customCursor.style.top = `${event.clientY}px`;
    }
    customCursor.classList.add('visible');
  }, { passive: true });
  document.addEventListener('pointerleave', () => customCursor.classList.remove('visible'));

  document.querySelectorAll('a, button, .scene-wrap, .service-row').forEach((element) => {
    element.addEventListener('pointerenter', () => {
      customCursor.classList.add('hovering');
    });
    element.addEventListener('pointerleave', () => {
      customCursor.classList.remove('hovering');
    });
  });
  window.addEventListener('pointerdown', () => customCursor.classList.add('pressed'));
  window.addEventListener('pointerup', () => customCursor.classList.remove('pressed'));
}

// Brief yellow tap marker for touch screens; desktop keeps the arrow cursor.
const touchFeedback = document.querySelector('#touchFeedback');
let touchFeedbackTimer;
if (touchFeedback) {
  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    touchFeedback.style.left = `${event.clientX}px`;
    touchFeedback.style.top = `${event.clientY}px`;
    touchFeedback.classList.remove('show');
    void touchFeedback.offsetWidth;
    touchFeedback.classList.add('show');
    window.clearTimeout(touchFeedbackTimer);
    touchFeedbackTimer = window.setTimeout(() => touchFeedback.classList.remove('show'), 620);
  }, { passive: true });
}
