import React from 'react';
import { SettingsIcon, SoundWaveIcon } from './Icons';

interface HeaderProps {
  onSettingsClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSettingsClick }) => {
  return (
    <header className="bg-gray-700/30 dark:bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <SoundWaveIcon className="h-8 w-8 text-cyan-400" />
            <h1 className="ml-3 text-2xl font-bold text-white">AI Voice Changer</h1>
          </div>
          <div className="flex items-center">
            <button
              onClick={onSettingsClick}
              className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white"
            >
              <span className="sr-only">View settings</span>
              <SettingsIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
