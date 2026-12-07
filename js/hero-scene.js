/* Voidframe Studio — hero 3-D scene.
   Faithful vanilla-Three.js port of the reference site's react-three-fiber
   scene, using the original parameters. Written as a CLASSIC script (no ES
   modules) so the site also works when opened directly from disk (file://),
   where browsers block module loading. Three.js r160 UMD provides window.THREE.

   - chrome sphere: SphereGeometry(1.1, 128, 128), MeshPhysicalMaterial
     color #e4e6ee, metalness 1, roughness .14, clearcoat 1,
     clearcoatRoughness .05, envMapIntensity 1.4
   - three torus rings with soft halos:
       r 1.65 #b66cff tilt [1.2, .3, 0]  speed  .4  thickness .012
       r 1.95 #5ee8ff tilt [1.75,-.5,.4] speed -.3  thickness .008
       r 2.25 #ff2d4a tilt [.6, .9, .2]  speed  .2  thickness .009
   - 900 star points (seeded rng, flattened), size .025 #cfd6ff
   - lights: ambient .2, purple point 30 @ [3,2,3], cyan point 24 @ [-3,-1,2]
   - studio environment rendered once into a 256px half-float cube map from
     five lightformer planes + one ring on a #14121c background
   - motion: the whole group revolves (elapsed * .12), tilts with scroll
     (scroll/innerHeight capped at 1.2), sinks -.8 * scroll, pointer
     parallax on group and camera.x; all damped (lambda 3, camera 2)
   - camera: fov 42, position [0, 0, 5.4], transparent canvas, ACES tone map */

(function () {
  'use strict';

  const sceneEl = document.getElementById('hero-scene');
  const canvas = document.getElementById('hero-canvas');
  if (!sceneEl || !canvas || typeof window.THREE === 'undefined') {
    return; /* Three.js missing or elements absent: the CSS sphere fallback stays. */
  }

  /* Ring and light colors follow the configured palette (css/styles.css
     tokens, which js/site.js sets from js/config.js). */
  let PURPLE = '#b66cff';
  let CYAN = '#5ee8ff';
  let RED = '#ff2d4a';

  try {
    initScene(window.THREE);
  } catch (err) {
    /* WebGL unavailable or context lost: the CSS sphere fallback stays. */
  }

  function initScene(THREE) {
    PURPLE = cssVarColor('--primary', PURPLE);
    CYAN = cssVarColor('--chart-2', CYAN);
    RED = cssVarColor('--red', RED);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motion = reduceMotion ? 0 : 1;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1000);
    camera.position.set(0, 0, 5.4);

    scene.add(new THREE.AmbientLight(0xffffff, 0.2));
    const lightPurple = new THREE.PointLight(PURPLE, 30);
    lightPurple.position.set(3, 2, 3);
    scene.add(lightPurple);
    const lightCyan = new THREE.PointLight(CYAN, 24);
    lightCyan.position.set(-3, -1, 2);
    scene.add(lightCyan);

    scene.environment = buildEnvironment(renderer);

    const group = new THREE.Group();
    scene.add(group);
    group.add(buildSphere());

    const rings = [
      buildRing(1.65, PURPLE, [1.2, 0.3, 0], 0.4, 0.012),
      buildRing(1.95, CYAN, [1.75, -0.5, 0.4], -0.3, 0.008),
      buildRing(2.25, RED, [0.6, 0.9, 0.2], 0.2, 0.009),
    ];
    rings.forEach((ring) => group.add(ring.group));

    const stars = buildStars(900);
    group.add(stars);

    // Pointer in NDC over the canvas, y up — same event source as the original.
    const pointer = new THREE.Vector2(0, 0);
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    }, { passive: true });

    const clock = new THREE.Clock();
    const damp = THREE.MathUtils.damp;
    let rafId = 0;
    let running = false;

    function frame() {
      if (!running) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const a = Math.min(window.scrollY / window.innerHeight, 1.2);
      const tiltX = pointer.y * 0.35 * motion + a * 0.6;
      const tiltY = pointer.x * 0.5 * motion + elapsed * 0.12 * motion;
      group.rotation.x = damp(group.rotation.x, tiltX, 3, delta);
      group.rotation.y = damp(group.rotation.y, tiltY, 3, delta);
      group.position.y = damp(group.position.y, -a * 0.8, 3, delta);
      camera.position.x = damp(camera.position.x, pointer.x * 0.4 * motion, 2, delta);
      camera.lookAt(0, 0, 0);
      rings.forEach((ring) => { ring.mesh.rotation.z += delta * ring.speed; });
      stars.rotation.y += delta * 0.03;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(frame);
    }

    function resize() {
      const rect = sceneEl.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    window.addEventListener('resize', () => { resize(); }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(() => resize()).observe(sceneEl);
    resize();

    // The 3-D sphere replaces the CSS fallback sphere.
    sceneEl.classList.add('is-live');

    // Render only while the hero is on screen.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !running) {
            running = true;
            clock.getDelta();
            rafId = requestAnimationFrame(frame);
          } else if (!entry.isIntersecting && running) {
            running = false;
            cancelAnimationFrame(rafId);
          }
        });
      }, { threshold: 0.02 }).observe(sceneEl);
    }
    running = true;
    rafId = requestAnimationFrame(frame);

    // Small debug handle for verification (group revolution, camera parallax).
    window.__voidframeHero = { group, camera };
  }

  function buildSphere() {
    return new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 128, 128),
      new THREE.MeshPhysicalMaterial({
        color: '#e4e6ee',
        metalness: 1,
        roughness: 0.14,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.4,
      })
    );
  }

  function buildRing(radius, color, tilt, speed, thickness) {
    const group = new THREE.Group();
    group.rotation.set(tilt[0], tilt[1], tilt[2]);
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(radius, thickness, 16, 220),
      new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.9 })
    );
    group.add(mesh);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(radius, thickness * 5, 16, 220),
      new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.08, depthWrite: false })
    );
    group.add(halo);
    return { group, mesh, speed };
  }

  function buildStars(count) {
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 2.2 + rand() * 3.2;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      size: 0.025,
      color: '#cfd6ff',
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
      depthWrite: false,
    });
    return new THREE.Points(geometry, material);
  }

  function lightformer(form, color, intensity, position, scale, rotation) {
    const geometry = form === 'ring'
      ? new THREE.RingGeometry(0.25, 0.5, 64)
      : new THREE.PlaneGeometry(1, 1);
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
    material.color.set(color).multiplyScalar(intensity);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    if (rotation && rotation.x) mesh.rotation.x = rotation.x;
    if (rotation && rotation.y) mesh.rotation.y = rotation.y;
    if (!rotation) mesh.lookAt(0, 0, 0);
    return mesh;
  }

  function buildEnvironment(renderer) {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#14121c');
    envScene.add(lightformer('rect', '#ffffff', 2.5, [0, 5, -3], [12, 2, 1]));
    envScene.add(lightformer('rect', '#ffffff', 1.2, [0, -5, -2], [12, 3, 1], { x: Math.PI / 2 }));
    envScene.add(lightformer('rect', PURPLE, 3, [5, 1, 0], [10, 6, 1], { y: -Math.PI / 2 }));
    envScene.add(lightformer('rect', CYAN, 2.5, [-5, -1, 0], [10, 5, 1], { y: Math.PI / 2 }));
    envScene.add(lightformer('rect', '#c9c3e6', 1.5, [0, 0, -6], [14, 8, 1]));
    envScene.add(lightformer('ring', '#ffffff', 1.5, [-2, 2, 5], [1.5, 1.5, 1.5]));
    const target = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
    const cubeCamera = new THREE.CubeCamera(0.1, 1000, target);
    cubeCamera.update(renderer, envScene);
    return target.texture;
  }

  /* Reads a CSS custom property and normalizes it to an rgb() string that
     THREE.Color understands (handles oklch()/hex/rgb via the browser). */
  function cssVarColor(name, fallback) {
    try {
      const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      if (!raw) return fallback;
      const probe = document.createElement('span');
      probe.style.color = raw;
      document.body.appendChild(probe);
      const normalized = getComputedStyle(probe).color;
      document.body.removeChild(probe);
      const match = normalized.match(/(\d+\.?\d*),\s*(\d+\.?\d*),\s*(\d+\.?\d*)/);
      if (!match) return fallback;
      return 'rgb(' + Math.round(parseFloat(match[1])) + ',' + Math.round(parseFloat(match[2])) + ',' + Math.round(parseFloat(match[3])) + ')';
    } catch (err) {
      return fallback;
    }
  }
})();
