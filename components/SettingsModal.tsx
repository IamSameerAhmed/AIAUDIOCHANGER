import React from 'react';
import { NoiseReductionIcon } from './Icons';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onDarkModeToggle: () => void;
  masterVolume: number;
  onMasterVolumeChange: (volume: number) => void;
  isNoiseReductionEnabled: boolean;
  onNoiseReductionToggle: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  onDarkModeToggle,
  masterVolume,
  onMasterVolumeChange,
  isNoiseReductionEnabled,
  onNoiseReductionToggle
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-md m-4 transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-gray-300">Dark Mode</span>
            <button
              onClick={onDarkModeToggle}
              className={`${
                isDarkMode ? 'bg-purple-600' : 'bg-gray-600'
              } relative inline-flex items-center h-6 rounded-full w-11 transition-colors`}
            >
              <span className={`${
                  isDarkMode ? 'translate-x-6' : 'translate-x-1'
                } inline-block w-4 h-4 transform bg-white rounded-full transition-transform`}
              />
            </button>
          </div>
          
          {/* Noise Reduction Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <NoiseReductionIcon className="w-5 h-5 text-gray-400"/>
                <span className="text-gray-300">Noise Reduction</span>
            </div>
            <button
              onClick={onNoiseReductionToggle}
              className={`${
                isNoiseReductionEnabled ? 'bg-purple-600' : 'bg-gray-600'
              } relative inline-flex items-center h-6 rounded-full w-11 transition-colors`}
            >
              <span className={`${
                  isNoiseReductionEnabled ? 'translate-x-6' : 'translate-x-1'
                } inline-block w-4 h-4 transform bg-white rounded-full transition-transform`}
              />
            </button>
          </div>

          {/* Master Volume */}
           <div>
            <label htmlFor="volume" className="block text-sm font-medium text-gray-300 mb-2">Master Volume</label>
            <input
              id="volume"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={masterVolume}
              onChange={(e) => onMasterVolumeChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-cyan-500"
            />
           </div>

          {/* Language Selection */}
          <div>
            <label htmlFor="language" className="block text-sm font-medium text-gray-300">Language</label>
            <select
              id="language"
              name="language"
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md"
              defaultValue="English"
            >
              <option>English</option>
              <option disabled>Español (coming soon)</option>
              <option disabled>Français (coming soon)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};