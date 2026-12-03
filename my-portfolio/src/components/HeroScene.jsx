import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ---------- 燕のかたち（上から見たシルエットを平面で作る） ---------- */
function flat(shape) {
  const g = new THREE.ShapeGeometry(shape, 12);
  g.rotateX(-Math.PI / 2); // 平面を寝かせる：shapeの+y が 前方(-z) になる
  return g;
}

function useBirdGeometry() {
  return useMemo(() => {
    const body = new THREE.Shape();
    body.moveTo(0, 0.75);
    body.quadraticCurveTo(0.17, 0.5, 0.13, 0);
    body.lineTo(0.28, -1.0); // 燕尾の右先
    body.lineTo(0.06, -0.3);
    body.lineTo(0, -0.38);
    body.lineTo(-0.06, -0.3);
    body.lineTo(-0.28, -1.0); // 燕尾の左先
    body.lineTo(-0.13, 0);
    body.quadraticCurveTo(-0.17, 0.5, 0, 0.75);

    const wing = new THREE.Shape();
    wing.moveTo(0, 0.28);
    wing.quadraticCurveTo(0.75, 0.5, 1.6, -0.2); // 後ろに流れる鎌形の翼
    wing.quadraticCurveTo(0.85, 0.05, 0.04, -0.14);
    wing.lineTo(0, 0.28);

    const face = new THREE.Shape();
    face.moveTo(-0.08, 0.52);
    face.quadraticCurveTo(0, 0.82, 0.08, 0.52);
    face.quadraticCurveTo(0, 0.6, -0.08, 0.52);

    const faceGeo = flat(face);
    faceGeo.translate(0, 0.004, 0);
    return { body: flat(body), wing: flat(wing), face: faceGeo };
  }, []);
}

const inkMat = new THREE.MeshBasicMaterial({ color: '#14213d', side: THREE.DoubleSide });
const wingMat = new THREE.MeshBasicMaterial({ color: '#1f3a66', side: THREE.DoubleSide });
const redMat = new THREE.MeshBasicMaterial({ color: '#e4502f', side: THREE.DoubleSide });

function Bird({ cfg, geo }) {
  const g = useRef();
  const wr = useRef();
  const wl = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const { ph, f } = cfg;
    // 羽ばたき → 滑空 を繰り返す燕らしい飛び方
    const burst = 0.25 + 0.75 * Math.max(0, Math.sin(t * 0.7 + ph));
    const flap = Math.sin(t * f + ph) * 0.65 * burst;
    wr.current.rotation.z = flap;
    wl.current.rotation.z = flap;
    const px = state.pointer.x, py = state.pointer.y;
    g.current.position.set(
      cfg.x + Math.sin(t * 0.5 + ph) * 1.6 + px * 1.4,
      cfg.y + Math.sin(t * 0.8 + ph * 1.3) * 0.5 + py * 0.7,
      cfg.z + Math.sin(t * 0.35 + ph) * 1.2
    );
    g.current.rotation.z = -Math.cos(t * 0.5 + ph) * 0.55 - px * 0.3; // 旋回で傾く
    g.current.rotation.x = Math.cos(t * 0.8 + ph) * 0.12;
  });
  return (
    <group ref={g} scale={cfg.s}>
      <mesh geometry={geo.body} material={inkMat} />
      <mesh geometry={geo.face} material={redMat} />
      <mesh ref={wr} geometry={geo.wing} material={wingMat} position={[0.1, 0, 0]} />
      <group scale={[-1, 1, 1]}>
        <mesh ref={wl} geometry={geo.wing} material={wingMat} position={[0.1, 0, 0]} />
      </group>
    </group>
  );
}

/* ---------- 風の線（カメラへ向かって流れ、疾走感をつくる） ---------- */
const STREAKS = 320;
function Streaks({ speed }) {
  const ref = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const data = useMemo(
    () =>
      Array.from({ length: STREAKS }, () => {
        let x, y;
        do {
          x = (Math.random() - 0.5) * 34;
          y = (Math.random() - 0.5) * 18;
        } while (Math.abs(x) < 1.5 && Math.abs(y) < 1);
        return { x, y, z: -Math.random() * 70, len: 1 + Math.random() * 5, red: Math.random() < 0.04 };
      }),
    []
  );
  const colors = useMemo(() => {
    const c = new Float32Array(STREAKS * 3);
    const ink = new THREE.Color('#14213d'), red = new THREE.Color('#e4502f');
    data.forEach((d, i) => (d.red ? red : ink).toArray(c, i * 3));
    return c;
  }, [data]);

  useFrame((_, dt) => {
    const s = speed.current;
    data.forEach((d, i) => {
      d.z += Math.min(dt, 0.05) * s * (0.7 + d.len * 0.12);
      if (d.z > 10) d.z -= 80;
      dummy.position.set(d.x, d.y, d.z);
      dummy.scale.set(1, 1, d.len * (0.7 + s / 22));
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[null, null, STREAKS]}>
      <boxGeometry args={[0.02, 0.02, 1]}>
        <instancedBufferAttribute attach="attributes-color" args={[colors, 3]} />
      </boxGeometry>
      <meshBasicMaterial vertexColors transparent opacity={0.32} />
    </instancedMesh>
  );
}

const FLOCK = [
  { x: 0.6, y: 0.2, z: -4, s: 1.15, ph: 0, f: 13 },
  { x: -2.4, y: 0.9, z: -6.5, s: 1, ph: 1.7, f: 12 },
  { x: 2.9, y: -0.4, z: -7.5, s: 0.95, ph: 3.1, f: 14 },
  { x: -0.8, y: -1.1, z: -9, s: 0.9, ph: 4.4, f: 12.5 },
  { x: 4.6, y: 1.4, z: -11, s: 0.85, ph: 2.3, f: 13.5 },
  { x: -4.4, y: -0.2, z: -12, s: 0.85, ph: 5.6, f: 12 },
  { x: 1.6, y: 1.8, z: -14, s: 0.8, ph: 0.9, f: 14 },
  { x: -2.2, y: 2.4, z: -17, s: 0.8, ph: 3.8, f: 13 },
  { x: 5.5, y: -1.4, z: -18, s: 0.75, ph: 6.1, f: 12.5 },
];

function Scene({ reduce }) {
  const geo = useBirdGeometry();
  const speed = useRef(reduce ? 0 : 16);
  useFrame((state, dt) => {
    if (reduce) return;
    // スクロールするほど加速する
    const target = 16 + Math.min(window.scrollY, 900) * 0.045;
    speed.current += (target - speed.current) * Math.min(1, dt * 3);
    state.camera.position.x += (state.pointer.x * 0.6 - state.camera.position.x) * 0.04;
    state.camera.lookAt(0, 0, -6);
  });
  return (
    <group rotation={[0.1, 0.5, 0]}>
      <Streaks speed={speed} />
      {FLOCK.map((cfg, i) => (
        <Bird key={i} cfg={cfg} geo={geo} />
      ))}
    </group>
  );
}

export default function HeroScene({ reduce = false, active = true }) {
  return (
    <Canvas
      className="hero-canvas"
      camera={{ position: [0, 2.2, 7], fov: 55 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      frameloop={reduce ? 'demand' : active ? 'always' : 'never'}
      aria-hidden="true"
    >
      <Scene reduce={reduce} />
    </Canvas>
  );
}
