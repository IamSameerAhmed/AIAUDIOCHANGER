import { EffectPreset, EffectName } from './types';

export const EFFECT_PRESETS: EffectPreset[] = [
  { name: EffectName.None, pitch: 1, tone: 0, echo: [0, 0], robot: [0, 0, 0] },
  { name: EffectName.Robot, pitch: 1, tone: 3000, echo: [0.02, 0.4], robot: [50, 25, 30] },
  { name: EffectName.Deep, pitch: 0.6, tone: -1500, echo: [0, 0], robot: [0, 0, 0] },
  { name: EffectName.Chipmunk, pitch: 1.8, tone: 1000, echo: [0, 0], robot: [0, 0, 0] },
  { name: EffectName.Echo, pitch: 1, tone: 0, echo: [0.25, 0.4], robot: [0, 0, 0] },
  { name: EffectName.Scary, pitch: 0.7, tone: -2000, echo: [0.1, 0.3], robot: [0, 0, 0] },
  { name: EffectName.Radio, pitch: 1, tone: 3500, echo: [0, 0], robot: [1500, 10, -10] },
];
