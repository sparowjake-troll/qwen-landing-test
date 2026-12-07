/* GetMax landing page: mobile nav, scroll reveal, hero 3D scene.
   Everything here is progressive enhancement: with JS off or blocked,
   the page stays fully readable and the hero shows a static gradient. */

const root = document.documentElement;
root.classList.add('js');

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- mobile nav ---------- */

const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.getElementById('site-nav');

if (navToggle && siteNav) {
  const setMenu = (open) => {
    siteNav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  };
  navToggle.addEventListener('click', () => {
    setMenu(!siteNav.classList.contains('open'));
  });
  siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });
}

/* ---------- scroll reveal ----------
   Hidden states are only armed when this script runs, IntersectionObserver
   exists, and the visitor has not asked for reduced motion. */

const revealEls = document.querySelectorAll('[data-reveal]');

if (revealEls.length && !motionQuery.matches && 'IntersectionObserver' in window) {
  root.classList.add('reveal-on');
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach((el) => revealObserver.observe(el));
}

/* ---------- hero 3D scene ----------
   A slow ring of glowing claim cubes drifting into a central agent sphere.
   Falls back to the CSS gradient when WebGL is missing, Three.js fails to
   load, or the visitor prefers reduced motion. Pauses when the tab is
   hidden or the hero scrolls out of view. Resizes with the window. */

const heroVisual = document.getElementById('hero-visual');
const heroCanvas = document.getElementById('hero-canvas');

function showStaticGradient() {
  if (heroCanvas) heroCanvas.style.display = 'none';
}

function webglSupported() {
  try {
    const probe = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (probe.getContext('webgl2') || probe.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

async function initHeroScene() {
  if (!heroVisual || !heroCanvas) return;

  if (motionQuery.matches) { showStaticGradient(); return; }
  if (!webglSupported()) { showStaticGradient(); return; }

  let THREE;
  try {
    THREE = await import('./vendor/three.module.min.js');
  } catch (error) {
    console.warn('Three.js did not load; showing the static gradient.', error);
    showStaticGradient();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: heroCanvas, antialias: true, alpha: true });
  } catch {
    showStaticGradient();
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf6f5ff, 10, 24);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 1.5, 8.6);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const violetLight = new THREE.PointLight(0x8a6cff, 60, 0, 2);
  violetLight.position.set(4, 6, 6);
  scene.add(violetLight);
  const tealLight = new THREE.PointLight(0x14b8a6, 26, 0, 2);
  tealLight.position.set(-5, -3, 4);
  scene.add(tealLight);

  // the agent: a soft violet sphere at the center
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 48, 48),
    new THREE.MeshStandardMaterial({
      color: 0x6d4dff,
      emissive: 0x5932ea,
      emissiveIntensity: 0.85,
      roughness: 0.35,
      metalness: 0.15
    })
  );
  scene.add(sphere);

  // the claims: cubes on a ring that slowly rotate and drift inward
  const ring = new THREE.Group();
  scene.add(ring);

  const cubeGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
  const cubeMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x7c5cff, emissive: 0x5932ea, emissiveIntensity: 0.7, roughness: 0.4, metalness: 0.1 }),
    new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x14b8a6, emissiveIntensity: 0.55, roughness: 0.45, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ color: 0xb7a5ff, emissive: 0x8a6cff, emissiveIntensity: 0.6, roughness: 0.5, metalness: 0.05 })
  ];

  const CUBE_COUNT = 26;
  const cubes = [];
  for (let i = 0; i < CUBE_COUNT; i++) {
    const mesh = new THREE.Mesh(cubeGeometry, cubeMaterials[i % cubeMaterials.length]);
    ring.add(mesh);
    cubes.push({
      mesh,
      angle: (i / CUBE_COUNT) * Math.PI * 2 + Math.random() * 0.4,
      radius: 3.1 + Math.random() * 1.4,
      orbitSpeed: 0.16 + Math.random() * 0.12,
      driftSpeed: 0.1 + Math.random() * 0.08,
      yBase: (Math.random() - 0.5) * 1.6,
      phase: Math.random() * Math.PI * 2,
      spin: 0.3 + Math.random() * 0.5
    });
  }

  const clock = new THREE.Clock();
  let rafId = null;
  let inView = true;

  function layout() {
    const width = heroVisual.clientWidth;
    const height = heroVisual.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    ring.rotation.y += dt * 0.1;
    sphere.rotation.y += dt * 0.15;

    for (const cube of cubes) {
      cube.angle += dt * cube.orbitSpeed;
      cube.radius -= dt * cube.driftSpeed;
      if (cube.radius < 1.45) {
        // absorbed by the agent; reappear on the outer ring
        cube.radius = 3.4 + Math.random() * 1.2;
        cube.angle = Math.random() * Math.PI * 2;
      }
      const shrink = THREE.MathUtils.clamp((cube.radius - 1.3) / 2.4, 0.25, 1);
      cube.mesh.position.set(
        Math.cos(cube.angle) * cube.radius,
        cube.yBase + Math.sin(t * 0.8 + cube.phase) * 0.18,
        Math.sin(cube.angle) * cube.radius
      );
      cube.mesh.rotation.x += dt * cube.spin;
      cube.mesh.rotation.y += dt * cube.spin * 0.7;
      cube.mesh.scale.setScalar(shrink);
    }

    renderer.render(scene, camera);
  }

  function loop() {
    frame();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (rafId !== null || !inView || document.hidden || motionQuery.matches) return;
    clock.getDelta(); // drop the paused gap so the first frame does not jump
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  layout();
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => layout()).observe(heroVisual);
  } else {
    window.addEventListener('resize', layout);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) start();
      else stop();
    }, { threshold: 0.05 }).observe(heroVisual);
  }

  const onMotionChange = (event) => {
    if (event.matches) {
      stop();
      showStaticGradient();
    } else {
      heroCanvas.style.display = '';
      start();
    }
  };
  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onMotionChange);
  } else if (typeof motionQuery.addListener === 'function') {
    motionQuery.addListener(onMotionChange);
  }

  start();
}

initHeroScene();