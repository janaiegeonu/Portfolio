import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type BotMode = 'hero' | 'run' | 'code' | 'thanks' | 'hidden';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');

function roundedBox(
  width: number,
  height: number,
  depth: number,
  radius: number,
  material: THREE.Material,
): THREE.Mesh<RoundedBoxGeometry, THREE.Material> {
  return new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 4, radius), material);
}

function sphere(radius: number, material: THREE.Material, widthSegments = 20, heightSegments = 14): THREE.Mesh {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, widthSegments, heightSegments), material);
}

function createCanvasTexture(draw: (context: CanvasRenderingContext2D, width: number, height: number) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable.');
  draw(context, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

function makeJanaiBot(): {
  root: THREE.Group;
  head: THREE.Group;
  body: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  eyePupils: THREE.Group[];
  codeDesk: THREE.Group;
  thanksSign: THREE.Group;
} {
  const root = new THREE.Group();
  root.name = 'Janai AI Bot';

  const shell = new THREE.MeshPhysicalMaterial({
    color: 0xe8e8da,
    metalness: 0.24,
    roughness: 0.27,
    clearcoat: 0.9,
    clearcoatRoughness: 0.16,
  });
  const porcelain = new THREE.MeshPhysicalMaterial({
    color: 0xf7f4e9,
    metalness: 0.12,
    roughness: 0.23,
    clearcoat: 1,
  });
  const dark = new THREE.MeshPhysicalMaterial({
    color: 0x15282a,
    metalness: 0.62,
    roughness: 0.2,
    clearcoat: 1,
    emissive: 0x062729,
    emissiveIntensity: 0.55,
  });
  const teal = new THREE.MeshStandardMaterial({ color: 0x65d8c1, metalness: 0.35, roughness: 0.24, emissive: 0x164d49, emissiveIntensity: 0.4 });
  const coral = new THREE.MeshStandardMaterial({ color: 0xf08e72, metalness: 0.28, roughness: 0.32, emissive: 0x622819, emissiveIntensity: 0.22 });
  const amber = new THREE.MeshStandardMaterial({ color: 0xf1bd77, metalness: 0.65, roughness: 0.23 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x263432, metalness: 0.55, roughness: 0.36 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xd9fff4, emissive: 0x3f9b89, emissiveIntensity: 0.35, roughness: 0.2 });
  const pupilMaterial = new THREE.MeshStandardMaterial({ color: 0x092326, metalness: 0.25, roughness: 0.16 });

  // Head: a soft porcelain shell, smoked-glass face panel and expressive tracking eyes.
  const head = new THREE.Group();
  head.position.set(0, 1.7, 0);
  root.add(head);
  const headShell = roundedBox(1.28, 1.02, 0.84, 0.24, shell);
  headShell.castShadow = true;
  head.add(headShell);

  const facePlate = roundedBox(1.08, 0.62, 0.075, 0.14, dark);
  facePlate.position.set(0, -0.045, 0.427);
  head.add(facePlate);

  // Small lower face speaker and cheek accents.
  const mouth = roundedBox(0.22, 0.035, 0.025, 0.015, teal);
  mouth.position.set(0, -0.31, 0.474);
  head.add(mouth);

  const eyePupils: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.255, 0.055, 0.48);
    const eye = sphere(0.135, eyeWhite, 22, 16);
    eye.scale.set(1.05, 1.2, 0.45);
    eyeGroup.add(eye);

    // Keep the white of the eye stationary; only the pupil/glint group tracks the pointer.
    const pupilGroup = new THREE.Group();
    pupilGroup.position.set(0, 0, 0.093);
    const pupil = sphere(0.074, pupilMaterial, 18, 12);
    pupil.scale.set(0.92, 1.05, 0.54);
    pupilGroup.add(pupil);
    const glint = sphere(0.024, porcelain, 12, 8);
    glint.position.set(-0.025, 0.035, 0.045);
    pupilGroup.add(glint);
    eyeGroup.add(pupilGroup);
    head.add(eyeGroup);
    eyePupils.push(pupilGroup);
  });

  // Ear modules, antenna and small warm-metal details.
  [-1, 1].forEach((side) => {
    const ear = roundedBox(0.16, 0.42, 0.32, 0.08, graphite);
    ear.position.set(side * 0.69, 0.02, -0.015);
    head.add(ear);
    const earLight = sphere(0.055, side < 0 ? teal : coral, 14, 10);
    earLight.position.set(side * 0.77, 0.02, 0.13);
    head.add(earLight);
  });

  const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.25, 12), amber);
  antennaStem.position.set(0.2, 0.61, 0);
  head.add(antennaStem);
  const antennaOrb = sphere(0.09, coral, 18, 12);
  antennaOrb.position.set(0.2, 0.76, 0);
  head.add(antennaOrb);
  const antennaCore = sphere(0.035, porcelain, 12, 8);
  antennaCore.position.set(0.17, 0.79, 0.055);
  head.add(antennaCore);

  // Torso and chest plate.
  const body = new THREE.Group();
  body.position.y = 0.78;
  root.add(body);
  const torso = roundedBox(0.82, 0.79, 0.62, 0.18, porcelain);
  torso.castShadow = true;
  body.add(torso);
  const chestPlate = roundedBox(0.4, 0.26, 0.045, 0.075, graphite);
  chestPlate.position.set(0, 0.075, 0.331);
  body.add(chestPlate);
  const chestMark = roundedBox(0.17, 0.035, 0.018, 0.015, amber);
  chestMark.position.set(0, 0.075, 0.365);
  body.add(chestMark);
  const chestDot = sphere(0.045, teal, 14, 10);
  chestDot.position.set(0.125, -0.005, 0.365);
  body.add(chestDot);

  // Articulated arms. The pivots are animated for running, typing and waving.
  const makeArm = (side: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.55, 0.18, 0.02);
    body.add(arm);
    const shoulder = sphere(0.16, amber, 16, 12);
    shoulder.position.y = -0.04;
    arm.add(shoulder);
    const upper = roundedBox(0.22, 0.42, 0.23, 0.09, shell);
    upper.position.y = -0.29;
    arm.add(upper);
    const joint = sphere(0.105, graphite, 14, 10);
    joint.position.y = -0.53;
    arm.add(joint);
    const forearm = roundedBox(0.2, 0.37, 0.22, 0.08, porcelain);
    forearm.position.y = -0.72;
    arm.add(forearm);
    const hand = sphere(0.12, teal, 14, 10);
    hand.position.set(0, -0.94, 0.02);
    hand.scale.set(1, 0.82, 0.8);
    arm.add(hand);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Short, rounded legs and shoes.
  const makeLeg = (side: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.23, 0.43, 0);
    root.add(leg);
    const thigh = roundedBox(0.24, 0.4, 0.25, 0.09, shell);
    thigh.position.y = -0.17;
    leg.add(thigh);
    const knee = sphere(0.09, amber, 14, 10);
    knee.position.y = -0.38;
    leg.add(knee);
    const shoe = roundedBox(0.36, 0.17, 0.48, 0.075, graphite);
    shoe.position.set(0, -0.48, 0.095);
    leg.add(shoe);
    const sole = roundedBox(0.34, 0.035, 0.45, 0.015, teal);
    sole.position.set(0, -0.56, 0.1);
    leg.add(sole);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Mini desktop setup for the coding scene.
  const codeDesk = new THREE.Group();
  codeDesk.visible = false;
  root.add(codeDesk);
  const deskTop = roundedBox(2.55, 0.13, 1.05, 0.07, graphite);
  deskTop.position.set(0.75, 0.76, 0.05);
  codeDesk.add(deskTop);
  [-0.28, 1.78].forEach((x) => {
    const leg = roundedBox(0.11, 0.78, 0.12, 0.035, amber);
    leg.position.set(x, 0.36, 0.06);
    codeDesk.add(leg);
  });
  const laptopBase = roundedBox(1.08, 0.07, 0.72, 0.04, porcelain);
  laptopBase.position.set(0.82, 0.88, 0.08);
  laptopBase.rotation.x = -0.08;
  codeDesk.add(laptopBase);
  const laptopScreen = roundedBox(1.08, 0.75, 0.075, 0.045, graphite);
  laptopScreen.position.set(0.82, 1.28, -0.26);
  codeDesk.add(laptopScreen);
  const codeTexture = createCanvasTexture((context, width, height) => {
    context.fillStyle = '#102326';
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#6fd7bf';
    context.font = 'bold 42px monospace';
    context.fillText('JANAI / BUILD', 54, 86);
    const lines: [string, string, string][] = [
      ['const', '#e8bd79', ' system = create();'],
      ['function', '#71d5c4', ' solve(problem) {'],
      ['  return', '#f08e72', ' thoughtfulWork;'],
      ['}', '#e8bd79', ''],
      ['// ship with care', '#9caeaa', ''],
    ];
    context.font = '36px monospace';
    lines.forEach((line, index) => {
      const y = 165 + index * 64;
      context.fillStyle = line[1];
      context.fillText(line[0], 58, y);
      context.fillStyle = '#d9e8df';
      context.fillText(line[2], 240, y);
    });
  });
  const screenMaterial = new THREE.MeshBasicMaterial({ map: codeTexture, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.91, 0.62), screenMaterial);
  screen.position.set(0.82, 1.28, -0.214);
  codeDesk.add(screen);
  const keyboard = roundedBox(0.74, 0.018, 0.31, 0.025, dark);
  keyboard.position.set(0.82, 0.925, 0.35);
  codeDesk.add(keyboard);

  // A physical-looking thank-you placard for the final scene.
  const thanksSign = new THREE.Group();
  thanksSign.visible = false;
  root.add(thanksSign);
  const signPostLeft = roundedBox(0.055, 0.72, 0.06, 0.02, amber);
  signPostLeft.position.set(0.45, 2.04, -0.02);
  thanksSign.add(signPostLeft);
  const signPostRight = roundedBox(0.055, 0.72, 0.06, 0.02, amber);
  signPostRight.position.set(2.55, 2.04, -0.02);
  thanksSign.add(signPostRight);
  const signBoard = roundedBox(2.62, 0.98, 0.16, 0.1, shell);
  signBoard.position.set(1.5, 2.48, 0);
  thanksSign.add(signBoard);
  const signTexture = createCanvasTexture((context, width, height) => {
    context.fillStyle = '#0c2023';
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#76e2cb';
    context.fillRect(0, 0, 18, height);
    context.fillStyle = '#ffffff';
    context.textAlign = 'center';
    context.shadowColor = 'rgba(0,0,0,.45)';
    context.shadowBlur = 8;
    context.font = '900 66px Arial, sans-serif';
    context.fillText('THANKS FOR VIEWING', width / 2, 204);
    context.fillStyle = '#ffd49b';
    context.font = '900 76px Arial, sans-serif';
    context.fillText('MY PORTFOLIO', width / 2, 310);
  });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 0.84), new THREE.MeshBasicMaterial({ map: signTexture, toneMapped: false }));
  signFace.position.set(1.5, 2.48, 0.078);
  thanksSign.add(signFace);

  return { root, head, body, leftArm, rightArm, leftLeg, rightLeg, eyePupils, codeDesk, thanksSign };
}

export function initJanaiBot(): (sectionId: string) => void {
  const hosts = new Map<string, HTMLElement>();
  document.querySelectorAll<HTMLElement>('[data-robot-host]').forEach((host) => {
    const section = host.dataset.robotHost;
    if (section) hosts.set(section, host);
  });

  const initialHost = hosts.get('home');
  if (!initialHost || hosts.size === 0) return () => undefined;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
      premultipliedAlpha: true,
    });
  } catch {
    document.documentElement.classList.add('robot-webgl-unavailable');
    initialHost.classList.add('is-active-host');
    return (sectionId: string): void => {
      const nextHost = hosts.get(sectionId) ?? hosts.get('home');
      document.querySelectorAll('[data-robot-host]').forEach((host) => host.classList.remove('is-active-host'));
      nextHost?.classList.add('is-active-host');
    };
  }

  const pixelRatioLimit = window.innerWidth < 700 ? 1 : 1.25;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioLimit));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.className = 'janai-bot-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  initialHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xf1f7e9, 0x253231, 2.15));
  const keyLight = new THREE.DirectionalLight(0xffe3bc, 3.2);
  keyLight.position.set(-3.5, 5, 5);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x65d8c1, 28, 12, 2);
  fillLight.position.set(3.1, 2.2, 3.2);
  scene.add(fillLight);
  const warmLight = new THREE.PointLight(0xf08e72, 14, 10, 2);
  warmLight.position.set(-3, 1.5, -1.8);
  scene.add(warmLight);

  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 60);
  camera.position.set(0, 1.35, 5.1);
  camera.lookAt(0, 1.15, 0);

  const bot = makeJanaiBot();
  scene.add(bot.root);
  let elapsedSeconds = 0;
  let previousTimestamp = performance.now();
  let currentMode: BotMode = 'hero';
  let activeHost = initialHost;
  let frameId = 0;
  let isInViewport = true;
  let lastRenderTimestamp = 0;
  const renderInterval = window.innerWidth < 700 ? 1000 / 30 : 1000 / 45;
  const heroSection = document.getElementById('home');
  let pointerX = 0;
  let pointerY = 0;
  let eyeX = 0;
  let eyeY = 0;
  let viewportHalfWidth = 1.7;
  let resizeObserver: ResizeObserver | undefined;
  let visibilityObserver: IntersectionObserver | undefined;

  const setCameraForMode = (): void => {
    if (currentMode === 'hero') {
      camera.fov = 34;
      camera.position.set(0, 1.71, 3.05);
      camera.lookAt(0, 1.69, 0);
      bot.root.position.set(0, -0.02, 0);
      bot.root.scale.setScalar(1);
      bot.head.scale.setScalar(1.2);
      bot.body.visible = false;
      bot.leftArm.visible = false;
      bot.rightArm.visible = false;
      bot.leftLeg.visible = false;
      bot.rightLeg.visible = false;
      bot.codeDesk.visible = false;
      bot.thanksSign.visible = false;
    } else if (currentMode === 'code') {
      camera.fov = 34;
      camera.position.set(0.15, 1.65, 5.25);
      camera.lookAt(0.35, 1.2, 0);
      bot.root.position.set(-0.1, 0, 0);
      bot.root.scale.setScalar(0.92);
      bot.head.scale.setScalar(1);
      bot.body.visible = true;
      bot.leftArm.visible = true;
      bot.rightArm.visible = true;
      bot.leftLeg.visible = true;
      bot.rightLeg.visible = true;
      bot.codeDesk.visible = true;
      bot.thanksSign.visible = false;
    } else if (currentMode === 'thanks') {
      camera.fov = 31;
      camera.position.set(0.25, 1.72, 6.1);
      camera.lookAt(0.72, 1.45, 0);
      bot.root.position.set(-1.15, 0, 0);
      bot.root.scale.setScalar(0.92);
      bot.head.scale.setScalar(1);
      bot.body.visible = true;
      bot.leftArm.visible = true;
      bot.rightArm.visible = true;
      bot.leftLeg.visible = true;
      bot.rightLeg.visible = true;
      bot.codeDesk.visible = false;
      bot.thanksSign.visible = true;
    } else if (currentMode === 'run') {
      camera.fov = 27;
      camera.position.set(0, 1.26, 5.6);
      camera.lookAt(0, 1.17, 0);
      bot.root.position.set(0, 0, 0);
      bot.root.scale.setScalar(0.95);
      bot.head.scale.setScalar(1);
      bot.body.visible = true;
      bot.leftArm.visible = true;
      bot.rightArm.visible = true;
      bot.leftLeg.visible = true;
      bot.rightLeg.visible = true;
      bot.codeDesk.visible = false;
      bot.thanksSign.visible = false;
    }
    camera.updateProjectionMatrix();
  };

  const resize = (): void => {
    const width = Math.max(1, activeHost.clientWidth);
    const height = Math.max(1, activeHost.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const viewHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    viewportHalfWidth = (viewHeight * camera.aspect) / 2;
    // Paint immediately on resize/reparent so the canvas never appears as an empty box.
    if (!document.hidden && currentMode !== 'hidden') renderer.render(scene, camera);
  };

  const moveToHost = (sectionId: string): void => {
    const nextHost = hosts.get(sectionId);
    if (!nextHost) return;
    if (nextHost !== activeHost) {
      nextHost.appendChild(renderer.domElement);
      activeHost.classList.remove('is-rendered', 'is-active-host');
      activeHost = nextHost;
      resizeObserver?.disconnect();
      resizeObserver?.observe(activeHost);
      visibilityObserver?.disconnect();
      const bounds = activeHost.getBoundingClientRect();
      isInViewport = bounds.bottom > 0 && bounds.top < window.innerHeight;
      visibilityObserver?.observe(activeHost);
    }
    renderer.domElement.style.display = 'block';
    activeHost.classList.add('is-active-host');
  };

  const setMode = (sectionId: string): void => {
    const stageBySection: Record<string, { host: string; mode: BotMode }> = {
      home: { host: 'home', mode: 'hero' },
      about: { host: 'about', mode: 'run' },
      skills: { host: 'skills', mode: 'code' },
      contact: { host: 'contact', mode: 'thanks' },
    };
    const stage = stageBySection[sectionId];
    if (!stage || !hosts.has(stage.host)) {
      currentMode = 'hidden';
      renderer.domElement.style.display = 'none';
      activeHost.classList.remove('is-active-host');
      stopLoop();
      return;
    }

    moveToHost(stage.host);
    const modeChanged = stage.mode !== currentMode;
    currentMode = stage.mode;
    if (modeChanged) {
      pointerX = 0;
      pointerY = 0;
      eyeX = 0;
      eyeY = 0;
      setCameraForMode();
    }
    resize();
    // Do a synchronous first frame; the animation loop is only for continued motion.
    renderer.render(scene, camera);
    activeHost.classList.add('is-rendered', 'is-active-host');
    if (isInViewport && !document.hidden) startLoop();
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (currentMode !== 'hero' || !finePointer.matches || reducedMotion.matches || event.pointerType === 'touch' || !heroSection) return;
    const bounds = heroSection.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    // Map the entire hero region to a small, bounded pupil movement range.
    pointerX = THREE.MathUtils.clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * 2, -1, 1);
    pointerY = THREE.MathUtils.clamp(((event.clientY - bounds.top) / bounds.height - 0.5) * 2, -1, 1);
  };
  const onPointerLeave = (): void => { pointerX = 0; pointerY = 0; };
  heroSection?.addEventListener('pointermove', onPointerMove, { passive: true });
  heroSection?.addEventListener('pointerleave', onPointerLeave, { passive: true });

  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(activeHost);
  setCameraForMode();
  resize();
  // Render the hero bot before hiding its HTML fallback; no navigation click is required.
  renderer.render(scene, camera);
  initialHost.classList.add('is-rendered', 'is-active-host');

  // Pause rendering when the active stage is off screen or the browser tab is hidden.
  visibilityObserver = new IntersectionObserver((entries) => {
    isInViewport = entries.some((entry) => entry.isIntersecting);
    if (isInViewport && !document.hidden && !reducedMotion.matches && currentMode !== 'hidden') startLoop();
    else stopLoop();
  }, { threshold: 0.01 });
  const initialBounds = initialHost.getBoundingClientRect();
  isInViewport = initialBounds.bottom > 0 && initialBounds.top < window.innerHeight;
  visibilityObserver.observe(initialHost);

  function draw(timestamp: number): void {
    frameId = 0;
    if (!isInViewport || document.hidden || currentMode === 'hidden') return;
    if (timestamp - lastRenderTimestamp < renderInterval) {
      frameId = window.requestAnimationFrame(draw);
      return;
    }
    const delta = Math.min(Math.max((timestamp - previousTimestamp) / 1000, 0), 0.05);
    previousTimestamp = timestamp;
    lastRenderTimestamp = timestamp;
    elapsedSeconds += delta;
    const elapsed = elapsedSeconds;
    const motion = reducedMotion.matches ? 0 : 1;
    // Faster damping gives the pupils a responsive, cursor-following feel without jitter.
    eyeX = THREE.MathUtils.damp(eyeX, pointerX * 0.062, 22, delta);
    eyeY = THREE.MathUtils.damp(eyeY, -pointerY * 0.046, 22, delta);
    bot.eyePupils.forEach((pupilGroup) => {
      pupilGroup.position.x = eyeX;
      pupilGroup.position.y = eyeY;
    });

    if (currentMode === 'hero') {
      bot.head.rotation.y = THREE.MathUtils.damp(bot.head.rotation.y, pointerX * 0.18, 5, delta);
      bot.head.rotation.x = THREE.MathUtils.damp(bot.head.rotation.x, -pointerY * 0.1 + Math.sin(elapsed * 1.25) * 0.025 * motion, 5, delta);
      bot.head.position.y = 1.7 + Math.sin(elapsed * 1.7) * 0.035 * motion;
      bot.head.rotation.z = Math.sin(elapsed * 0.8) * 0.025 * motion;
    } else if (currentMode === 'run') {
      const range = Math.max(1.4, viewportHalfWidth - 0.9);
      // A slow sinusoidal turnaround avoids the sharp direction changes of a triangle wave.
      const travelPhase = elapsed * 0.34;
      const progress = (Math.sin(travelPhase) + 1) * 0.5;
      bot.root.position.x = THREE.MathUtils.lerp(-range, range, progress);
      bot.root.scale.x = Math.cos(travelPhase) >= 0 ? 0.95 : -0.95;
      const stride = Math.sin(elapsed * 4.4) * motion;
      bot.root.position.y = Math.abs(Math.sin(elapsed * 4.4)) * 0.038 * motion;
      bot.leftLeg.rotation.x = stride * 0.43;
      bot.rightLeg.rotation.x = -stride * 0.43;
      bot.leftArm.rotation.x = -stride * 0.38;
      bot.rightArm.rotation.x = stride * 0.38;
      bot.leftArm.rotation.z = -0.12 + stride * 0.23;
      bot.rightArm.rotation.z = 0.12 - stride * 0.23;
      bot.head.rotation.z = Math.sin(elapsed * 4.4) * 0.022 * motion;
    } else if (currentMode === 'code') {
      bot.root.position.y = Math.sin(elapsed * 1.7) * 0.018 * motion;
      bot.head.rotation.x = 0.12 + Math.sin(elapsed * 2.2) * 0.025 * motion;
      bot.head.rotation.y = Math.sin(elapsed * 0.7) * 0.045 * motion;
      bot.leftArm.rotation.x = -1.02 + Math.sin(elapsed * 7.5) * 0.06 * motion;
      bot.rightArm.rotation.x = -1.02 + Math.sin(elapsed * 7.5 + 1.3) * 0.06 * motion;
      bot.leftArm.rotation.z = 0.2;
      bot.rightArm.rotation.z = -0.2;
    } else if (currentMode === 'thanks') {
      bot.root.position.y = Math.sin(elapsed * 1.55) * 0.035 * motion;
      bot.head.rotation.z = Math.sin(elapsed * 1.2) * 0.04 * motion;
      bot.leftArm.rotation.z = -2.05 + Math.sin(elapsed * 1.5) * 0.08 * motion;
      bot.rightArm.rotation.z = 2.05 - Math.sin(elapsed * 1.5) * 0.08 * motion;
      bot.leftArm.rotation.x = -0.12;
      bot.rightArm.rotation.x = -0.12;
    }

    // Keep animation gentle and skip unnecessary frames for reduced-motion visitors.
    renderer.render(scene, camera);
    if (!reducedMotion.matches) frameId = window.requestAnimationFrame(draw);
    else frameId = 0;
  }

  function startLoop(): void {
    if (frameId || reducedMotion.matches || document.hidden || !isInViewport) {
      if (reducedMotion.matches && !document.hidden) renderer.render(scene, camera);
      return;
    }
    previousTimestamp = performance.now();
    lastRenderTimestamp = 0;
    frameId = window.requestAnimationFrame(draw);
  }

  function stopLoop(): void {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      stopLoop();
      if (currentMode !== 'hidden' && !document.hidden) renderer.render(scene, camera);
    } else startLoop();
  });
  startLoop();

  return setMode;
}
