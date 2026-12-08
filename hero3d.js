// 3D hero scene: a growth chart that builds itself, a lead that climbs it,
// and floating ad cards. Blue and white only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host = document.getElementById('hero3d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

if (host && webglOK()) init();

function init() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
  camera.position.set(20, 15, 22);
  camera.lookAt(0, 3.2, 0);

  // Lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfe0f7, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-8, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
  sun.shadow.radius = 6;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9cc3ff, 0.8);
  rim.position.set(10, 6, -10);
  scene.add(rim);

  // Floor that only shows shadows
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.13, color: 0x123a82 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Materials
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf5f8ff, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.2 });
  const ice = new THREE.MeshPhysicalMaterial({ color: 0xbcd6fb, roughness: 0.3, clearcoat: 1 });
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x2f6bff, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0x5b8dff, metalness: 0.25, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbcd6fb, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85, side: THREE.DoubleSide });

  const world = new THREE.Group();
  scene.add(world);

  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  // Base slab
  const slab = shadowy(new THREE.Mesh(new RoundedBoxGeometry(11, 0.5, 5.2, 4, 0.22), white));
  slab.position.set(0, 0.25, 0);
  world.add(slab);

  // Growth bars (the chart)
  const heights = [1.3, 2.1, 3.0, 4.1, 5.4];
  const mats = [white, ice, white, ice, blue];
  const bars = heights.map((h, i) => {
    const g = new RoundedBoxGeometry(1.5, h, 1.5, 4, 0.16);
    g.translate(0, h / 2, 0);
    const m = shadowy(new THREE.Mesh(g, mats[i]));
    m.position.set(-4 + i * 2, 0.5, 0.6 - i * 0.3);
    m.userData.h = h;
    m.scale.y = 0.001;
    world.add(m);
    return m;
  });

  // Lead sphere that climbs the bars
  const lead = shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 48), chrome));
  world.add(lead);

  // Coin (a converted lead) and a funnel
  const coin = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.2, 64), blue));
  coin.rotation.set(Math.PI / 2.4, 0, 0.3);
  world.add(coin);

  const funnel = new THREE.Group();
  const cone = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.25, 1.5, 48, 1, true), glass));
  const spout = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.7, 32), glass));
  spout.position.y = -1.1;
  funnel.add(cone, spout);
  world.add(funnel);

  const orb = shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 32), blue));
  world.add(orb);

  // Ad cards with real numbers
  function cardTexture(top, big, sub, accent) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 320;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff';
    x.beginPath(); x.roundRect(0, 0, 512, 320, 40); x.fill();
    x.fillStyle = accent ? '#2f6bff' : '#e7effc';
    x.beginPath(); x.roundRect(32, 32, 120, 36, 18); x.fill();
    x.fillStyle = accent ? '#ffffff' : '#2f6bff';
    x.font = '600 20px Manrope, Arial, sans-serif';
    x.fillText(top, 46, 57);
    x.fillStyle = '#0c2a63';
    x.font = '600 88px "Playfair Display", Georgia, serif';
    x.fillText(big, 32, 180);
    x.fillStyle = '#4f6a92';
    x.font = '500 26px Manrope, Arial, sans-serif';
    x.fillText(sub, 34, 226);
    x.fillStyle = '#dbe8fb';
    x.beginPath(); x.roundRect(32, 258, 448, 14, 7); x.fill();
    x.fillStyle = '#2f6bff';
    x.beginPath(); x.roundRect(32, 258, accent ? 400 : 330, 14, 7); x.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function card(top, big, sub, accent) {
    const g = new THREE.Group();
    const back = shadowy(new THREE.Mesh(new RoundedBoxGeometry(3.2, 2, 0.12, 4, 0.08), white));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 1.9), new THREE.MeshBasicMaterial({ map: cardTexture(top, big, sub, accent), transparent: true, toneMapped: false }));
    face.position.z = 0.065;
    g.add(back, face);
    world.add(g);
    return g;
  }
  const cards = [
    { g: card('Meta Ads', '750+', 'MQLs generated', true), p: new THREE.Vector3(0.6, 7.4, 2.8), r: new THREE.Euler(-0.08, 0.55, 0.06) },
    { g: card('Google Ads', '80%', 'qualification rate', false), p: new THREE.Vector3(6.4, 3.6, 3.4), r: new THREE.Euler(-0.05, 0.62, -0.05) },
    { g: card('Pipeline', '₹30-40Cr', 'associated value', false), p: new THREE.Vector3(1.2, 9.0, -3.8), r: new THREE.Euler(-0.1, 0.58, 0.03) },
  ];

  // Layout: push the scene right on wide screens so the headline has room
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const wide = w > 900;
    if (wide) camera.setViewOffset(w, h, -w * 0.24, -h * 0.07, w, h);
    else camera.clearViewOffset();
    camera.fov = wide ? 30 : 27;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  // Mouse parallax
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });

  // Animation helpers
  const easeOutBack = (t) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const top = (i) => new THREE.Vector3(bars[i].position.x, 0.5 + bars[i].userData.h + 0.55, bars[i].position.z);

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);

  const clock = new THREE.Clock();
  const start = still ? -100 : 0;

  function frame() {
    const t = clock.getElapsedTime() - start;

    // 1. Bars rise one after another
    bars.forEach((b, i) => { b.scale.y = Math.max(0.001, easeOutBack(clamp((t - 0.2 - i * 0.18) / 0.9))); });

    // 2. Cards fly in and float
    cards.forEach((c, i) => {
      const k = easeOut(clamp((t - 1.2 - i * 0.2) / 1.1));
      c.g.position.set(c.p.x, c.p.y + (1 - k) * 6 + Math.sin(t * 0.9 + i * 2) * 0.18, c.p.z);
      c.g.rotation.set(c.r.x + Math.sin(t * 0.6 + i) * 0.04, c.r.y + Math.sin(t * 0.5 + i) * 0.06, c.r.z);
      c.g.scale.setScalar(Math.max(0.001, k));
    });

    // 3. The lead hops from bar to bar, then starts again
    const hopStart = 2.0, hopDur = 0.7, cycle = hopDur * 5 + 1.4;
    if (t < hopStart) {
      const k = clamp(t / hopStart);
      lead.position.copy(top(0)).add(new THREE.Vector3(0, (1 - easeOut(k)) * 8, 0));
    } else {
      const ct = (t - hopStart) % cycle;
      const step = Math.min(4, Math.floor(ct / hopDur));
      if (ct >= hopDur * 4) {
        lead.position.copy(top(4));
        lead.position.y += Math.abs(Math.sin((ct - hopDur * 4) * 6)) * 0.25 * Math.max(0, 1 - (ct - hopDur * 4));
      } else {
        const k = (ct % hopDur) / hopDur;
        const a = top(step), b = top(step + 1);
        lead.position.lerpVectors(a, b, k);
        lead.position.y += Math.sin(Math.PI * k) * 1.4;
      }
      lead.rotation.z -= 0.05;
    }

    // 4. Coin, funnel and orb drift
    coin.position.set(-3.4, 1.4 + Math.sin(t * 1.2) * 0.2, 3.6);
    coin.rotation.y = t * 0.8;
    funnel.position.set(-4.6, 3.6 + Math.sin(t * 0.9 + 1) * 0.3, -1.6);
    funnel.rotation.set(0.15, t * 0.3, -0.1);
    orb.position.set(-4.6, 1.5 + Math.abs(Math.sin(t * 1.6)) * 0.9, -1.6);

    // Parallax
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    world.rotation.y = mx * 0.18;
    world.rotation.x = my * 0.05;

    renderer.render(scene, camera);
  }

  if (still) { frame(); host.classList.add("ready"); return; }
  renderer.setAnimationLoop(() => { if (visible) frame(); });
  host.classList.add('ready');
}
