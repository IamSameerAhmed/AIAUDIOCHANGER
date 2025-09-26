import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ControlsPanel } from './components/ControlsPanel';
import { ManualControls } from './components/ManualControls';
import { Playback } from './components/Playback';
import { Visualizer } from './components/Visualizer';
import { SettingsModal } from './components/SettingsModal';
import { useVoiceChanger } from './hooks/useVoiceChanger';
import { EffectName } from './types';
import { EFFECT_PRESETS } from './constants';
import { MicIcon, UploadIcon, InfoIcon } from './components/Icons';

export default function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const {
    analyserNode,
    startMic,
    stopMic,
    startRecording,
    stopRecording,
    loadAudioFile,
    play,
    stop,
    exportAudio,
    applyEffect,
    updateManualControl,
    isMicActive,
    isRecording,
    isPlaying,
    audioFileName,
    masterVolume,
    setMasterVolume,
    isProcessing,
    isNoiseReductionEnabled,
    setIsNoiseReductionEnabled,
  } = useVoiceChanger();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleExport = async () => {
    const audioBlob = await exportAudio();
    if (audioBlob) {
      const url = URL.createObjectURL(audioBlob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `voice-changed-${Date.now()}.wav`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  };

  const handleShare = async () => {
    const audioBlob = await exportAudio();
    if (audioBlob && navigator.share) {
      const file = new File([audioBlob], 'voice-changed.wav', { type: 'audio/wav' });
      try {
        await navigator.share({
          files: [file],
          title: 'My Voice Recording',
          text: 'Check out this voice recording I made!',
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      alert('Web Share API is not supported in your browser, or there is no audio to share.');
    }
  };
  
  const handleSelectPreset = useCallback((effect: EffectName) => {
    const preset = EFFECT_PRESETS.find(p => p.name === effect);
    if(preset) {
      applyEffect(preset);
    }
  }, [applyEffect]);
  
  return (
    <div className="min-h-screen bg-gray-800 dark:bg-gray-900 text-gray-300 font-sans transition-colors duration-300">
      <Header onSettingsClick={() => setIsSettingsOpen(true)} />
      
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-gray-700/50 dark:bg-gray-800/60 p-6 rounded-2xl shadow-lg flex flex-col space-y-6">
            <ControlsPanel
              onSelectPreset={handleSelectPreset}
              onMicToggle={isMicActive ? stopMic : startMic}
              onRecordToggle={isRecording ? stopRecording : startRecording}
              onFileUpload={loadAudioFile}
              isMicActive={isMicActive}
              isRecording={isRecording}
            />
            <ManualControls onUpdate={updateManualControl} />
          </div>
          
          <div className="lg:col-span-2 bg-gray-700/50 dark:bg-gray-800/60 p-6 rounded-2xl shadow-lg flex flex-col justify-between">
            <div className="flex-grow flex items-center justify-center">
              {analyserNode ? (
                <Visualizer analyserNode={analyserNode} />
              ) : (
                <div className="text-center text-gray-400">
                   <div className="flex flex-col items-center gap-4">
                        <div className="flex items-center gap-3 p-3 bg-gray-600/50 dark:bg-gray-700/50 rounded-lg">
                            <MicIcon className="w-6 h-6 text-cyan-400"/>
                            <span>Toggle Mic for real-time effects</span>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-gray-600/50 dark:bg-gray-700/50 rounded-lg">
                            <UploadIcon className="w-6 h-6 text-purple-400"/>
                            <span>Upload an audio file to apply effects</span>
                        </div>
                        <div className="mt-4 flex items-center gap-2 p-3 text-sm bg-yellow-900/40 text-yellow-300 rounded-lg">
                            <InfoIcon className="w-5 h-5 flex-shrink-0" />
                            <span>All audio is processed locally on your device for privacy.</span>
                        </div>
                   </div>
                </div>
              )}
            </div>
            <Playback
              fileName={audioFileName}
              isPlaying={isPlaying}
              onPlay={play}
              onStop={stop}
              onExport={handleExport}
              onShare={handleShare}
              isProcessing={isProcessing}
            />
          </div>
        </div>
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isDarkMode={isDarkMode}
        onDarkModeToggle={() => setIsDarkMode(!isDarkMode)}
        masterVolume={masterVolume}
        onMasterVolumeChange={setMasterVolume}
        isNoiseReductionEnabled={isNoiseReductionEnabled}
        onNoiseReductionToggle={() => setIsNoiseReductionEnabled(!isNoiseReductionEnabled)}
      />
    </div>
  );
}