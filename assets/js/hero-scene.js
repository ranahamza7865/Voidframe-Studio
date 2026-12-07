/* Voidform hero scene — vanilla three.js rebuild of the reference hero-scene chunk:
   chrome sphere + three orbiting torus rings + seeded starfield, driven by pointer and scroll.
   Timings/params decoded from the client's own deployed bundle (Gb/qb/Jb components). */
(function () {
  "use strict";

  if (!window.THREE) return;

  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var compactMQ = window.matchMedia("(max-width: 1023px)");
  var wrap = document.querySelector(".hero-orb-wrap");
  var heroSection = document.getElementById("top");
  if (!wrap || !heroSection) return;

  var PURPLE = 0xa855f7;
  var CYAN = 0x5ee7f2;

  var canvas = document.createElement("canvas");
  canvas.className = "hero-canvas";
  canvas.setAttribute("aria-hidden", "true");
  wrap.appendChild(canvas);

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (err) {
    canvas.remove();
    return; // WebGL unavailable: the CSS orb fallback stays visible
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearAlpha(0);

  function dprCap() { return compactMQ.matches ? 1.5 : 2; }
  function applyDPR() { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap())); }
  applyDPR();

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1000);
  camera.position.set(0, 0, 6.2);

  /* ----- baked environment map (drei <Environment resolution=256 frames=1> equivalent) ----- */

  var envRT = new THREE.WebGLCubeRenderTarget(256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  var cubeCamera = new THREE.CubeCamera(0.1, 1000, envRT);
  var envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#07060c");

  function former(geometry, colorHex, intensity, position, rotation, scale) {
    var mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex).multiplyScalar(intensity), side: THREE.DoubleSide, toneMapped: false })
    );
    if (position) mesh.position.set(position[0], position[1], position[2]);
    if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
    envScene.add(mesh);
  }

  former(new THREE.PlaneGeometry(1, 1), "#ffffff", 4, [0, 4, -3], null, [8, 1.2, 1]);            // top softbox
  former(new THREE.PlaneGeometry(1, 1), PURPLE, 6, [-5, 0, 0], [0, Math.PI / 2, 0], [6, 3, 1]);  // purple wall, left
  former(new THREE.PlaneGeometry(1, 1), CYAN, 6, [5, 0, 0], [0, -Math.PI / 2, 0], [6, 3, 1]);    // cyan wall, right
  former(new THREE.RingGeometry(0.25, 0.5, 64), "#ffffff", 2, [0, -3, 3], null, [2, 2, 2]);      // front ring
  former(new THREE.RingGeometry(0, 0.5, 64), "#8b8fb0", 1.4, [0, -5, 1], [-Math.PI / 2, 0, 0], [6, 6, 6]); // floor disc

  cubeCamera.update(renderer, envScene);
  scene.environment = envRT.texture;

  /* ----- lights ----- */

  scene.add(new THREE.AmbientLight(0xffffff, 0.2));
  var purpleLight = new THREE.PointLight(PURPLE, 30);
  purpleLight.position.set(-4, 2, 3);
  scene.add(purpleLight);
  var cyanLight = new THREE.PointLight(CYAN, 24);
  cyanLight.position.set(4, -1, 3);
  scene.add(cyanLight);

  /* ----- sphere + rings (component Gb) ----- */

  var outerGroup = new THREE.Group(); // holds the mobile y-offset
  scene.add(outerGroup);
  var group = new THREE.Group();
  outerGroup.add(group);

  group.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 128, 128),
    new THREE.MeshPhysicalMaterial({ color: 0xd9dbe6, metalness: 1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.25, envMapIntensity: 1.4 })
  ));

  var ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.012, 16, 256), new THREE.MeshBasicMaterial({ color: CYAN, toneMapped: false }));
  ring1.rotation.set(1.35, 0.2, 0);
  group.add(ring1);

  var ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.008, 16, 256), new THREE.MeshBasicMaterial({ color: PURPLE, toneMapped: false }));
  ring2.rotation.set(1.15, -0.5, 0.4);
  group.add(ring2);

  var ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.004, 12, 256), new THREE.MeshBasicMaterial({ color: CYAN, toneMapped: false, transparent: true, opacity: 0.5 }));
  ring3.rotation.set(0.3, 0, 1.2);
  group.add(ring3);

  /* ----- starfield (components Kb + qb) ----- */

  function starGeometry(count) {
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var purple = new THREE.Color(PURPLE);
    var cyan = new THREE.Color(CYAN);
    for (var i = 0; i < count; i++) {
      var radius = 2.6 + rnd() * 3.4;
      var theta = rnd() * Math.PI * 2;
      var phi = Math.acos(2 * rnd() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = radius * Math.cos(phi);
      var c = rnd() > 0.5 ? purple : cyan;
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geometry;
  }

  var starMaterial = new THREE.PointsMaterial({ size: 0.025, vertexColors: true, transparent: true, opacity: 0.8, sizeAttenuation: true, depthWrite: false });
  var stars = new THREE.Points(starGeometry(compactMQ.matches ? 500 : 1400), starMaterial);
  scene.add(stars);

  function applyCompact() {
    outerGroup.position.y = compactMQ.matches ? 1.6 : 0;
    stars.geometry.dispose();
    stars.geometry = starGeometry(compactMQ.matches ? 500 : 1400);
  }
  if (typeof compactMQ.addEventListener === "function") compactMQ.addEventListener("change", applyCompact);
  else if (typeof compactMQ.addListener === "function") compactMQ.addListener(applyCompact);
  applyCompact();

  /* ----- pointer (r3f state.pointer equivalent, normalised over the canvas) ----- */

  var pointer = { x: 0, y: 0 };
  function clamp11(v) { return v < -1 ? -1 : v > 1 ? 1 : v; }
  window.addEventListener("pointermove", function (e) {
    var rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointer.x = clamp11(((e.clientX - rect.left) / rect.width) * 2 - 1);
    pointer.y = clamp11(-(((e.clientY - rect.top) / rect.height) * 2 - 1));
  }, { passive: true });

  /* ----- scroll progress of the hero (offset ["start start", "end start"]) ----- */

  function heroProgress() {
    var rect = heroSection.getBoundingClientRect();
    var viewH = window.innerHeight || 1;
    var p = -rect.top / Math.max(rect.height, 1);
    var exit = p; // 0 at rest, 1 once the hero has fully scrolled past the top edge
    void viewH;
    return exit < 0 ? 0 : exit > 1 ? 1 : exit;
  }

  /* ----- sizing + visibility ----- */

  function resize() {
    var w = wrap.clientWidth;
    var h = wrap.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize, { passive: true });
  resize();

  var inView = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
    }, { threshold: 0.02 }).observe(wrap);
  }

  /* ----- frame loop (component Gb's useFrame) ----- */

  var clock = new THREE.Clock();
  var damp = THREE.MathUtils.damp;

  function tick() {
    requestAnimationFrame(tick);
    if (!inView || document.hidden) return;
    var delta = Math.min(clock.getDelta(), 0.1);
    var t = clock.elapsedTime;
    var f = reduceMQ.matches ? 0 : 1; // the reference's `+!t` motion gate
    var scroll = heroProgress();

    group.rotation.x = damp(group.rotation.x, pointer.y * -0.35 + scroll * 0.6, 3, delta);
    group.rotation.y = damp(group.rotation.y, pointer.x * 0.5, 3, delta);
    group.position.y = damp(group.position.y, scroll * -1.2, 4, delta);
    group.scale.setScalar(damp(group.scale.x, 1 - scroll * 0.25, 4, delta));

    ring1.rotation.z += delta * 0.35 * f;
    ring2.rotation.z -= delta * 0.22 * f;
    ring2.rotation.x = 1.15 + Math.sin(t * 0.4) * 0.08 * f;
    ring3.rotation.y += delta * 0.5 * f;

    camera.position.x = Math.sin(t * 0.15) * 0.35 * f;
    camera.position.z = damp(camera.position.z, compactMQ.matches ? 10.5 : 6.2, 4, delta);
    camera.lookAt(0, 0, 0);

    stars.rotation.y += delta * 0.03 * f;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(tick);

  // scene is live: retire the CSS orb fallback
  wrap.classList.add("scene-live");
})();
