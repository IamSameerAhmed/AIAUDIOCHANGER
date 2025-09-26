import React from 'react';
import { PlayIcon, StopIcon, DownloadIcon, ShareIcon, SpinnerIcon } from './Icons';

interface PlaybackProps {
  fileName: string | null;
  isPlaying: boolean;
  isProcessing: boolean;
  onPlay: () => void;
  onStop: () => void;
  onExport: () => void;
  onShare: () => void;
}

export const Playback: React.FC<PlaybackProps> = ({
  fileName,
  isPlaying,
  isProcessing,
  onPlay,
  onStop,
  onExport,
  onShare,
}) => {
  const hasAudio = !!fileName;

  return (
    <div className="mt-6 p-4 bg-gray-900/30 rounded-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={isPlaying ? onStop : onPlay}
            disabled={!hasAudio || isProcessing}
            className="p-3 rounded-full bg-purple-600 text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-purple-500 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            {isPlaying ? <StopIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
          </button>
          <div className="text-sm">
            <p className="font-medium text-white">
              {isProcessing ? 'Processing audio...' : (fileName || 'No audio loaded')}
            </p>
            <p className="text-gray-400">
              {isPlaying ? 'Playing...' : (hasAudio ? 'Ready to play' : 'Load or record audio')}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           {isProcessing && <SpinnerIcon className="w-6 h-6 text-cyan-400 animate-spin" />}
          <button
            onClick={onExport}
            disabled={!hasAudio || isProcessing}
            className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 disabled:text-gray-600 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
            title="Export WAV"
          >
            <DownloadIcon className="w-5 h-5" />
          </button>
          <button
            onClick={onShare}
            disabled={!hasAudio || isProcessing}
            className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 disabled:text-gray-600 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
            title="Share"
          >
            <ShareIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
