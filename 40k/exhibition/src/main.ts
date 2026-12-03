import {
  ADDRESS_CLAMP_TO_EDGE, AmmoPhysicsWorld, Application, BoundingBox, CameraFrame, Color, Entity,
  createGraphicsDevice, DEVICETYPE_WEBGL2, DEVICETYPE_WEBGPU, FILLMODE_FILL_WINDOW,
  GamePads, Keyboard, Mouse, PIXELFORMAT_RGBA8, RESOLUTION_AUTO, SHADOW_PCF3_32F, SHADOW_PCF5_32F,
  SSAOTYPE_COMBINE, SSAOTYPE_NONE, Texture, TEXTUREPROJECTION_EQUIRECT, TEXTURETYPE_RGBP, TONEMAP_ACES2, TouchDevice, Vec3, WasmModule
} from 'playcanvas';
import type { AssetResource, AssetType } from 'playcanvas';
import { ThirdPersonController } from 'playcanvas/scripts/esm/third-person-controller.mjs';
import { addAvatar, loadMotion } from './avatars';
import type { Motion } from './avatars';
import { buildWorld, currentZone, landmarks } from './world';
import './style.css';

function get<T extends HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const base = new URL(import.meta.env.BASE_URL, document.baseURI);
const path = (file: string) => new URL(file, base).href;
const status = get('entry-status');
const canvas = get<HTMLCanvasElement>('world');
const enter = get<HTMLButtonElement>('enter');
const url = new URL(location.href);
const touch = matchMedia('(pointer: coarse)').matches;

function useCompatibleRenderer() {
  if (url.searchParams.get('renderer') === 'webgl2') return;
  status.textContent = 'WebGPU 设备不可用，正在切换至 WebGL 2';
  url.searchParams.set('renderer', 'webgl2');
  if (!url.searchParams.has('quality')) url.searchParams.set('quality', 'balanced');
  location.replace(url.href);
}

function isWebGPUDriverError(message: string) {
  return message.includes("on 'GPUDevice'") ||
    message.includes("copyExternalImageToTexture' on 'GPUQueue'");
}

async function start() {
  const graphicsDevice = await createGraphicsDevice(canvas, {
    deviceTypes: url.searchParams.get('renderer') === 'webgl2' ? [DEVICETYPE_WEBGL2] : [DEVICETYPE_WEBGPU],
    glslangUrl: path('engine/glslang/glslang.js'),
    twgslUrl: path('engine/twgsl/twgsl.js'),
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance'
  });

  if (graphicsDevice.isWebGPU) {
    graphicsDevice.once('devicerestorefailed', useCompatibleRenderer);
    window.addEventListener('error', event => {
      if (!isWebGPUDriverError(event.message)) return;
      event.preventDefault();
      useCompatibleRenderer();
    });
  }

  status.textContent = '正在加载物理系统与原始模型';
  await new Promise<void>((resolve, reject) => {
    WasmModule.setConfig('Ammo', {
      glueUrl: path('engine/ammo/ammo.wasm.js'),
      wasmUrl: path('engine/ammo/ammo.wasm.wasm'),
      fallbackUrl: path('engine/ammo/ammo.js'),
      errorHandler: reject
    });
    WasmModule.getInstance('Ammo', () => resolve());
  });

  const app = new Application(canvas, {
    graphicsDevice,
    physicsWorld: new AmmoPhysicsWorld(),
    keyboard: new Keyboard(window),
    mouse: new Mouse(canvas),
    touch: new TouchDevice(canvas),
    gamepads: new GamePads()
  });
  app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(RESOLUTION_AUTO);
  app.systems.rigidbody!.gravity.set(0, -9.81, 0);
  app.maxDeltaTime = 0.1;

  function resource<T extends AssetType>(file: string, type: T) {
    return new Promise<NonNullable<AssetResource<T>>>((resolve, reject) => {
      app.assets.loadFromUrl(path('exhibits/' + file), type, (error, asset) => {
        if (error || !asset?.resource) reject(new Error('无法加载 ' + file, { cause: error }));
        else resolve(asset.resource);
      });
    });
  }

  async function materialMaps(name: string) {
    const [diffuse, normal, rough] = await Promise.all([
      resource(name + '-diff.jpg', 'texture'),
      resource(name + '-nor_gl.jpg', 'texture'),
      resource(name + '-rough.jpg', 'texture')
    ]);
    diffuse.srgb = true;
    return { diffuse, normal, rough };
  }
  async function environmentData() {
    const response = await fetch(path('exhibits/courtyard-ibl.bin'));
    if (!response.ok) throw new Error('无法加载环境光照');
    return response.arrayBuffer();
  }
  const [cathedral, marine, warrior, environment, motions, masonry, paving] = await Promise.all([
    resource('cathedral.glb', 'container'),
    resource('marine-playable.glb', 'container'),
    resource('warrior-rig.glb', 'container'),
    environmentData(),
    loadMotion(path('exhibits/motion.json')), materialMaps('masonry'), materialMaps('paving')
  ]);

  const dustCanvas = document.createElement('canvas');
  dustCanvas.width = 32;
  dustCanvas.height = 32;
  const context = dustCanvas.getContext('2d')!;
  const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 15);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(1, '#ffffff00');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 32, 32);
  const dustMap = new Texture(graphicsDevice, { name: 'Soft dust mask', mipmaps: true });
  dustMap.setSource(dustCanvas);

  status.textContent = '正在准备光照和阴影';
  // PlayCanvas' native RGBP sky and prefiltered IBL. Offline baking
  // avoids running the expensive reflection convolution on each device.
  const atlasSize = 512;
  const faceSize = 256;
  const atlasBytes = atlasSize * atlasSize * 4;
  const faceBytes = faceSize * faceSize * 4;
  if (environment.byteLength !== atlasBytes + 6 * faceBytes) throw new Error('环境光照文件不完整');
  const lightingOptions = {
    format: PIXELFORMAT_RGBA8, type: TEXTURETYPE_RGBP, mipmaps: false,
    addressU: ADDRESS_CLAMP_TO_EDGE, addressV: ADDRESS_CLAMP_TO_EDGE
  };
  app.scene.envAtlas = new Texture(graphicsDevice, {
    ...lightingOptions, name: 'Courtyard IBL atlas', width: atlasSize, height: atlasSize,
    projection: TEXTUREPROJECTION_EQUIRECT, levels: [new Uint8Array(environment, 0, atlasBytes)]
  });
  app.scene.skybox = new Texture(graphicsDevice, {
    ...lightingOptions, name: 'Courtyard sky', cubemap: true, width: faceSize, height: faceSize,
    levels: [Array.from({ length: 6 }, (_, i) => new Uint8Array(environment, atlasBytes + i * faceBytes, faceBytes))]
  });
  app.scene.skyboxIntensity = 0.49;

  const world = buildWorld(app, cathedral.instantiateRenderEntity(), dustMap, masonry, paving);
  const camera = new Entity('Third-person camera');
  camera.addComponent('camera', {
    clearColor: new Color(0.36, 0.43, 0.46), fov: 57, nearClip: 0.12, farClip: 145, toneMapping: TONEMAP_ACES2
  });
  app.root.addChild(camera);
  const frame = new CameraFrame(app, camera.camera!);
  frame.rendering.toneMapping = TONEMAP_ACES2;
  frame.ssao.radius = 1.25;
  frame.ssao.intensity = 0.73;
  frame.ssao.scale = 0.65;
  frame.bloom.intensity = 0.014;
  frame.vignette.intensity = 0.24;

  const player = new Entity('Explorer');
  const model = new Entity('Visible character');
  player.addChild(model);
  model.setLocalPosition(0, -1, 0);
  app.root.addChild(player);
  player.setPosition(landmarks.court.position);
  player.addComponent('collision', { type: 'capsule', radius: 0.48, height: 2 });
  player.addComponent('rigidbody', {
    type: 'dynamic', mass: 85, linearDamping: 0, angularDamping: 0, angularFactor: Vec3.ZERO,
    friction: 0.04, restitution: 0
  });
  const body = player.rigidbody!;

  const avatars = {
    marine: addAvatar(marine, model),
    warrior: addAvatar(warrior, model, motions)
  };
  // Both assets face glTF +Z. Scale only the instances for the shared capsule.
  avatars.marine.setLocalScale(0.86, 0.86, 0.86);
  avatars.warrior.setLocalScale(1.17, 1.17, 1.17);

  player.addComponent('script');
  const controller = player.script!.create(ThirdPersonController, {
    properties: {
      camera, characterModel: model, initialPitch: 12, pitchMin: -45,
      cameraHeight: 0.6, cameraDistance: 5.15, cameraDistanceMin: 2.2, cameraDistanceMax: 10,
      cameraCollisionDamping: 0.06, modelYawOffset: 0, speedGround: 21.3, speedAir: 7,
      sprintMult: 1.64, velocityDampingGround: 0.994, velocityDampingAir: 0.996,
      jumpForce: 435, jogSpeedThreshold: 3.85
    }
  }) as ThirdPersonController | null;
  if (!controller) throw new Error('Official controller could not start');

  type Avatar = keyof typeof avatars;
  let active: Avatar = 'marine';
  let motion: Motion = 'Idle';
  let jumpTime = 0;
  let entered = false;
  const stance = ['Idle', 'Walk', 'Run'] as const;
  let speed: Motion = 'Idle';

  function play(next: Motion) {
    if (motion === next) return;
    motion = next;
    avatars[active].anim!.baseLayer!.transition(next, next === 'Jump' ? 0.12 : 0.19);
  }
  function select(name: Avatar) {
    active = name;
    for (const [id, entity] of Object.entries(avatars)) {
      entity.enabled = id === name;
    }
    avatars[name].anim!.baseLayer!.play(motion);
    for (const button of document.querySelectorAll('button[data-avatar]')) {
      button.setAttribute('aria-pressed', String((button as HTMLElement).dataset.avatar === name));
    }
  }
  select(active);
  controller.on('speed', (bucket: 0 | 1 | 2) => {
    speed = stance[bucket];
    if (jumpTime === 0) play(speed);
  });
  controller.on('jump', () => {
    jumpTime = 0.8;
    play('Jump');
  });

  const quality = get<HTMLButtonElement>('quality');
  let high = !touch && url.searchParams.get('quality') !== 'balanced';
  let scale = 1;
  function renderQuality() {
    graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio, high ? 1.5 : 1) * scale;
    frame.enabled = high;
    frame.rendering.samples = high ? 4 : 1;
    frame.rendering.renderTargetScale = high ? 1 : 0.88;
    frame.ssao.type = high ? SSAOTYPE_COMBINE : SSAOTYPE_NONE;
    frame.ssao.samples = 10;
    world.sun.light!.shadowResolution = high ? 2048 : 768;
    world.sun.light!.numCascades = high ? 3 : 1;
    world.sun.light!.shadowDistance = high ? 53 : 31;
    world.sun.light!.shadowType = high ? SHADOW_PCF5_32F : SHADOW_PCF3_32F;
    quality.textContent = high ? '高画质' : '流畅';
    frame.update();
    app.resizeCanvas();
  }
  renderQuality();
  quality.addEventListener('click', () => {
    high = !high;
    scale = 1;
    renderQuality();
  });

  const exhibitEntities: Entity[] = [];
  const exhibitBatch = app.batcher.addGroup('Original display models', false, 8).id;
  const exhibits = [
    { name: 'Janovich · 星际战士原模', file: 'space-marine.glb', x: 2.9, z: -26.5, height: 2.75 },
    { name: 'Holokat · 锁子甲', file: 'chain-chest.glb', x: -3.2, z: -25.5, height: 1.19 }
  ];
  for (const exhibit of exhibits) {
    world.solid(exhibit.name, [2.15, 0.72, 2.15], [exhibit.x, 0.36, exhibit.z], world.dark);
    world.shape('Exhibit bronze mount', [1.99, 0.05, 1.99], [exhibit.x, 0.74, exhibit.z], world.metal);
  }

  function fitExhibit(entity: Entity, x: number, z: number, displayedHeight: number) {
    app.root.addChild(entity);
    let bounds: BoundingBox | undefined;
    entity.forEach(node => {
      const render = (node as Entity).render;
      if (!render) return;
      for (const mesh of render.meshInstances ?? []) {
        if (bounds) bounds.add(mesh.aabb);
        else bounds = mesh.aabb.clone();
      }
      render.batchGroupId = exhibitBatch;
    });
    if (!bounds) throw new Error('Exhibit mesh is empty');
    const ratio = displayedHeight / (2 * bounds.halfExtents.y);
    entity.setLocalScale(ratio, ratio, ratio);
    entity.setPosition(x - bounds.center.x * ratio, 0.77 - bounds.getMin().y * ratio, z - bounds.center.z * ratio);
  }

  function restartAt(key: keyof typeof landmarks) {
    body.teleport(landmarks[key].position);
    body.linearVelocity = Vec3.ZERO;
    jumpTime = 0;
    play('Idle');
  }

  document.querySelectorAll<HTMLButtonElement>('button[data-avatar]').forEach(button => {
    button.addEventListener('click', () => select(button.dataset.avatar as Avatar));
  });
  document.querySelectorAll<HTMLButtonElement>('button[data-spawn]').forEach(button => {
    button.addEventListener('click', () => restartAt(button.dataset.spawn as keyof typeof landmarks));
  });

  const lock = () => {
    if (touch) return;
    try {
      const request = canvas.requestPointerLock();
      request?.catch(() => undefined);
    } catch {
      // The native controller also accepts keyboard input without capture.
    }
  };
  enter.addEventListener('click', () => {
    entered = true;
    get('entry').hidden = true;
    for (const id of ['hud', 'footer', 'top-controls']) get(id).hidden = false;
    lock();
  });
  get('fullscreen').addEventListener('click', () => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    request.catch(() => undefined);
  });

  const credits = get<HTMLDialogElement>('credits');
  get('credits-button').addEventListener('click', () => credits.showModal());
  get('close-credits').addEventListener('click', () => credits.close());
  window.addEventListener('keydown', event => {
    if (!entered || credits.open) return;
    if (event.code === 'Digit1') select('marine');
    if (event.code === 'Digit2') select('warrior');
    if (document.pointerLockElement === canvas && ['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) {
      event.preventDefault();
    }
  });

  for (const side of ['left', 'right']) {
    const joystick = get(side);
    const stick = joystick.querySelector('i')!;
    app.on('joystick:' + side, (bx: number, by: number, sx: number, sy: number) => {
      joystick.hidden = !entered || bx < 0 || by < 0 || !touch;
      joystick.style.left = bx + 'px';
      joystick.style.top = by + 'px';
      stick.style.transform = 'translate(' + (sx - bx) + 'px,' + (sy - by) + 'px)';
    });
  }

  const backend = graphicsDevice.isWebGPU ? 'WebGPU' : 'WebGL 2';
  get('backend').textContent = backend;
  const zone = get('zone');
  const notice = get('interact');
  let fps = 0;
  let performanceTime = performance.now();
  let frames = 0;
  let samples = 0;
  let exhibitsReady = false;

  // The original, unmodified exhibit GLBs stream in after the world is ready.
  Promise.all(exhibits.map(async exhibit => {
    const data = await resource(exhibit.file, 'container');
    const entity = data.instantiateRenderEntity({ castShadows: false });
    fitExhibit(entity, exhibit.x, exhibit.z, exhibit.height);
    entity.enabled = false;
    exhibitEntities.push(entity);
  })).then(() => { exhibitsReady = true; }).catch(error => console.error(error));

  app.on('update', dt => {
    if (jumpTime > 0) {
      jumpTime = Math.max(0, jumpTime - dt);
      if (jumpTime === 0) play(speed);
    }
    const { x, y, z } = player.getPosition();
    if (y < -7) restartAt('court');
    for (const entity of exhibitEntities) entity.enabled = z < -13 && Math.abs(x) < 6.5;
    const locationName = currentZone(x, z);
    if (zone.textContent !== locationName) zone.textContent = locationName;
    const nearby = exhibits.find(exhibit => Math.hypot(x - exhibit.x, z - exhibit.z) < 3);
    notice.hidden = !entered || (!nearby && locationName !== '圣堂入口');
    if (!notice.hidden) notice.textContent = nearby?.name ?? '沿着地毯进入圣堂';

    frames++;
    const now = performance.now();
    const elapsed = now - performanceTime;
    if (elapsed >= 1000) {
      fps = Math.round(1000 * frames / elapsed);
      get('fps').textContent = fps + ' FPS';
      frames = 0;
      samples++;
      performanceTime = now;
      if (entered && samples > 3 && fps < 35 && scale > (high ? 0.72 : 0.55)) {
        scale = Math.max(high ? 0.72 : 0.55, scale - 0.09);
        graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio, high ? 1.5 : 1) * scale;
        app.resizeCanvas();
      }
    }
  });

  Object.defineProperty(window, 'exhibitionStatus', {
    value: () => ({
      backend, fps, active, motion, exhibitsReady,
      zone: zone.textContent,
      position: player.getPosition().toArray(),
      camera: camera.getPosition().toArray(),
      heading: model.getEulerAngles().toArray(),
      animation: avatars[active].anim?.baseLayer?.activeState,
      bone: avatars[active].findByName(active === 'marine' ? 'thigh_L' : 'LeftUpLeg')?.getLocalRotation().toString(),
      drawCalls: app.stats.drawCallCount,
      resolution: [canvas.width, canvas.height]
    })
  });

  app.once('frameend', () => {
    status.textContent = '沿石板路进入圣堂，或绕到建筑外侧探索。';
    enter.disabled = false;
  });
  app.start();
  app.batcher.generate();
}

start().catch(error => {
  if (url.searchParams.get('renderer') !== 'webgl2' && error instanceof Error && isWebGPUDriverError(error.message)) {
    useCompatibleRenderer();
    return;
  }
  console.error(error);
  status.textContent = '场景加载失败。请确认浏览器支持 WebGPU 或 WebGL 2，然后刷新重试。';
});
