import {
  AnimCurve, AnimData, AnimTrack, ContainerResource, Entity, INTERPOLATION_LINEAR
} from 'playcanvas';

type Clip = {
  name: string;
  duration: number;
  tracks: { name: string; times: number[]; values: number[] }[];
};

export type Motion = 'Idle' | 'Walk' | 'Run' | 'Jump';
const clipsByState: Record<Motion, string> = {
  Idle: 'Idle_Loop', Walk: 'Walk_Loop', Run: 'Jog_Fwd_Loop', Jump: 'Jump_Start'
};

export async function loadMotion(url: string): Promise<Clip[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to load character motion');
  return response.json() as Promise<Clip[]>;
}

function fromRetargetedClip(clip: Clip, root: Entity) {
  const inputs: AnimData[] = [];
  const outputs: AnimData[] = [];
  const curves: AnimCurve[] = [];
  for (const channel of clip.tracks) {
    const [name, prop] = channel.name.split('.');
    // The rigid body supplies world motion. Keep the source skeleton's rest
    // offsets and apply only its retargeted rotations.
    if (prop !== 'quaternion') continue;
    const bone = root.findByName(name);
    if (!bone) continue;
    const rootPath = root.path.split('/').length - 1;
    const path = bone.path.split('/').slice(rootPath);
    const index = inputs.length;
    inputs.push(new AnimData(1, new Float32Array(channel.times)));
    outputs.push(new AnimData(4, new Float32Array(channel.values)));
    curves.push(new AnimCurve([{ entityPath: path, component: 'graph', propertyPath: ['localRotation'] }],
      index, index, INTERPOLATION_LINEAR));
  }
  if (!curves.length) throw new Error('No animation channels matched: ' + clip.name);
  return new AnimTrack(clip.name, clip.duration, inputs, outputs, curves);
}

export function addAvatar(model: ContainerResource, group: Entity, motions?: Clip[]) {
  const entity = model.instantiateRenderEntity({ castShadows: true, receiveShadows: true });
  group.addChild(entity);
  entity.addComponent('anim', { activate: false });
  const anim = entity.anim!;
  for (const state of Object.keys(clipsByState) as Motion[]) {
    const source = motions?.find(clip => clip.name === clipsByState[state]);
    const track = source
      ? fromRetargetedClip(source, entity)
      : model.animations.find(asset => asset.resource?.name === state)?.resource;
    if (!track) throw new Error('Animation is missing: ' + state);
    anim.assignAnimation(state, track, undefined, 1, state !== 'Jump');
  }
  anim.playing = true;
  anim.baseLayer!.play('Idle');
  return entity;
}
