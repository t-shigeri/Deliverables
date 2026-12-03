import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// トップの3Dの空に、季節のものを降らせる（春＝桜、秋＝紅葉、冬＝雪）
// 夏はカモメが群れに混ざるので、ここでは何も降らせない。

const AREA = { x: 9, top: 7, bottom: -4.5, near: 4, far: -13 };
const rand = (a, b) => a + Math.random() * (b - a);

function petalGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(0.45, -0.25, 0.42, 0.35, 0.13, 0.5);
  s.lineTo(0, 0.36); // 花びらの先の切れ込み
  s.lineTo(-0.13, 0.5);
  s.bezierCurveTo(-0.42, 0.35, -0.45, -0.25, 0, -0.5);
  return new THREE.ShapeGeometry(s, 8);
}

function mapleGeometry() {
  // 5つに裂けたもみじ。先端と谷を交互にたどる
  const s = new THREE.Shape();
  const lobes = 5;
  for (let i = 0; i < lobes * 2; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / lobes;
    const tip = i % 2 === 0;
    const r = tip ? (i === 0 ? 0.55 : 0.48) : 0.17;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const g = new THREE.ShapeGeometry(s);
  const stem = new THREE.PlaneGeometry(0.035, 0.32);
  stem.translate(0, -0.3, 0);
  const merged = mergeTwo(g, stem);
  return merged;
}

// ShapeGeometry と軸を1つのジオメトリにまとめる（追加の依存なしで）
function mergeTwo(a, b) {
  const pa = a.toNonIndexed().attributes.position.array;
  const pb = b.toNonIndexed().attributes.position.array;
  const pos = new Float32Array(pa.length + pb.length);
  pos.set(pa, 0);
  pos.set(pb, pa.length);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return g;
}

const LEAF = {
  spring: { count: 70, size: [0.13, 0.22], fall: [0.35, 0.6], sway: 0.7, spin: 2.2, colors: ['#f29ab4', '#ec7fa0', '#f6b6c9', '#e9759a'] },
  autumn: { count: 46, size: [0.2, 0.32], fall: [0.5, 0.85], sway: 0.5, spin: 1.6, colors: ['#d8352a', '#e8662b', '#eaa12c', '#b8282a'] },
};

function Leaves({ season, speed }) {
  const cfg = LEAF[season];
  const ref = useRef();
  const geo = useMemo(() => (season === 'spring' ? petalGeometry() : mapleGeometry()), [season]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const items = useMemo(
    () =>
      Array.from({ length: cfg.count }, () => ({
        x: rand(-AREA.x, AREA.x),
        y: rand(AREA.bottom, AREA.top),
        z: rand(AREA.far, AREA.near),
        s: rand(...cfg.size),
        v: rand(...cfg.fall),
        ph: rand(0, Math.PI * 2),
        rx: rand(0, 6), ry: rand(0, 6), rz: rand(0, 6),
        sx: rand(0.5, 1.2), sy: rand(0.4, 1.1),
      })),
    [cfg]
  );

  useEffect(() => {
    const c = new THREE.Color();
    items.forEach((_, i) => ref.current.setColorAt(i, c.set(cfg.colors[i % cfg.colors.length])));
    ref.current.instanceColor.needsUpdate = true;
    ref.current.material.needsUpdate = true; // 色つきで描き直す
  }, [items, cfg]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const wind = speed.current * 0.06;
    items.forEach((d, i) => {
      d.y -= d.v * dt;
      d.z += wind * dt;
      d.rx += cfg.spin * d.sx * dt;
      d.ry += cfg.spin * d.sy * dt;
      if (d.y < AREA.bottom) { d.y = AREA.top; d.x = rand(-AREA.x, AREA.x); }
      if (d.z > AREA.near) d.z = AREA.far;
      dummy.position.set(d.x + Math.sin(t * 0.9 + d.ph) * cfg.sway, d.y, d.z);
      dummy.rotation.set(d.rx, d.ry, d.rz);
      dummy.scale.setScalar(d.s);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[geo, null, cfg.count]}>
      <meshBasicMaterial side={THREE.DoubleSide} transparent opacity={0.95} />
    </instancedMesh>
  );
}

// 雪の粒：白い丸に、淡い空の上でも見えるよう薄いふちを付ける
function snowTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.55, 'rgba(255,255,255,1)');
  grd.addColorStop(0.72, 'rgba(120,140,170,0.55)');
  grd.addColorStop(1, 'rgba(120,140,170,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
}

const SNOW = 320;
function Snow({ speed }) {
  const ref = useRef();
  const map = useMemo(() => snowTexture(), []);
  const items = useMemo(
    () =>
      Array.from({ length: SNOW }, () => ({
        x: rand(-AREA.x, AREA.x), y: rand(AREA.bottom, AREA.top), z: rand(AREA.far, AREA.near),
        v: rand(0.35, 0.9), ph: rand(0, Math.PI * 2),
      })),
    []
  );
  const positions = useMemo(() => new Float32Array(SNOW * 3), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const wind = speed.current * 0.05;
    items.forEach((d, i) => {
      d.y -= d.v * dt;
      d.z += wind * dt;
      if (d.y < AREA.bottom) { d.y = AREA.top; d.x = rand(-AREA.x, AREA.x); }
      if (d.z > AREA.near) d.z = AREA.far;
      positions[i * 3] = d.x + Math.sin(t * 0.6 + d.ph) * 0.3;
      positions[i * 3 + 1] = d.y;
      positions[i * 3 + 2] = d.z;
    });
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  useEffect(() => () => map.dispose(), [map]);

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={map} size={0.16} sizeAttenuation transparent depthWrite={false} />
    </points>
  );
}

export default function SeasonFall({ season, speed }) {
  if (season === 'winter') return <Snow speed={speed} />;
  if (LEAF[season]) return <Leaves key={season} season={season} speed={speed} />;
  return null;
}
