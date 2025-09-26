import React, { useState } from 'react';
import { EffectName } from '../types';
import { MicIcon, RecordIcon, UploadIcon } from './Icons';
import { EFFECT_PRESETS } from '../constants';

interface ControlsPanelProps {
  onSelectPreset: (effect: EffectName) => void;
  onMicToggle: () => void;
  onRecordToggle: () => void;
  onFileUpload: (file: File) => void;
  isMicActive: boolean;
  isRecording: boolean;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  onSelectPreset,
  onMicToggle,
  onRecordToggle,
  onFileUpload,
  isMicActive,
  isRecording,
}) => {
  const [activePreset, setActivePreset] = useState<EffectName>(EffectName.None);

  const handlePresetClick = (name: EffectName) => {
    setActivePreset(name);
    onSelectPreset(name);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileUpload(event.target.files[0]);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-4">Input & Effects</h2>
      
      <div className="grid grid-cols-3 gap-3 mb-6">
        <button
          onClick={onMicToggle}
          className={`flex flex-col items-center justify-center p-3 rounded-lg transition-all duration-200 ${
            isMicActive ? 'bg-cyan-500 text-white shadow-lg ring-2 ring-cyan-300' : 'bg-gray-600 hover:bg-gray-500'
          }`}
        >
          <MicIcon className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">{isMicActive ? 'Mic On' : 'Mic Off'}</span>
        </button>

        <button
          onClick={onRecordToggle}
          className={`flex flex-col items-center justify-center p-3 rounded-lg transition-all duration-200 ${
            isRecording ? 'bg-red-500 text-white shadow-lg ring-2 ring-red-300 animate-pulse-fast' : 'bg-gray-600 hover:bg-gray-500'
          }`}
        >
          <RecordIcon className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">{isRecording ? 'Stop' : 'Record'}</span>
        </button>
        
        <label htmlFor="audio-upload" className="cursor-pointer flex flex-col items-center justify-center p-3 rounded-lg transition-colors duration-200 bg-gray-600 hover:bg-gray-500">
          <UploadIcon className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">Upload</span>
          <input id="audio-upload" type="file" className="hidden" accept="audio/*" onChange={handleFileChange} />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {EFFECT_PRESETS.map((preset) => (
          <button
            key={preset.name}
            onClick={() => handlePresetClick(preset.name)}
            className={`py-2 px-3 text-sm font-semibold rounded-lg transition-all duration-200 ${
              activePreset === preset.name
                ? 'bg-purple-600 text-white shadow-md ring-2 ring-purple-400'
                : 'bg-gray-600 hover:bg-gray-500'
            }`}
          >
            {preset.name}
          </button>
        ))}
      </div>
    </div>
  );
};
