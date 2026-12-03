import {
  Application, BLEND_ADDITIVE, Color, CURVE_LINEAR, Curve, CurveSet,
  Entity, FOG_EXP2, SHADOW_PCF5_32F, StandardMaterial, Texture, Vec2, Vec3
} from 'playcanvas';

type XYZ = [number, number, number];
type MaterialMaps = { diffuse: Texture; normal: Texture; rough: Texture };

function applyMaps(material: StandardMaterial, maps: MaterialMaps, tiles: number, bumpiness = 0.75) {
  material.diffuseMap = maps.diffuse;
  material.normalMap = maps.normal;
  material.glossMap = maps.rough;
  material.glossInvert = true;
  material.glossMapChannel = 'r';
  material.gloss = 1;
  material.bumpiness = bumpiness;
  material.diffuseMapTiling = new Vec2(tiles, tiles);
  material.normalMapTiling = new Vec2(tiles, tiles);
  material.glossMapTiling = new Vec2(tiles, tiles);
  material.update();
}

export const landmarks = {
  court: { position: new Vec3(0, 1.07, 19), name: '外庭' },
  hall: { position: new Vec3(0, 1.07, -7), name: '圣堂中殿' }
};

function surface(name: string, color: Color, gloss: number, metalness = 0) {
  const material = new StandardMaterial();
  material.name = name;
  material.diffuse = color;
  material.gloss = gloss;
  material.metalness = metalness;
  material.useMetalness = true;
  material.update();
  return material;
}

export function buildWorld(app: Application, cathedral: Entity, dustMap: Texture, masonryMaps: MaterialMaps, pavingMaps: MaterialMaps) {
  const stone = surface('Weathered masonry', new Color(0.64, 0.65, 0.61), 0.23);
  const dark = surface('Basalt trim', new Color(0.16, 0.187, 0.17), 0.24);
  const cap = surface('Limestone coping', new Color(0.37, 0.37, 0.31), 0.19);
  const metal = surface('Aged bronze', new Color(0.42, 0.31, 0.18), 0.43, 0.72);
  const ash = surface('Courtyard aggregate', new Color(0.43, 0.45, 0.44), 0.17);
  const pavers = Array.from({ length: 4 }, (_, index) => {
    const value = 0.56 + index * 0.062;
    return surface('Courtyard flagstone ' + index, new Color(value, value + 0.016, value - 0.022), 0.29);
  });
  applyMaps(stone, masonryMaps, 2);
  applyMaps(ash, pavingMaps, 27, 0.59);
  for (const mat of pavers) applyMaps(mat, pavingMaps, 1, 0.81);
  const glow = surface('Lantern glass and navigation lights', new Color(0.48, 0.26, 0.09), 0.5);
  glow.emissive = new Color(1, 0.51, 0.18);
  glow.emissiveIntensity = 2.5;
  glow.update();

  const grounds = new Entity('Outer court');
  app.root.addChild(grounds);
  const masonry = app.batcher.addGroup('Courtyard masonry', false, 30).id;
  function shape(name: string, size: XYZ, pos: XYZ, mat: StandardMaterial, type: 'box' | 'cylinder' | 'cone' = 'box', angle = 0) {
    const node = new Entity(name);
    node.setLocalPosition(...pos);
    node.setLocalScale(...size);
    node.setLocalEulerAngles(0, 0, angle);
    node.addComponent('render', { type, material: mat, batchGroupId: masonry, castShadows: true, receiveShadows: true });
    grounds.addChild(node);
    return node;
  }

  function solid(name: string, size: XYZ, pos: XYZ, mat?: StandardMaterial) {
    if (mat) shape(name, size, pos, mat);
    const boundary = new Entity(name + ' collider');
    grounds.addChild(boundary);
    boundary.setPosition(...pos);
    boundary.addComponent('collision', { type: 'box', halfExtents: new Vec3(...size).mulScalar(0.5) });
    boundary.addComponent('rigidbody', { type: 'static', friction: 0.8, restitution: 0 });
  }

  // One continuous collision plane covers the building and outer court.
  solid('Ground', [78, 1, 92], [0, -0.5, -6]);
  shape('Courtyard ground', [78, 0.35, 92], [0, -0.21, -6], ash);
  for (let row = 0; row < 13; row++) {
    for (let col = -3; col <= 3; col++) {
      const z = row * 2 + 1.25;
      const x = col * 1.25 + (row % 2 === 0 ? 0 : 0.17);
      shape('Flagstone', [1.228, 0.065, 1.978], [x, -0.041, z], pavers[(row * 3 + col + 4) % 4]);
    }
  }

  app.root.addChild(cathedral);
  cathedral.forEach(node => {
    const entity = node as Entity;
    if (entity.name === 'floor') {
      entity.setLocalScale(11.2, 1, 30.8);
      entity.setLocalPosition(0, 0, -15.4);
    }
    if (entity.render) {
      entity.render.castShadows = entity.name !== 'StainedGlass' && entity.name !== 'carpet';
      entity.render.receiveShadows = true;
    }
  });

  // The upstream hall is 11 m wide and extends 30 m beyond the gate.
  for (const side of [-1, 1]) {
    solid('Nave side wall', [0.74, 19, 30.1], [side * 5.83, 9.5, -15.2]);
    solid('Gate wing', [4.1, 19.5, 1.45], [side * 4.1, 9.75, 0.15], stone);
    shape('Gate wing basal course', [4.14, 1.0, 1.6], [side * 4.11, 0.5, 0.28], dark);
    for (const height of [2.6, 5.0, 9.5, 13.3, 16.6]) {
      shape('Gate stringcourse', [4.23, 0.18, 1.76], [side * 4.1, height, 0.35], cap);
    }
    shape('Gate tower', [2.2, 21, 3.6], [side * 6.15, 10.5, -0.45], dark);
    shape('Gate tower cap', [2.5, 0.46, 3.76], [side * 6.15, 21.15, -0.45], cap);
    for (let y = 5; y < 20; y += 4) {
      shape('Gate tower ribs', [1.78, 0.22, 0.39], [side * 6.15, y, 1.4], cap);
      for (const offset of [-0.55, 0, 0.55]) {
        shape('Gate tower slit', [0.15, 1.4, 0.08], [side * 6.15 + offset, y + 1.2, 1.38], dark);
      }
    }
    for (const z of [-6, -12, -18, -24, -29]) {
      solid('Flying buttress base', [1.1, 2.1, 1.65], [side * 7.4, 1.05, z], dark);
      shape('Exterior buttress', [0.86, 14, 1.28], [side * 7.4, 7.7, z], stone);
      shape('Buttress connection', [2.2, 0.7, 0.7], [side * 6.65, 13.4, z], cap, 'box', side * 33);
      shape('Buttress crown', [1.0, 1.9, 1.43], [side * 7.4, 14.75, z], cap, 'cone');
    }
    for (let z = 4; z <= 28; z += 6) {
      solid('Arcade pedestal', [1.35, 0.65, 1.35], [side * 8, 0.325, z], dark);
      shape('Arcade pillar', [0.82, 4.6, 0.82], [side * 8, 2.3, z], stone);
      shape('Arcade capital', [1.22, 0.46, 1.22], [side * 8, 4.55, z], cap);
      shape('Arcade finial', [0.75, 1.33, 0.75], [side * 8, 5.15, z], dark, 'cone');
      if (z < 28) {
        shape('Arcade parapet', [0.45, 0.95, 4.85], [side * 8, 0.48, z + 3], stone);
        shape('Arcade lintel', [0.65, 0.32, 6], [side * 8, 4.9, z + 3], dark);
      }
    }
    solid('East or west garden boundary', [0.65, 4.8, 64], [side * 17, 2.4, -3], dark);
    for (let z = -32; z < 27; z += 4) {
      shape('Garden wall pier', [1.14, 5.6, 1.14], [side * 17, 2.8, z], stone);
      shape('Garden wall coping', [1.4, 0.31, 1.4], [side * 17, 5.41, z], cap);
    }
  }

  solid('Gate lintel', [4.14, 15.7, 1.4], [0, 11.65, 0.2], stone);
  for (const side of [-1, 1]) {
    shape('Portal jamb', [0.35, 4.4, 0.56], [side * 2.01, 2.2, 1.12], cap);
    shape('Portal archivolt', [2.63, 0.24, 0.46], [side * 1.03, 5.02, 1.07], dark, 'box', -side * 35);
    shape('Portal archivolt bronze edge', [2.56, 0.085, 0.49], [side * 1.05, 5.26, 1.1], metal, 'box', -side * 35);
    shape('Entry glass fixture', [0.22, 0.7, 0.19], [side * 2.63, 2.24, 1.1], glow);
    for (const z of [-5, -13, -21, -28]) {
      shape('Nave lantern bracket', [0.64, 0.09, 0.1], [side * 4.76, 1.68, z], metal);
      shape('Nave lantern', [0.17, 0.42, 0.17], [side * 4.49, 1.88, z], glow, 'cylinder');
      const light = new Entity('Warm nave lantern');
      light.setPosition(side * 4.35, 2.16, z + 0.12);
      light.addComponent('light', {
        type: 'omni', color: new Color(1, 0.64, 0.28), intensity: 1.85, range: 8, castShadows: false
      });
      app.root.addChild(light);
    }
  }
  solid('Rear nave wall', [12, 24, 0.75], [0, 12, -30.75]);
  solid('Courtyard north edge', [34, 2.8, 0.8], [0, 1.4, -35], dark);
  solid('Courtyard south edge', [34, 2.8, 0.8], [0, 1.4, 29], dark);
  shape('Courtyard court seal', [2.8, 0.026, 2.8], [0, 0, 11], metal, 'cylinder');
  shape('Courtyard court seal center', [2.58, 0.029, 2.58], [0, 0.002, 11], dark, 'cylinder');
  for (const side of [-1, 1]) {
    shape('Court seal inlay', [0.047, 0.035, 1.36], [side * 0.28, 0.004, 11], metal);
    for (const z of [6, 16, 25]) {
      solid('Court beacon base', [0.64, 0.75, 0.64], [side * 5.4, 0.375, z], dark);
      shape('Court beacon', [0.25, 0.44, 0.25], [side * 5.4, 0.99, z], glow, 'cylinder');
      shape('Court beacon lid', [0.52, 0.18, 0.52], [side * 5.4, 1.31, z], metal, 'cone');
    }
  }

  const sun = new Entity('Sun');
  sun.setEulerAngles(53, 31, -24);
  sun.addComponent('light', {
    type: 'directional', color: new Color(1, 0.85, 0.65), intensity: 2.2,
    castShadows: true, shadowType: SHADOW_PCF5_32F, shadowResolution: 2048,
    shadowDistance: 53, numCascades: 3, cascadeDistribution: 0.7, normalOffsetBias: 0.035,
    shadowBias: 0.13
  });
  app.root.addChild(sun);

  // A broad fill lets the original normal/specular detail read in shade.
  const fill = new Entity('Sky fill');
  fill.setEulerAngles(-44, -31, 33);
  fill.addComponent('light', { type: 'directional', color: new Color(0.54, 0.68, 1), intensity: 0.47 });
  app.root.addChild(fill);

  app.scene.ambientLight = new Color(0.37, 0.42, 0.47);
  app.scene.fog.type = FOG_EXP2;
  app.scene.fog.color = new Color(0.42, 0.48, 0.50);
  app.scene.fog.density = 0.009;

  const dust = new Entity('Atrium dust');
  dust.setPosition(0, 1.4, -13);
  const drift = new CurveSet([0, 0.03, 1, 0.12], [0, 0.11, 1, 0.14], [0, 0, 1, 0.025]);
  drift.type = CURVE_LINEAR;
  dust.addComponent('particlesystem', {
    numParticles: 68,
    lifetime: 13,
    rate: 0.2,
    emitterExtents: new Vec3(8, 4, 22),
    colorMap: dustMap,
    colorGraph: new CurveSet([0, 1], [0, 0.72], [0, 0.39]),
    alphaGraph: new Curve([0, 0, 0.3, 0.43, 0.75, 0.29, 1, 0]),
    scaleGraph: new Curve([0, 0.018, 1, 0.036]),
    velocityGraph: drift,
    blendType: BLEND_ADDITIVE,
    preWarm: true,
    depthWrite: false
  });
  app.root.addChild(dust);

  return { sun, solid, shape, metal, dark };
}

export function currentZone(x: number, z: number) {
  if (z < -24 && z > -30.7 && Math.abs(x) < 5.3) return '玫瑰窗展区';
  if (z < -0.75 && z > -30.7 && Math.abs(x) < 5.3) return '圣堂中殿';
  if (Math.abs(x) < 2.15 && z < 1.3 && z >= -0.75) return '圣堂入口';
  if (Math.abs(x) >= 5.3 && z < -1) return '圣堂外侧';
  return '外庭';
}
