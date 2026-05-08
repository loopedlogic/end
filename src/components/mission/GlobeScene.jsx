import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const latLonToVector = (latitude, longitude, radius = 2.18) => {
  const phi = ((90 - latitude) * Math.PI) / 180;
  const theta = ((longitude + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
};

const makeEarthTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  const ocean = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  ocean.addColorStop(0, '#071a3f');
  ocean.addColorStop(0.5, '#0b3b68');
  ocean.addColorStop(1, '#08233f');
  context.fillStyle = ocean;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const land = [
    [170, 170, 120, 90],
    [285, 225, 90, 130],
    [500, 150, 150, 100],
    [610, 260, 130, 95],
    [770, 180, 180, 125],
    [840, 330, 95, 70],
  ];

  land.forEach(([x, y, w, h]) => {
    const gradient = context.createRadialGradient(x, y, 8, x, y, Math.max(w, h));
    gradient.addColorStop(0, 'rgba(42, 178, 139, 0.9)');
    gradient.addColorStop(1, 'rgba(24, 106, 91, 0.55)');
    context.fillStyle = gradient;
    context.beginPath();
    context.ellipse(x, y, w, h, -0.25, 0, Math.PI * 2);
    context.fill();
  });

  context.strokeStyle = 'rgba(125, 211, 252, 0.18)';
  context.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 64) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, canvas.height);
    context.stroke();
  }
  for (let y = 0; y < canvas.height; y += 64) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y);
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

export const GlobeScene = ({ positions }) => {
  const hostRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const markerRef = useRef(null);
  const markerGlowRef = useRef(null);
  const orbitRef = useRef(null);
  const targetRef = useRef(new THREE.Vector3());
  const frameRef = useRef(null);

  useEffect(() => {
    if (!hostRef.current) return undefined;

    const host = hostRef.current;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#060816', 0.035);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, host.clientWidth / host.clientHeight, 0.1, 100);
    camera.position.set(0, 0.4, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    rendererRef.current = renderer;
    host.appendChild(renderer.domElement);

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(2, 96, 96),
      new THREE.MeshPhongMaterial({
        map: makeEarthTexture(),
        emissive: '#061f3f',
        emissiveIntensity: 0.28,
        shininess: 18,
      }),
    );
    scene.add(earth);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.08, 96, 96),
      new THREE.MeshBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
      }),
    );
    scene.add(atmosphere);

    const starsGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(900 * 3);
    for (let index = 0; index < 900; index += 1) {
      const radius = 18 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[index * 3 + 1] = radius * Math.cos(phi);
      starPositions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starsGeometry,
      new THREE.PointsMaterial({ color: '#c4f1ff', size: 0.035, transparent: true, opacity: 0.7 }),
    );
    scene.add(stars);

    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 24, 24),
      new THREE.MeshBasicMaterial({ color: '#f8fafc' }),
    );
    markerRef.current = marker;
    scene.add(marker);

    const markerGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 24, 24),
      new THREE.MeshBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
      }),
    );
    markerGlowRef.current = markerGlow;
    scene.add(markerGlow);

    const light = new THREE.DirectionalLight('#dffbff', 2.4);
    light.position.set(4, 2, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight('#5875ff', 0.55));

    const resize = () => {
      if (!rendererRef.current) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(host.clientWidth, host.clientHeight);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const animate = () => {
      earth.rotation.y += 0.0018;
      atmosphere.rotation.y -= 0.001;
      stars.rotation.y += 0.00025;

      if (markerRef.current) {
        markerRef.current.position.lerp(targetRef.current, 0.075);
        markerGlowRef.current.position.copy(markerRef.current.position);
        const pulse = 1 + Math.sin(performance.now() * 0.006) * 0.22;
        markerGlowRef.current.scale.setScalar(pulse);
      }

      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(frameRef.current);
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const latest = positions.at(-1);
    if (!latest || !sceneRef.current) return;

    targetRef.current.copy(latLonToVector(latest.latitude, latest.longitude));

    if (positions.length > 1) {
      if (orbitRef.current) {
        sceneRef.current.remove(orbitRef.current);
        orbitRef.current.geometry.dispose();
        orbitRef.current.material.dispose();
      }

      const points = positions.map((position) => latLonToVector(position.latitude, position.longitude, 2.19));
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      });
      orbitRef.current = new THREE.Line(geometry, material);
      sceneRef.current.add(orbitRef.current);
    }
  }, [positions]);

  return <div ref={hostRef} className="h-full min-h-[360px] w-full" aria-hidden="true" />;
};
