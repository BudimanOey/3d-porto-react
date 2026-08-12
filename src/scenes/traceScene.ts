import * as THREE from 'three';
import type { Edge, NodeShape } from '../content/types';

export interface TraceSceneNode {
  id: string;
  label: string;
  tech: string;
  pos: [number, number, number];
  color: string;
  stage: number;
  shape: NodeShape;
}

export interface Label {
  id: number;
  label: string;
  tech: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
}

export interface TraceSceneOptions {
  accent: string;
  flow: number;
  density: number;
  platformColor: string;
  nodes: TraceSceneNode[];
  requestEdges: Edge[];
  platformEdges: Edge[];
  cameraKeyframes: [number, number, number, number, number, number][];
}

export interface TraceHandle {
  setProgress(p: number): void;
  setAccent(accent: string): void;
  onLabels(cb: (labels: Label[]) => void): void;
  dispose(): void;
}

const LABEL_DY: Record<NodeShape, number> = {
  client: 0.72, cdn: 0.84, lb: 0.52, gate: 0.8, stack: 0.62, drum: 0.56,
};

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

function makeRadialTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function mountTrace(canvas: HTMLCanvasElement, opts: TraceSceneOptions): TraceHandle {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return { setProgress() {}, setAccent() {}, onLabels() {}, dispose() {} };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x121722, 0.028);
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x11141c, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 0.95);
  key.position.set(5, 6, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x88aacc, 0.6);
  rim.position.set(-6, 2, -4);
  scene.add(rim);

  const accent = new THREE.Color(opts.accent);
  const group = new THREE.Group();
  scene.add(group);

  const gridGeo = new THREE.GridHelper(46, 46, 0x2f3a49, 0x212a36);
  gridGeo.position.y = -4.4;
  (gridGeo.material as THREE.Material).transparent = true;
  (gridGeo.material as THREE.Material).opacity = 0.5;
  scene.add(gridGeo);
  materials.push(gridGeo.material as THREE.Material);
  geometries.push(gridGeo.geometry);

  const makeStars = (count: number, spread: number, depth: number, size: number, col: number, op: number) => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * spread;
      arr[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.62;
      arr[i * 3 + 2] = -6 - Math.random() * depth;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const m = new THREE.PointsMaterial({
      color: col, size, transparent: true, opacity: op, depthWrite: false, fog: false,
    });
    const p = new THREE.Points(g, m);
    scene.add(p);
    geometries.push(g);
    materials.push(m);
    return p;
  };
  const starsFar = makeStars(650, 80, 40, 0.13, 0x8ea6bd, 0.5);
  const starsNear = makeStars(140, 60, 18, 0.22, 0x5fd0e6, 0.5);

  const nebTex = makeRadialTexture();
  textures.push(nebTex);
  const nebula = (color: THREE.ColorRepresentation, x: number, y: number, s: number, op: number) => {
    const m = new THREE.SpriteMaterial({
      map: nebTex, color, transparent: true, opacity: op,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    });
    materials.push(m);
    const sp = new THREE.Sprite(m);
    sp.position.set(x, y, -14);
    sp.scale.set(s, s * 0.7, 1);
    scene.add(sp);
  };
  nebula(new THREE.Color('#3a6ea5'), 8, 4, 26, 0.12);
  nebula(new THREE.Color('#f08a4b'), -9, -3, 22, 0.07);

  const panelGeo = new THREE.ExtrudeGeometry(roundedRect(1.2, 0.56, 0.13), {
    depth: 0.24, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3, curveSegments: 10,
  });
  panelGeo.center();
  const slabGeo = new THREE.ExtrudeGeometry(roundedRect(1.16, 0.18, 0.05), {
    depth: 0.5, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 8,
  });
  slabGeo.center();
  const drumGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.74, 44);
  const ringGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.055, 44);
  const grooveGeo = new THREE.TorusGeometry(0.465, 0.02, 8, 40);
  geometries.push(panelGeo, slabGeo, drumGeo, ringGeo, grooveGeo);

  const glowTex = makeRadialTexture();
  textures.push(glowTex);

  const bodyMat = (col: THREE.ColorRepresentation, e: number) => {
    const m = new THREE.MeshStandardMaterial({
      color: 0x202a37, roughness: 0.42, metalness: 0.35, emissive: col, emissiveIntensity: e,
    });
    materials.push(m);
    return m;
  };
  const accentMat = (col: THREE.ColorRepresentation, e: number) => {
    const m = new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: e, roughness: 0.35, metalness: 0.45, transparent: true, opacity: 0.92,
    });
    materials.push(m);
    return m;
  };

  interface NodeObj {
    group: THREE.Group;
    mats: THREE.MeshStandardMaterial[];
    sprite: THREE.Sprite;
    stage: number;
    baseY: number;
    phase: number;
  }

  const nodeObjs: NodeObj[] = opts.nodes.map((n) => {
    const col = new THREE.Color(n.color);
    const nodeGroup = new THREE.Group();
    nodeGroup.position.fromArray(n.pos);
    const mats: THREE.MeshStandardMaterial[] = [];

    if (n.shape === 'client') {
      const screen = new THREE.Mesh(panelGeo, bodyMat(col, 0.06));
      screen.scale.set(0.9, 0.86, 0.7);
      nodeGroup.add(screen); mats.push(screen.material as THREE.MeshStandardMaterial);
      const dispGeo = new THREE.BoxGeometry(0.9, 0.44, 0.05);
      geometries.push(dispGeo);
      const disp = new THREE.Mesh(dispGeo, accentMat(col, 0.5));
      disp.position.set(0, 0.04, 0.14);
      nodeGroup.add(disp); mats.push(disp.material as THREE.MeshStandardMaterial);
      const standGeo = new THREE.BoxGeometry(0.1, 0.22, 0.1);
      geometries.push(standGeo);
      const stand = new THREE.Mesh(standGeo, bodyMat(col, 0.05));
      stand.position.y = -0.42;
      nodeGroup.add(stand); mats.push(stand.material as THREE.MeshStandardMaterial);
      const baseGeo = new THREE.BoxGeometry(0.5, 0.05, 0.22);
      geometries.push(baseGeo);
      const base = new THREE.Mesh(baseGeo, bodyMat(col, 0.05));
      base.position.y = -0.53;
      nodeGroup.add(base);
    } else if (n.shape === 'cdn') {
      const globeGeo = new THREE.SphereGeometry(0.4, 26, 20);
      geometries.push(globeGeo);
      const globe = new THREE.Mesh(globeGeo, bodyMat(col, 0.1));
      nodeGroup.add(globe); mats.push(globe.material as THREE.MeshStandardMaterial);
      const wireGeo = new THREE.SphereGeometry(0.405, 16, 12);
      geometries.push(wireGeo);
      const wireMat = new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.25 });
      materials.push(wireMat);
      nodeGroup.add(new THREE.Mesh(wireGeo, wireMat));
      const orbitGeo = new THREE.TorusGeometry(0.62, 0.022, 8, 48);
      geometries.push(orbitGeo);
      const ringMesh = new THREE.Mesh(orbitGeo, accentMat(col, 0.5));
      ringMesh.rotation.x = Math.PI * 0.42;
      nodeGroup.add(ringMesh); mats.push(ringMesh.material as THREE.MeshStandardMaterial);
    } else if (n.shape === 'lb') {
      const hubGeo = new THREE.SphereGeometry(0.26, 22, 16);
      geometries.push(hubGeo);
      const hub = new THREE.Mesh(hubGeo, accentMat(col, 0.45));
      hub.position.x = -0.42;
      nodeGroup.add(hub); mats.push(hub.material as THREE.MeshStandardMaterial);
      [0.36, 0, -0.36].forEach((y) => {
        const dotGeo = new THREE.SphereGeometry(0.13, 16, 12);
        geometries.push(dotGeo);
        const dot = new THREE.Mesh(dotGeo, bodyMat(col, 0.12));
        dot.position.set(0.44, y, 0);
        nodeGroup.add(dot); mats.push(dot.material as THREE.MeshStandardMaterial);
        const a = new THREE.Vector3(-0.42, 0, 0);
        const b = new THREE.Vector3(0.44, y, 0);
        const barGeo = new THREE.CylinderGeometry(0.02, 0.02, a.distanceTo(b), 8);
        geometries.push(barGeo);
        const bar = new THREE.Mesh(barGeo, accentMat(col, 0.3));
        bar.position.copy(a).lerp(b, 0.5);
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        nodeGroup.add(bar); mats.push(bar.material as THREE.MeshStandardMaterial);
      });
    } else if (n.shape === 'gate') {
      [-0.42, 0.42].forEach((x) => {
        const pillarGeo = new THREE.BoxGeometry(0.16, 0.92, 0.3);
        geometries.push(pillarGeo);
        const p = new THREE.Mesh(pillarGeo, bodyMat(col, 0.07));
        p.position.set(x, 0, 0);
        nodeGroup.add(p); mats.push(p.material as THREE.MeshStandardMaterial);
      });
      const lintelGeo = new THREE.BoxGeometry(1.16, 0.2, 0.36);
      geometries.push(lintelGeo);
      const lintel = new THREE.Mesh(lintelGeo, accentMat(col, 0.55));
      lintel.position.y = 0.5;
      nodeGroup.add(lintel); mats.push(lintel.material as THREE.MeshStandardMaterial);
      const fieldGeo = new THREE.BoxGeometry(0.62, 0.74, 0.05);
      geometries.push(fieldGeo);
      const fieldMat = new THREE.MeshStandardMaterial({
        color: col, emissive: col, emissiveIntensity: 0.25, transparent: true, opacity: 0.32, roughness: 0.5,
      });
      materials.push(fieldMat);
      nodeGroup.add(new THREE.Mesh(fieldGeo, fieldMat));
    } else if (n.shape === 'stack') {
      const N = 3;
      for (let i = 0; i < N; i++) {
        const top = i === N - 1;
        const slab = new THREE.Mesh(slabGeo, top ? accentMat(col, 0.55) : bodyMat(col, 0.08));
        slab.position.y = (i - (N - 1) / 2) * 0.26;
        nodeGroup.add(slab); mats.push(slab.material as THREE.MeshStandardMaterial);
      }
    } else {
      const body = new THREE.Mesh(drumGeo, bodyMat(col, 0.08));
      nodeGroup.add(body); mats.push(body.material as THREE.MeshStandardMaterial);
      const top = new THREE.Mesh(ringGeo, accentMat(col, 0.55));
      top.position.y = 0.4;
      nodeGroup.add(top); mats.push(top.material as THREE.MeshStandardMaterial);
      [0.2, 0, -0.2].forEach((y) => {
        const gr = new THREE.Mesh(grooveGeo, accentMat(col, 0.2));
        gr.rotation.x = Math.PI / 2;
        gr.position.y = y;
        nodeGroup.add(gr); mats.push(gr.material as THREE.MeshStandardMaterial);
      });
    }

    group.add(nodeGroup);

    const spriteMat = new THREE.SpriteMaterial({
      map: glowTex, color: col, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    materials.push(spriteMat);
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(2.8, 2.2, 1);
    sprite.position.copy(nodeGroup.position);
    sprite.position.z -= 0.3;
    group.add(sprite);

    return { group: nodeGroup, mats, sprite, stage: n.stage, baseY: n.pos[1], phase: Math.random() * 6.28 };
  });

  const posOf = (id: string) => new THREE.Vector3().fromArray(
    opts.nodes.find((n) => n.id === id)!.pos,
  );

  const linePos: number[] = [];
  const edgeEnds: [THREE.Vector3, THREE.Vector3][] = [];
  opts.requestEdges.forEach(([a, b]) => {
    const pa = posOf(a);
    const pb = posOf(b);
    linePos.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
    edgeEnds.push([pa, pb]);
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x3a4759, transparent: true, opacity: 0.55 });
  group.add(new THREE.LineSegments(lineGeo, lineMat));
  geometries.push(lineGeo); materials.push(lineMat);

  const platPos: number[] = [];
  opts.platformEdges.forEach(([a, b]) => {
    const pa = posOf(a);
    const pb = posOf(b);
    platPos.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
  });
  const platGeo = new THREE.BufferGeometry();
  platGeo.setAttribute('position', new THREE.Float32BufferAttribute(platPos, 3));
  const platMat = new THREE.LineDashedMaterial({
    color: opts.platformColor, dashSize: 0.16, gapSize: 0.12, transparent: true, opacity: 0.45,
  });
  const platLines = new THREE.LineSegments(platGeo, platMat);
  platLines.computeLineDistances();
  group.add(platLines);
  geometries.push(platGeo); materials.push(platMat);

  const M = opts.density || 150;
  const pkPos = new Float32Array(M * 3);
  const pk = Array.from({ length: M }, () => ({
    e: (Math.random() * opts.requestEdges.length) | 0,
    t: Math.random(),
    sp: 0.25 + Math.random() * 0.5,
  }));
  const pkGeo = new THREE.BufferGeometry();
  pkGeo.setAttribute('position', new THREE.BufferAttribute(pkPos, 3));
  const pkMat = new THREE.PointsMaterial({
    color: accent, size: 0.16, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  group.add(new THREE.Points(pkGeo, pkMat));
  geometries.push(pkGeo); materials.push(pkMat);

  const labelDefs = opts.nodes.map((n) => ({
    ...n,
    v: new THREE.Vector3(n.pos[0], n.pos[1] + (LABEL_DY[n.shape] ?? 0.46), n.pos[2]),
  }));

  const KF = opts.cameraKeyframes;
  const _p = new THREE.Vector3();
  const _t = new THREE.Vector3();
  const _pb = new THREE.Vector3();
  const _tb = new THREE.Vector3();
  const lerpKF = (f: number) => {
    const i = Math.min(KF.length - 2, Math.floor(f));
    let k = f - i;
    k = k * k * (3 - 2 * k);
    const a = KF[i];
    const b = KF[i + 1];
    _p.set(a[0], a[1], a[2]); _pb.set(b[0], b[1], b[2]);
    _t.set(a[3], a[4], a[5]); _tb.set(b[3], b[4], b[5]);
    _p.lerp(_pb, k); _t.lerp(_tb, k);
  };

  let narrow = 1;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    narrow = camera.aspect < 1.2 ? 1.2 / camera.aspect : 1;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let progress = 0;
  let labelsCb: ((labels: Label[]) => void) | null = null;
  let prevLabels: Label[] = [];

  const _v = new THREE.Vector3();
  const clock = new THREE.Clock();
  let frame = 0;
  let raf = 0;
  let alive = true;

  const loop = () => {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const p = progress;
    const rawF = p * (KF.length - 1);
    const camF = reducedMotion ? Math.round(rawF) : rawF;
    const glowF = rawF;

    lerpKF(camF);
    camera.position.set(_p.x, _p.y, _p.z * narrow);
    camera.lookAt(_t);

    const flow = opts.flow ?? 1;
    for (let i = 0; i < M; i++) {
      const d = pk[i];
      d.t += d.sp * flow * dt;
      if (d.t >= 1) { d.t -= 1; d.e = (Math.random() * opts.requestEdges.length) | 0; }
      const [a, b] = edgeEnds[d.e];
      _v.copy(a).lerp(b, d.t);
      pkPos[i * 3] = _v.x; pkPos[i * 3 + 1] = _v.y; pkPos[i * 3 + 2] = _v.z;
    }
    pkGeo.attributes.position.needsUpdate = true;

    nodeObjs.forEach((o) => {
      const glow = Math.max(0, 1 - Math.abs(glowF - o.stage));
      o.mats.forEach((mt) => { mt.emissiveIntensity = 0.08 + glow * 0.9; });
      (o.sprite.material as THREE.SpriteMaterial).opacity = glow * 0.68;
      const sc = 2.5 + glow * 0.9;
      o.sprite.scale.set(sc * 1.35, sc, 1);
      o.group.position.y = reducedMotion ? o.baseY : o.baseY + Math.sin(t * 0.8 + o.phase) * 0.03;
    });

    group.rotation.y = (reducedMotion ? 0 : Math.sin(t * 0.12) * 0.05) + (p - 0.5) * 0.25;

    starsFar.rotation.y = reducedMotion ? 0 : t * 0.006;
    starsFar.position.x = (0.5 - p) * 5;
    starsNear.rotation.y = reducedMotion ? 0 : -t * 0.01;
    starsNear.position.x = (0.5 - p) * 9;

    renderer.render(scene, camera);

    frame += 1;
    if (labelsCb && frame % 3 === 0) {
      group.updateMatrixWorld();
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const out: Label[] = [];
      labelDefs.forEach((L, i) => {
        const glow = Math.max(0, 1 - Math.abs(glowF - L.stage));
        const op = 0.16 + glow * 0.84;
        _v.copy(L.v).applyMatrix4(group.matrixWorld).project(camera);
        if (_v.z > 1) return;
        out.push({
          id: i, label: L.label, tech: L.tech, color: L.color,
          x: (_v.x * 0.5 + 0.5) * w, y: (-_v.y * 0.5 + 0.5) * h, opacity: op,
        });
      });
      const changed = out.length !== prevLabels.length || out.some((o, k) => {
        const pv = prevLabels[k];
        return !pv || pv.id !== o.id || Math.abs(pv.x - o.x) > 1 || Math.abs(pv.y - o.y) > 1 || Math.abs(pv.opacity - o.opacity) > 0.03;
      });
      if (changed) {
        prevLabels = out;
        labelsCb(out);
      }
    }
  };
  loop();

  return {
    setProgress(p: number) { progress = p; },
    setAccent(hex: string) { pkMat.color.set(hex); },
    onLabels(cb) { labelsCb = cb; },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((tx) => tx.dispose());
      renderer.dispose();
    },
  };
}
