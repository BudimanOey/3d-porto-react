import * as THREE from 'three';

export interface HeroSceneOptions {
  accent: string;
  flow: number;
}

export interface HeroHandle {
  setAccent(accent: string): void;
  dispose(): void;
}

interface HeroNodeDef {
  p: [number, number, number];
  c: string;
  kind: 'stack' | 'drum' | 'gate';
}

const COOL = '#7fb2cc';
const WARM = '#f08a4b';
const PALE = '#cdd3d0';
const DOCK = '#4aa3e0';

const NODES: HeroNodeDef[] = [
  { p: [0, 1.85, 0], c: COOL, kind: 'stack' },
  { p: [-2.05, 0.5, 0.5], c: COOL, kind: 'stack' },
  { p: [2.05, 0.5, -0.5], c: WARM, kind: 'stack' },
  { p: [-1.5, -1.65, -0.4], c: PALE, kind: 'drum' },
  { p: [1.5, -1.65, 0.4], c: PALE, kind: 'drum' },
  { p: [0, -0.35, 0], c: DOCK, kind: 'gate' },
];

const EDGES: [number, number][] = [
  [5, 0], [5, 1], [5, 2], [1, 3], [2, 4], [5, 3], [5, 4],
];

const PACKET_COUNT = 70;

function roundedRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeGlowTexture(): THREE.CanvasTexture {
  const gc = document.createElement('canvas');
  gc.width = gc.height = 128;
  const gx = gc.getContext('2d')!;
  const grd = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,0.9)');
  grd.addColorStop(0.45, 'rgba(255,255,255,0.3)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  gx.fillStyle = grd;
  gx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(gc);
}

export function mountHero(canvas: HTMLCanvasElement, opts: HeroSceneOptions): HeroHandle {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const disposers: Array<() => void> = [];

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return { setAccent() {}, dispose() {} };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0.4, 1.1, 8.4);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x11141c, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 0.95);
  key.position.set(4, 6, 7);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x88aacc, 0.55);
  rim.position.set(-5, 2, -4);
  scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);

  const plateGeo = new THREE.ExtrudeGeometry(roundedRect(1.05, 0.16, 0.045), {
    depth: 0.46,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 8,
  });
  plateGeo.center();
  const drumGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.62, 36);
  const ringGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.05, 36);

  const geometries: THREE.BufferGeometry[] = [plateGeo, drumGeo, ringGeo];
  const materials: THREE.Material[] = [];

  const bodyMat = (c: THREE.ColorRepresentation) => {
    const m = new THREE.MeshStandardMaterial({
      color: 0x202a37, roughness: 0.42, metalness: 0.35,
      emissive: new THREE.Color(c), emissiveIntensity: 0.14,
    });
    materials.push(m);
    return m;
  };
  const accMat = (c: THREE.ColorRepresentation) => {
    const m = new THREE.MeshStandardMaterial({
      color: c, emissive: c, emissiveIntensity: 0.6, roughness: 0.35, metalness: 0.45,
    });
    materials.push(m);
    return m;
  };

  const glowTex = makeGlowTexture();

  const positions = NODES.map((n) => new THREE.Vector3().fromArray(n.p));

  NODES.forEach((n, i) => {
    const col = new THREE.Color(n.c);
    const g = new THREE.Group();
    g.position.copy(positions[i]);

    if (n.kind === 'stack') {
      for (let j = 0; j < 3; j++) {
        const m = new THREE.Mesh(plateGeo, j === 2 ? accMat(col) : bodyMat(col));
        m.position.y = (j - 1) * 0.24;
        g.add(m);
      }
    } else if (n.kind === 'drum') {
      g.add(new THREE.Mesh(drumGeo, bodyMat(col)));
      const t = new THREE.Mesh(ringGeo, accMat(col));
      t.position.y = 0.34;
      g.add(t);
    } else {
      [-0.38, 0.38].forEach((x) => {
        const geo = new THREE.BoxGeometry(0.14, 0.8, 0.26);
        geometries.push(geo);
        const p = new THREE.Mesh(geo, bodyMat(col));
        p.position.x = x;
        g.add(p);
      });
      const lintelGeo = new THREE.BoxGeometry(1.02, 0.18, 0.32);
      geometries.push(lintelGeo);
      const l = new THREE.Mesh(lintelGeo, accMat(col));
      l.position.y = 0.44;
      g.add(l);
      const fieldGeo = new THREE.BoxGeometry(0.56, 0.64, 0.04);
      geometries.push(fieldGeo);
      const fieldMat = new THREE.MeshStandardMaterial({
        color: col, emissive: col, emissiveIntensity: 0.3, transparent: true, opacity: 0.34,
      });
      materials.push(fieldMat);
      g.add(new THREE.Mesh(fieldGeo, fieldMat));
    }

    group.add(g);

    const spriteMat = new THREE.SpriteMaterial({
      map: glowTex, color: col, transparent: true, opacity: 0.42,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    materials.push(spriteMat);
    const sp = new THREE.Sprite(spriteMat);
    sp.scale.set(3.1, 2.3, 1);
    sp.position.copy(positions[i]);
    sp.position.z -= 0.3;
    group.add(sp);
  });

  const linePositions: number[] = [];
  EDGES.forEach(([a, b]) => {
    linePositions.push(
      positions[a].x, positions[a].y, positions[a].z,
      positions[b].x, positions[b].y, positions[b].z,
    );
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x3a4759, transparent: true, opacity: 0.55 });
  group.add(new THREE.LineSegments(lineGeo, lineMat));
  geometries.push(lineGeo);
  materials.push(lineMat);

  const packetArr = new Float32Array(PACKET_COUNT * 3);
  const packets = Array.from({ length: PACKET_COUNT }, () => ({
    e: (Math.random() * EDGES.length) | 0,
    t: Math.random(),
    sp: 0.3 + Math.random() * 0.5,
  }));
  const packetGeo = new THREE.BufferGeometry();
  packetGeo.setAttribute('position', new THREE.BufferAttribute(packetArr, 3));
  const packetMat = new THREE.PointsMaterial({
    color: new THREE.Color(opts.accent), size: 0.15, transparent: true,
    opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  group.add(new THREE.Points(packetGeo, packetMat));
  geometries.push(packetGeo);
  materials.push(packetMat);

  let tx = 0;
  let ty = 0;
  let mx = 0;
  let my = 0;
  let dragging = false;

  const applyFromEvent = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    tx = ((e.clientX - b.left) / b.width - 0.5) * 0.6;
    ty = ((e.clientY - b.top) / b.height - 0.5) * 0.35;
  };
  // Mouse rotates the scene on hover. Touch/pen have no hover state, so they
  // only rotate it while actively dragging, and it springs back on release.
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && !dragging) return;
    applyFromEvent(e);
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
    applyFromEvent(e);
  };
  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    dragging = false;
    canvas.releasePointerCapture(e.pointerId);
    tx = 0;
    ty = 0;
  };
  const onPointerLeave = () => { if (!dragging) { tx = 0; ty = 0; } };
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  disposers.push(() => {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
  });

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.position.z = camera.aspect < 1 ? 8.4 / camera.aspect : 8.4;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const tmp = new THREE.Vector3();
  const clock = new THREE.Clock();
  let raf = 0;
  let alive = true;

  const loop = () => {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const flow = opts.flow ?? 1;

    for (let i = 0; i < PACKET_COUNT; i++) {
      const d = packets[i];
      d.t += d.sp * flow * dt;
      if (d.t >= 1) {
        d.t -= 1;
        d.e = (Math.random() * EDGES.length) | 0;
      }
      const [a, b] = EDGES[d.e];
      tmp.copy(positions[a]).lerp(positions[b], d.t);
      packetArr[i * 3] = tmp.x;
      packetArr[i * 3 + 1] = tmp.y;
      packetArr[i * 3 + 2] = tmp.z;
    }
    packetGeo.attributes.position.needsUpdate = true;

    if (!reducedMotion) {
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      group.rotation.y = Math.sin(t * 0.16) * 0.16 + mx;
      group.rotation.x = my * 0.7;
    }

    renderer.render(scene, camera);
  };
  loop();

  return {
    setAccent(accent: string) {
      packetMat.color.set(accent);
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      disposers.forEach((d) => d());
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      glowTex.dispose();
      renderer.dispose();
    },
  };
}
