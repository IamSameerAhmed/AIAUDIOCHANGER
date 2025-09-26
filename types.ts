export enum EffectName {
  None = "None",
  Robot = "Robot",
  Deep = "Deep",
  Chipmunk = "Chipmunk",
  Echo = "Echo",
  Scary = "Scary",
  Radio = "Radio",
}

export interface EffectPreset {
  name: EffectName;
  pitch: number; // playbackRate, 0.5 to 2.0
  tone: number; // BiquadFilter frequency, e.g. for highshelf
  echo: [number, number]; // [delay, feedback]
  robot: [number, number, number]; // [frequency, q, gain]
}

export interface ManualControlParams {
    pitch: number;
    speed: number;
    tone: number;
}
