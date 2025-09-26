import React, { useState, ChangeEvent } from 'react';

interface ManualControlsProps {
  onUpdate: (param: string, value: number) => void;
}

const ControlSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}> = ({ label, value, min, max, step, onChange }) => (
  <div className="flex flex-col">
    <div className="flex justify-between items-center mb-1">
      <label className="text-sm font-medium text-gray-300">{label}</label>
      <span className="text-xs font-mono bg-gray-900/50 px-2 py-1 rounded">{value.toFixed(2)}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={onChange}
      className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-cyan-500"
    />
  </div>
);

export const ManualControls: React.FC<ManualControlsProps> = ({ onUpdate }) => {
  const [pitch, setPitch] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [tone, setTone] = useState(0);

  const handlePitchChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setPitch(value);
    onUpdate('pitch', value);
  };
  
  const handleSpeedChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setSpeed(value);
    onUpdate('speed', value);
  };
  
  const handleToneChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setTone(value);
    onUpdate('tone', value);
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-4">Manual Controls</h2>
      <div className="space-y-4">
        <ControlSlider label="Pitch" value={pitch} min="0.5" max="2.0" step="0.01" onChange={handlePitchChange} />
        <ControlSlider label="Speed" value={speed} min="0.5" max="2.0" step="0.01" onChange={handleSpeedChange} />
        <ControlSlider label="Tone" value={tone} min="-3000" max="3000" step="10" onChange={handleToneChange} />
      </div>
    </div>
  );
};
