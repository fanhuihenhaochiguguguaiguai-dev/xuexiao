import {
  ADDRESS_CLAMP_TO_EDGE, Application, CanvasFont, Color, Entity, LAYERID_UI,
  Texture, Vec4
} from 'playcanvas';

type Box = [number, number, number, number];
type EraseRegion = [...Box, fill?: boolean];
type Node = { texture?: string; cell?: string; anchor: Box; offsets: Box; rect?: Box };
type Layout = Record<string, Record<string, Node>>;
type Page = 'loading' | 'menu' | 'game' | 'pause' | 'settings' | 'controls' | 'credits' | 'exit';
type Action = { entity: Entity; marker?: Entity; run: () => void; adjust?: (delta: number) => void };
type Avatar = 'marine' | 'warrior';
type Save = { avatar: Avatar; landmark: 'court' | 'hall' };
type Bindings = {
  enter: (save: Save) => void;
  pause: (value: boolean) => void;
  select: (avatar: Avatar) => void;
  teleport: (point: Save['landmark']) => void;
  quality: () => boolean;
};

const paper = 'ui/Default/';
const settings = 'ui/Settings default/';
const hud = 'ui/New_HUD/';
const red = new Color(0.43, 0.085, 0.038);
const ivory = new Color(1, 0.94, 0.78);
const defaults: Save = { avatar: 'marine', landmark: 'court' };
const storageKey = 'ember-cathedral.';
const copy = {
  loading: '正在加载', start: '新游戏', resume: '继续', settings: '设置', credits: '制作与署名', exit: '退出',
  controls: '操作说明', back: '返回', music: '音乐', effects: '音效', fullscreen: '全屏',
  high: '高画质', balanced: '流畅', marine: '星际战士', warrior: '人类战士',
  court: '外庭', hall: '圣堂', pause: '暂停',
  loadingWorld: '正在加载物理系统与原始模型', lighting: '正在准备光照和阴影',
  failed: '加载失败，请刷新重试', reroute: '正在切换兼容渲染器',
  quit: '已退出探索', returnMenu: '返回主菜单',
  motto: '叛徒一日尚存，便无宽恕可言。',
  ending: '异端仍在，便无安宁。\n忠诚永不动摇。',
  desktop: '方向键或 W A S D 移动\n拖动鼠标转动视角 · 滚轮缩放\nShift 疾跑 · 空格跳跃 · Esc 暂停\n数字键 1 / 2 切换角色',
  mobile: '左侧摇杆移动\n按住右侧并拖动转动视角\n右侧双击跳跃\n轻触状态栏切换角色',
  gamepad: '左摇杆移动 · 右摇杆转向\n手柄确认键跳跃\n菜单键暂停 · 方向键选择',
  creditText: '原版界面与音乐：燃烧游戏工作室\n星际战士模型：雅诺维奇\n圣堂建筑：阿斯塔特资产\n人类战士：霍洛卡特 · 动作：夸特尼厄斯\n天空与地表：开放素材库\n非官方粉丝探索项目',
  welcome: '沿着地毯进入圣堂',
};

function stored<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(storageKey + key) ?? 'null') ?? fallback; }
  catch { return fallback; }
}

function persist(key: string, value: unknown) {
  try { localStorage.setItem(storageKey + key, JSON.stringify(value)); }
  catch { /* The controls also work with storage disabled. */ }
}

function normalizedVolume(key: string) {
  const value = stored(key, 0.5);
  return typeof value === 'number' ? Math.min(1, Math.max(0, value)) : 0.5;
}

function place(node: Node, referenceWidth = 1920, referenceHeight = 1080): Box {
  const [ax, ay, bx, by] = node.anchor;
  const [x, y, r, b] = node.offsets;
  const left = ax * referenceWidth + x;
  const top = ay * referenceHeight + y;
  return [left, top, bx * referenceWidth + r - left, by * referenceHeight + b - top];
}

export const interfaceText = copy;

export async function createInterface(app: Application, canvas: HTMLCanvasElement, path: (file: string) => string, touch: boolean) {
  const assetPath = (file: string) => path('interface/' + file.split('/').map(encodeURIComponent).join('/'));
  const data = fetch(assetPath('layout.json')).then(response => {
    if (!response.ok) throw new Error('Unable to read converted layout');
    return response.json() as Promise<Layout>;
  });
  const fontFile = new FontFace('Cathedral UI', `url("${path('ui-font/Chinese.woff')}")`);
  const fontReady = fontFile.load().then(font => document.fonts.add(font));
  const images = new Map<string, Promise<HTMLImageElement>>();
  function image(file: string) {
    let pending = images.get(file);
    if (!pending) {
      const element = new Image();
      element.src = assetPath(file);
      pending = element.decode().then(() => element);
      images.set(file, pending);
    }
    return pending;
  }
  function loadTexture(file: string, crop?: Box, erase?: EraseRegion[]) {
    return image(file).then(source => {
      const texture = new Texture(app.graphicsDevice, {
        name: file, addressU: ADDRESS_CLAMP_TO_EDGE, addressV: ADDRESS_CLAMP_TO_EDGE, mipmaps: false, srgb: true
      });
      if (!crop && !erase) texture.setSource(source);
      else {
        // Keep source texels at their authored resolution. Only upload the
        // visible sprite cell, including on devices with a 4096px texture cap.
        const cell = document.createElement('canvas');
        const [x, y, width, height] = crop ?? [0, 0, source.width, source.height];
        cell.width = width;
        cell.height = height;
        const pixels = cell.getContext('2d', { willReadFrequently: Boolean(erase) })!;
        pixels.drawImage(source, x, y, width, height, 0, 0, width, height);
        for (const [left, top, w, h, fill] of erase ?? []) {
          // Reconstruct the parchment under baked lettering from scanlines
          // in the original texture. Only the runtime surface is localized.
          const patch = pixels.getImageData(left, top - 2, w, h + 4);
          const { data } = patch;
          for (let row = 2; row < h + 2; row++) {
            for (let col = 0; col < w; col++) {
              const i = (row * w + col) * 4;
              if (data[i + 3] < 250) continue;
              const a = col * 4;
              const b = ((h + 3) * w + col) * 4;
              if (data[a + 3] < 250) continue;
              const blend = row / (h + 3);
              const source = data[b + 3] < 250 || data[b + 1] + 28 < data[a + 1] ? a : b;
              const green = data[a + 1] * (1 - blend) + data[source + 1] * blend;
              const ink = Math.min(1, Math.max(0, (green - data[i + 1] - 5) / 14));
              const feather = Math.min(1, col / 14, (w - 1 - col) / 14, (row - 2) / 12, (h + 1 - row) / 12);
              const opacity = fill ? Math.max(ink, feather) : ink;
              for (let ch = 0; ch < 3; ch++) {
                const parchment = data[a + ch] * (1 - blend) + data[source + ch] * blend;
                data[i + ch] += (parchment - data[i + ch]) * opacity;
              }
            }
          }
          pixels.putImageData(patch, left, top - 2);
        }
        texture.setSource(cell);
      }
      return texture;
    });
  }
  const textures = new Map<string, Promise<Texture>>();
  function graphic(file: string, crop?: Box, erase?: EraseRegion[]) {
    const key = file + JSON.stringify([crop, erase]);
    const existing = textures.get(key);
    if (existing) return existing;
    const texture = loadTexture(file, crop, erase);
    textures.set(key, texture);
    return texture;
  }

  const [layout] = await Promise.all([data, fontReady, graphic('ui/Loading/loadingScreen.png')]);
  const uiCam = new Entity('Interface camera');
  uiCam.addComponent('camera', { layers: [LAYERID_UI], priority: 10, clearColorBuffer: false, clearDepthBuffer: false });
  app.root.addChild(uiCam);
  const screen = new Entity('Original UI · Screen Space');
  screen.addComponent('screen', { screenSpace: true, scaleMode: 'none', priority: 32 });
  app.root.addChild(screen);
  const font = new CanvasFont(app, { fontName: 'Cathedral UI', fontSize: 56, width: 1024, height: 1024, padding: 3 });
  font.createTextures(Object.values(copy).join('') +
    '0123456789%·： /−+。圣堂中殿圣堂入口圣堂外侧外庭原模锁子甲');

  const pages = new Map<Page, Entity>();
  const actions = new Map<Page, Action[]>();
  const placements: { entity: Entity; box: Box; cover: boolean; fixed?: 'left' | 'right' | 'bottom' }[] = [];
  let page: Page = 'loading';
  let settingsFrom: 'menu' | 'pause' = 'menu';
  let focus = 0;
  let bindings: Bindings | undefined;
  let underground = false;
  let sliderDrag: ((x: number) => void) | undefined;
  let selectionStart = 0;
  let animatingSelection: Entity | undefined;
  let selectionSheet: Texture | undefined;
  let selectionOutline: Texture | undefined;
  let save = stored<Save | null>('save', null);
  if (save && (!['marine', 'warrior'].includes(save.avatar) || !['court', 'hall'].includes(save.landmark))) save = null;
  let musicVolume = normalizedVolume('music');
  let effectsVolume = normalizedVolume('effects');
  let musicUnlocked = false;
  let statusText: Entity;
  let menuArtReady = false;
  let readyForMenu = false;
  const menuAudio = new Audio(assetPath('audio/menu.m4a'));
  const explorationAudio = new Audio(assetPath('audio/exploration.m4a'));
  for (const track of [menuAudio, explorationAudio]) {
    track.loop = true;
    track.preload = 'none';
  }
  const hoverSound = new Audio(assetPath('audio/MenuHoverButton.wav'));
  const pressSound = new Audio(assetPath('audio/MenuPressButton.wav'));
  for (const sound of [hoverSound, pressSound]) sound.preload = 'none';

  function volumes() {
    menuAudio.volume = explorationAudio.volume = musicVolume;
    hoverSound.volume = pressSound.volume = effectsVolume;
  }
  volumes();
  function sound(audio: HTMLAudioElement) {
    if (audio.volume === 0) return;
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  }
  function playMusic() {
    if (!musicUnlocked) return;
    const exploring = page === 'game' || page === 'pause' || page === 'controls' || (page === 'settings' && settingsFrom === 'pause');
    const active = exploring ? explorationAudio : menuAudio;
    const inactive = exploring ? menuAudio : explorationAudio;
    inactive.pause();
    if (page === 'loading' || page === 'exit') active.pause();
    else if (active.paused) void active.play().catch(() => undefined);
  }
  const unlock = () => { musicUnlocked = true; playMusic(); };
  canvas.addEventListener('pointerup', unlock, { once: true });

  function group(name: Page) {
    const entity = new Entity(name);
    entity.enabled = name === page;
    screen.addChild(entity);
    pages.set(name, entity);
    actions.set(name, []);
    return entity;
  }
  function element(parent: Entity, name: string, box: Box, options: object = {}, fixed?: 'left' | 'right' | 'bottom', cover = false) {
    const entity = new Entity(name);
    parent.addChild(entity);
    entity.addComponent('element', { type: 'image', anchor: [0, 1, 0, 1], pivot: [0, 1], ...options });
    placements.push({ entity, box, cover, fixed });
    return entity;
  }
  function artwork(parent: Entity, name: string, box: Box, file: string, options: {
    crop?: Box; erase?: EraseRegion[]; rect?: Box; fixed?: 'left' | 'right' | 'bottom'; cover?: boolean;
  } = {}) {
    const entity = element(parent, name, box, { opacity: 0 }, options.fixed, options.cover);
    if (options.rect) entity.element!.rect = new Vec4(...options.rect);
    const loaded = graphic(file, options.crop, options.erase).then(texture => {
      entity.element!.texture = texture;
      entity.element!.opacity = 1;
      app.renderNextFrame = true;
    });
    return { entity, loaded };
  }
  function label(parent: Entity, name: string, box: Box, value: string, size: number, color = ivory, fixed?: 'left' | 'right' | 'bottom') {
    return element(parent, name, box, {
      type: 'text', text: value, font, fontSize: size, lineHeight: size * 1.6, color,
      alignment: [0.5, 0.5], autoWidth: false, autoHeight: false, wrapLines: true
    }, fixed);
  }
  function input(parent: Entity, owner: Page, name: string, box: Box, run: () => void, marker?: Entity,
    fixed?: 'left' | 'right' | 'bottom') {
    const entity = element(parent, name, box, { useInput: true, opacity: 0 }, fixed);
    const action: Action = { entity, run, marker };
    if (marker) marker.enabled = false;
    actions.get(owner)!.push(action);
    entity.element!.on('mouseenter', () => {
      if (page !== owner) return;
      setFocus(actions.get(owner)!.indexOf(action), true);
    });
    entity.element!.on('click', () => {
      if (page === owner && entity.enabled) activate(action);
    });
    return action;
  }
  function activate(action?: Action) {
    if (!action?.entity.enabled) return;
    unlock();
    sound(pressSound);
    action.run();
  }
  function setFocus(index: number, playSound = false) {
    const entries = actions.get(page)!;
    if (focus !== index && playSound) sound(hoverSound);
    focus = index;
    for (const [i, item] of entries.entries()) if (item.marker) item.marker.enabled = i === index && item.entity.enabled;
    if (page === 'menu' && (playSound || !animatingSelection)) {
      animatingSelection = entries[index]?.marker;
      selectionStart = performance.now();
    }
    app.renderNextFrame = true;
  }
  function show(next: Page) {
    if (animatingSelection && selectionOutline) {
      animatingSelection.element!.texture = selectionOutline;
      animatingSelection.element!.rect = new Vec4(0, 0, 1, 1);
    }
    animatingSelection = undefined;
    sliderDrag = undefined;
    page = next;
    for (const [name, entity] of pages) entity.enabled = name === page;
    const items = actions.get(page)!;
    setFocus(Math.max(0, items.findIndex(item => item.entity.enabled)));
    bindings?.pause(page !== 'game');
    playMusic();
    app.renderNextFrame = true;
  }
  function moveFocus(step: number) {
    const items = actions.get(page)!;
    for (let i = 1; i <= items.length; i++) {
      const index = (focus + i * step + items.length) % items.length;
      if (items[index].entity.enabled) { setFocus(index, true); return; }
    }
  }

  const loading = group('loading');
  const loadingLayout = layout.loading;
  artwork(loading, '原版加载画面', place(loadingLayout.Background), loadingLayout.Background.texture!, { cover: true });
  statusText = label(loading, '加载提示', [1420, 952, 315, 52], copy.loading, 36, ivory, 'right');
  const dots = artwork(loading, '加载动画', [1735, 970, 75, 22.5], loadingLayout.LoadingGif.texture!, { fixed: 'right' });

  const menu = group('menu');
  const menuLayout = layout.menu;
  const parchmentBox: Box = [menuLayout.Base.offsets[0], menuLayout.Base.offsets[3] - 1080, 579, 1080];
  const titleBox: Box = [menuLayout.Logo.offsets[0], menuLayout.Logo.offsets[3] - 508, 1154, 508];
  const menuParchment = artwork(menu, '原版菜单羊皮纸', parchmentBox, menuLayout.Base.cell!, {
    erase: [[65, 355, 470, 57], [63, 438, 470, 77], [63, 538, 470, 79],
      [63, 638, 470, 78], [63, 738, 470, 77], [63, 837, 470, 76],
      [35, 934, 506, 146]]
  });
  const title = artwork(menu, '原版英文徽标', titleBox, menuLayout.Logo.cell!);
  label(menu, '羊皮纸题词', [285, 345, 400, 68], copy.motto, 22, red);
  label(menu, '羊皮纸铭文', [285, 924, 400, 118], copy.ending, 22, red);
  void graphic(menuLayout.Botones.texture!).then(texture => { selectionSheet = texture; });
  void graphic(paper + 'Boton_seleccionado2.png').then(texture => { selectionOutline = texture; });
  const positions = ['NuevoJuego', 'Continuar', 'Ajuste', 'Crdts', 'Salir'];
  const menuLabels = [copy.start, copy.resume, copy.settings, copy.credits, copy.exit];
  const menuCallbacks = [
    () => enter(defaults),
    () => { if (save) enter(save); },
    () => { settingsFrom = 'menu'; show('settings'); },
    () => show('credits'),
    () => show('exit')
  ];
  let continueAction: Action;
  let continueLabel: Entity;
  for (const [i, tag] of positions.entries()) {
    const [x, y, w, h] = place(menuLayout[tag]);
    const box: Box = [x + 72, y + h / 2 - 42, w - 144, 84];
    const marker = artwork(menu, '原版菜单选中装饰', [x, y, w, h], paper + 'Boton_seleccionado2.png').entity;
    const text = label(menu, menuLabels[i], box, menuLabels[i], 52, red);
    const action = input(menu, 'menu', menuLabels[i], box, menuCallbacks[i], marker);
    if (i === 1) { continueAction = action; continueLabel = text; }
  }

  const pause = group('pause');
  const pauseFile = 'ui/Pause/Pause_Scene.png';
  const pauseArt = artwork(pause, '原版暂停羊皮纸', [-6.5, -10, 473, 1100], pauseFile, {
    erase: [[79, 466, 330, 64], [79, 573, 330, 64], [79, 679, 330, 64], [79, 787, 330, 63]]
  });
  const pauseItems: [string, number, () => void][] = [
    [copy.resume, 485, () => show('game')],
    [copy.controls, 590, () => show('controls')],
    [copy.settings, 698, () => { settingsFrom = 'pause'; show('settings'); }],
    [copy.exit, 801, () => { updateContinue(); show('menu'); }]
  ];
  for (const [name, y, run] of pauseItems) {
    const box: Box = [50, y - 42, 370, 84];
    const marker = artwork(pause, '暂停选中装饰', [-50.5, y - 184, 579, 368], paper + 'Boton_seleccionado2.png').entity;
    label(pause, name, box, name, 50, red);
    input(pause, 'pause', name, box, run, marker);
  }

  function backButton(parent: Entity, owner: Page, x: number, y: number, run: () => void) {
    artwork(parent, '原版返回箭头', [x, y + 22, 63, 24], settings + 'Return_Icon.png', { crop: [0, 0, 63, 24] });
    label(parent, copy.back, [x + 65, y, 132, 80], copy.back, 34, red);
    input(parent, owner, copy.back, [x, y, 197, 80], run);
  }

  const options = group('settings');
  const optionsBox: Box = [785, 335, 351, 412];
  const optionsArt = artwork(options, '原版设置羊皮纸', optionsBox, menuLayout.Settings.texture!, {
    erase: [[24, 72, 223, 52], [24, 173, 245, 49], [24, 277, 245, 52], [36, 353, 71, 42]]
  });
  const musicBox = place(menuLayout.Volume, 351, 412);
  const effectsBox = place(menuLayout.FX, 351, 412);
  function slider(name: string, box: Box, set: (value: number) => void, get: () => number) {
    const x = optionsBox[0] + box[0];
    const y = optionsBox[1] + box[1];
    const width = box[2];
    label(options, name, [x, y - 46, width, 43], name, 30, red);
    const thumbBox: Box = [x + width * get() - 12, y, 24, 24];
    artwork(options, name + '滑块', thumbBox, settings + 'Thumb_Settings.png');
    function update(value: number) {
      set(Math.min(1, Math.max(0, value)));
      thumbBox[0] = x + width * get() - 12;
      resize();
    }
    const control = input(options, 'settings', name, [x - 12, y - 18, width + 24, 60], () => update(get()));
    control.adjust = step => update(get() + step * 0.1);
    const seek = (pixel: number) => {
      const [left, right] = control.entity.element!.canvasCorners;
      const fraction = (pixel - left.x) / (right.x - left.x);
      update((fraction * (width + 24) - 12) / width);
    };
    const begin = (event: { x?: number }) => {
      if (typeof event.x !== 'number') return;
      sliderDrag = seek;
      seek(event.x);
    };
    control.entity.element!.on('mousedown', begin);
    control.entity.element!.on('touchstart', begin);
  }
  slider(copy.music, musicBox, value => { musicVolume = value; volumes(); persist('music', value); }, () => musicVolume);
  slider(copy.effects, effectsBox, value => { effectsVolume = value; volumes(); persist('effects', value); sound(hoverSound); }, () => effectsVolume);
  const full = artwork(options, '原版全屏开关', [1042, 617, 37, 34], settings + 'Fullscreen_False.png');
  label(options, copy.fullscreen, [866, 603, 142, 59], copy.fullscreen, 31, red);
  input(options, 'settings', copy.fullscreen, [861, 599, 244, 70], () => {
    if (!document.fullscreenEnabled) return;
    const request = document.fullscreenElement ? document.exitFullscreen() : canvas.requestFullscreen();
    void request.catch(() => undefined);
  });
  document.addEventListener('fullscreenchange', () => {
    const file = document.fullscreenElement ? 'Fullscreen_True.png' : 'Fullscreen_False.png';
    void graphic(settings + file).then(texture => { full.entity.element!.texture = texture; });
  });
  const qualityText = label(options, '画质选项', [838, 655, 251, 45], copy.high, 28, red);
  input(options, 'settings', '切换画质', [838, 651, 251, 55], () => {
    if (bindings) qualityText.element!.text = bindings.quality() ? copy.high : copy.balanced;
    app.renderNextFrame = true;
  });
  backButton(options, 'settings', 840, 682, () => show(settingsFrom));

  const controls = group('controls');
  const controlsFile = 'ui/Pause/Controls(1).png';
  artwork(controls, '原版操作说明底纹', [525, 277, 870, 527], controlsFile, {
    erase: [[42, 69, 800, 398, true], [19, 443, 66, 57, true]]
  });
  label(controls, copy.controls, [590, 329, 740, 72], copy.controls, 52, red);
  const controlGuide = label(controls, '操作说明正文', [580, 411, 760, 294], touch ? copy.mobile : copy.desktop, 37, red);
  backButton(controls, 'controls', 864, 690, () => show('pause'));

  const credits = group('credits');
  const creditsBox: Box = [647, 248, 626, 576];
  artwork(credits, '原版署名底色', [0, 0, 1920, 1080], layout.credits.Fondo.texture!, { cover: true });
  label(credits, copy.credits, [647, 178, 626, 70], copy.credits, 54);
  label(credits, copy.creditText, creditsBox, copy.creditText, 39);
  artwork(credits, copy.back, [930, 838, 63, 24], settings + 'Return_Icon.png', { crop: [0, 0, 63, 24] });
  input(credits, 'credits', copy.back, [875, 810, 175, 98], () => show('menu'));

  const exit = group('exit');
  element(exit, '退出幕布', [0, 0, 1920, 1080], { color: new Color(0.045, 0.039, 0.027) }, undefined, true);
  label(exit, copy.quit, [646, 398, 628, 96], copy.quit, 58);
  label(exit, copy.returnMenu, [646, 526, 628, 96], copy.returnMenu, 40);
  input(exit, 'exit', copy.returnMenu, [646, 526, 628, 96], () => show('menu'));

  const game = group('game');
  const state = { avatar: 'marine' as Avatar, zone: '', notice: '', showingUntil: 0 };
  const hudArt = artwork(game, '原版探索状态栏', [24, 22, 417, 101], hud + 'Barra.png', { fixed: 'left' });
  const avatarText = label(game, '当前人物', [116, 33, 306, 70], copy.marine, 36, ivory, 'left');
  input(game, 'game', '切换人物', [24, 21, 420, 104], () => choose(state.avatar === 'marine' ? 'warrior' : 'marine'), undefined, 'left');
  artwork(game, '原版金边按钮', [1724, 22, 170, 82], hud + 'Weapon_Box.png', { fixed: 'right' });
  label(game, copy.pause, [1724, 22, 170, 82], copy.pause, 34, ivory, 'right');
  input(game, 'game', copy.pause, [1724, 22, 170, 82], () => show('pause'), undefined, 'right');
  for (const [i, point] of (['court', 'hall'] as const).entries()) {
    const box: Box = [1749 - i * 157, 120, 145, 72];
    artwork(game, '原版传送按钮', box, hud + 'Weapon_Box.png', { fixed: 'right' });
    label(game, copy[point], box, copy[point], 29, ivory, 'right');
    input(game, 'game', copy[point], box, () => bindings?.teleport(point), undefined, 'right');
  }
  const zoneGroup = new Entity('原版区域通告');
  game.addChild(zoneGroup);
  artwork(zoneGroup, '区域通告底图', [730, 30, 460, 120], layout.popup.PopUpNewZoneIMG.texture!);
  const zoneText = label(zoneGroup, '区域名称', [738, 52, 444, 76], '', 38);
  const dialog = new Entity('原版场景对话');
  dialog.enabled = false;
  game.addChild(dialog);
  const dialogBox = place(layout.dialog.DialogIMG);
  artwork(dialog, '对话背景', dialogBox, layout.dialog.DialogIMG.texture!, { fixed: 'bottom' });
  const dialogText = label(dialog, '探索提示', [dialogBox[0], dialogBox[1] + 27, dialogBox[2], 105], '', 33, ivory, 'bottom');
  const stickBase = element(game, '移动摇杆底座', [0, 0, 0, 0], { color: ivory, opacity: 0.27 });
  const stickThumb = element(game, '移动摇杆手柄', [0, 0, 0, 0], { color: ivory, opacity: 0.64 });
  for (const stick of [stickBase, stickThumb]) stick.enabled = false;
  let joystick = [-1, -1, -1, -1];
  app.on('joystick:left', (bx: number, by: number, sx: number, sy: number) => {
    joystick = [bx, by, sx, sy];
    positionStick();
  });

  function resize() {
    const { width, height } = app.graphicsDevice;
    const portrait = width / height < 1.2;
    const scale = Math.min(width / (portrait ? 1200 : 1920), height / 1080);
    const mobilePanelWidth = new Map<Entity['parent'], number>([
      [options, 465], [controls, 940], [credits, 740], [pause, 525]
    ]);
    for (const { entity, box, cover, fixed } of placements) {
      let [x, y, w, h] = box;
      const panelWidth = portrait && entity.parent ? mobilePanelWidth.get(entity.parent) : undefined;
      const size = cover ? Math.max(width / 1920, height / 1080)
        : panelWidth ? Math.min(width / panelWidth, height / (entity.parent === pause ? 1120 : 670)) : scale;
      x = x * size + (fixed === 'left' ? 0 : fixed === 'right' ? width - 1920 * size : (width - 1920 * size) / 2);
      y = y * size + (fixed === 'bottom' ? height - 1080 * size : fixed ? 0 : (height - 1080 * size) / 2);
      // In portrait keep the cropped parchment and its original hit regions centered.
      if (portrait && entity.parent === menu) x += 400 * size;
      if (portrait && entity.parent === pause) x += 725 * size;
      w *= size;
      h *= size;
      entity.setLocalPosition(x, -y, 0);
      entity.element!.width = w;
      entity.element!.height = h;
      const baseSize = entity.element!.type === 'text' ? labelSizes.get(entity) : undefined;
      if (baseSize) {
        entity.element!.fontSize = baseSize * size;
        entity.element!.lineHeight = baseSize * size * 1.6;
      }
    }
    positionStick();
    app.renderNextFrame = true;
  }
  function positionStick() {
    const [bx, by, sx, sy] = joystick;
    const ratio = app.graphicsDevice.width / canvas.clientWidth;
    for (const [entity, x, y, radius] of [[stickBase, bx, by, 38], [stickThumb, sx, sy, 15]] as const) {
      entity.enabled = x >= 0 && y >= 0 && page === 'game';
      if (!entity.enabled) continue;
      entity.setLocalPosition((x - radius) * ratio, -(y - radius) * ratio, 0);
      entity.element!.width = entity.element!.height = radius * ratio * 2;
    }
  }
  const labelSizes = new Map(placements.filter(({ entity }) => entity.element!.type === 'text')
    .map(({ entity }) => [entity, entity.element!.fontSize]));
  app.graphicsDevice.on('resizecanvas', resize);
  resize();

  function updateContinue() {
    continueAction.entity.enabled = Boolean(save);
    continueLabel.element!.opacity = save ? 1 : 0.49;
  }
  updateContinue();
  function choose(avatar: Avatar) {
    state.avatar = avatar;
    avatarText.element!.text = copy[avatar];
    bindings?.select(avatar);
    if (save) {
      save = { ...save, avatar };
      persist('save', save);
    }
  }
  function enter(checkpoint: Save) {
    if (!bindings || page !== 'menu') return;
    save = { ...checkpoint };
    persist('save', save);
    underground = save.landmark === 'hall';
    choose(save.avatar);
    state.zone = '';
    updateContinue();
    show('game');
    bindings.enter(save);
  }
  function back() {
    if (page === 'game') show('pause');
    else if (page === 'pause') show('game');
    else if (page === 'settings') show(settingsFrom);
    else if (page === 'controls') show('pause');
    else if (page === 'credits' || page === 'exit') show('menu');
  }
  window.addEventListener('keydown', event => {
    if (event.code === 'Escape' && !event.repeat) { back(); return; }
    if (page === 'game') {
      if (event.code === 'Digit1') choose('marine');
      if (event.code === 'Digit2') choose('warrior');
      return;
    }
    if (event.code === 'ArrowDown' || event.code === 'ArrowUp') {
      event.preventDefault();
      moveFocus(event.code === 'ArrowDown' ? 1 : -1);
    } else if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      actions.get(page)![focus]?.adjust?.(event.code === 'ArrowRight' ? 1 : -1);
    } else if ((event.code === 'Enter' || event.code === 'Space') && !event.repeat) {
      event.preventDefault();
      activate(actions.get(page)![focus]);
    }
  });
  let padButtons: boolean[] = [];
  let padIndex = -1;
  app.on('update', () => {
    const now = performance.now();
    if (page === 'loading') {
      const frame = Math.floor(now * 0.024) % 20;
      dots.entity.element!.rect = new Vec4(frame % 4 / 4, (5 - Math.floor(frame / 4)) / 6, 0.25, 1 / 6);
    }
    if (page === 'game') zoneGroup.enabled = now < state.showingUntil;
    if (page === 'menu' && animatingSelection && selectionSheet && selectionOutline) {
      const frame = 11 - Math.floor((now - selectionStart) * 0.024);
      const marker = animatingSelection.element!;
      if (frame >= 0) {
        marker.texture = selectionSheet;
        marker.rect = new Vec4(frame % 6 / 6, (1 - Math.floor(frame / 6)) / 2, 1 / 6, 1 / 2);
      } else {
        marker.texture = selectionOutline;
        marker.rect = new Vec4(0, 0, 1, 1);
        animatingSelection = undefined;
      }
      app.renderNextFrame = true;
    }
    const pad = Array.from(navigator.getGamepads?.() ?? []).find(item => item?.mapping === 'standard');
    if (page === 'controls') {
      const guide = pad ? copy.gamepad : touch ? copy.mobile : copy.desktop;
      if (controlGuide.element!.text !== guide) {
        controlGuide.element!.text = guide;
        app.renderNextFrame = true;
      }
    }
    if (!pad) { padButtons = []; padIndex = -1; return; }
    if (padIndex !== pad.index) { padIndex = pad.index; padButtons = []; }
    const pressed = pad.buttons.map(button => button.pressed);
    const edge = (button: number) => pressed[button] && !padButtons[button];
    if (edge(9) || (page !== 'game' && edge(1))) back();
    else if (page !== 'game') {
      if (edge(12)) moveFocus(-1);
      if (edge(13)) moveFocus(1);
      if (edge(14) || edge(15)) actions.get(page)![focus]?.adjust?.(edge(15) ? 1 : -1);
      if (edge(0)) activate(actions.get(page)![focus]);
    }
    padButtons = pressed;
  });

  function maybeShowMenu() {
    if (page === 'loading' && readyForMenu && menuArtReady) show('menu');
  }
  canvas.addEventListener('pointerdown', event => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const overControl = actions.get(page)!.some(({ entity }) => {
      if (!entity.enabled) return false;
      const [a, b, c, d] = entity.element!.canvasCorners;
      return x >= Math.min(a.x, d.x) && x <= Math.max(b.x, c.x) &&
        y >= Math.min(a.y, c.y) && y <= Math.max(a.y, c.y);
    });
    // PlayCanvas ElementInput receives mouse/touch events. Keep the separate
    // controller's pointer input out of UI hit targets.
    if (page !== 'game' || overControl) event.stopImmediatePropagation();
  }, true);
  canvas.addEventListener('pointermove', event => {
    if (sliderDrag) sliderDrag(event.clientX - canvas.getBoundingClientRect().left);
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    window.addEventListener(type, () => { sliderDrag = undefined; });
  }
  void Promise.all([menuParchment.loaded, title.loaded, pauseArt.loaded, optionsArt.loaded, hudArt.loaded])
    .then(() => { menuArtReady = true; maybeShowMenu(); })
    .catch(error => { statusText.element!.text = copy.failed; console.error(error); });
  return {
    status(text: string) { statusText.element!.text = text; },
    bind(next: Bindings, high: boolean) {
      bindings = next;
      qualityText.element!.text = high ? copy.high : copy.balanced;
      bindings.pause(true);
      readyForMenu = true;
      maybeShowMenu();
    },
    updateZone(zone: string, notice: string) {
      if (page !== 'game') return;
      if (state.zone !== zone) {
        state.zone = zone;
        zoneText.element!.text = zone;
        state.showingUntil = performance.now() + 3000;
        const inHall = zone === '圣堂中殿';
        if (inHall !== underground && save) {
          underground = inHall;
          save = { ...save, landmark: inHall ? 'hall' : 'court' };
          persist('save', save);
        }
      }
      if (state.notice !== notice) {
        state.notice = notice;
        dialogText.element!.text = notice;
        dialog.enabled = Boolean(notice);
      }
    },
    diagnostics() {
      return { page, focus, zone: state.zone, musicVolume, effectsVolume, joystick: [...joystick],
        controls: (actions.get(page) ?? []).map(({ entity }) => ({
          label: entity.name, enabled: entity.enabled,
          corners: entity.element!.canvasCorners.map(point => [point.x, point.y])
        })) };
    }
  };
}
