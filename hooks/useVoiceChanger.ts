import { useState, useRef, useEffect, useCallback } from 'react';
import { EffectPreset } from '../types';

export const useVoiceChanger = () => {
  const [isMicActive, setIsMicActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioFileName, setAudioFileName] = useState<string | null>(null);
  const [masterVolume, setMasterVolume] = useState(1.0);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isNoiseReductionEnabled, setIsNoiseReductionEnabled] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | AudioBufferSourceNode | null>(null);
  const noiseGateNodeRef = useRef<DynamicsCompressorNode | null>(null);
  const masterGainNodeRef = useRef<GainNode | null>(null);
  const pitchNodeRef = useRef<AudioBufferSourceNode | null>(null); // Note: Simple pitch is playbackRate
  const toneNodeRef = useRef<BiquadFilterNode | null>(null);
  const delayNodeRef = useRef<DelayNode | null>(null);
  const feedbackNodeRef = useRef<GainNode | null>(null);
  const robotFilterNodeRef = useRef<BiquadFilterNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  const cleanupNodes = () => {
      sourceNodeRef.current?.disconnect();
      sourceNodeRef.current = null;
  };

  const setupAudioNodes = useCallback(() => {
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const audioContext = audioContextRef.current;
    
    if(!noiseGateNodeRef.current) noiseGateNodeRef.current = audioContext.createDynamicsCompressor();
    if(!masterGainNodeRef.current) masterGainNodeRef.current = audioContext.createGain();
    if(!toneNodeRef.current) toneNodeRef.current = audioContext.createBiquadFilter();
    if(!delayNodeRef.current) delayNodeRef.current = audioContext.createDelay();
    if(!feedbackNodeRef.current) feedbackNodeRef.current = audioContext.createGain();
    if(!robotFilterNodeRef.current) robotFilterNodeRef.current = audioContext.createBiquadFilter();
    if(!analyserRef.current) {
      analyserRef.current = audioContext.createAnalyser();
      setAnalyserNode(analyserRef.current);
    }
    
    // Connect nodes in a chain
    noiseGateNodeRef.current.connect(masterGainNodeRef.current);
    masterGainNodeRef.current.connect(toneNodeRef.current);
    toneNodeRef.current.connect(delayNodeRef.current);
    delayNodeRef.current.connect(feedbackNodeRef.current);
    feedbackNodeRef.current.connect(delayNodeRef.current); // feedback loop
    delayNodeRef.current.connect(robotFilterNodeRef.current);
    robotFilterNodeRef.current.connect(analyserRef.current);
    analyserRef.current.connect(audioContext.destination);
  }, []);
  
  // Initialize nodes on mount
  useEffect(() => {
    setupAudioNodes();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle master volume changes
  useEffect(() => {
    if (masterGainNodeRef.current) {
      masterGainNodeRef.current.gain.setValueAtTime(masterVolume, audioContextRef.current?.currentTime ?? 0);
    }
  }, [masterVolume]);

  // Handle Noise Reduction state
  useEffect(() => {
    if (!noiseGateNodeRef.current) return;
    const noiseGate = noiseGateNodeRef.current;
    const currentTime = audioContextRef.current?.currentTime ?? 0;
    if (isNoiseReductionEnabled) {
      // These settings configure the compressor to act as a noise gate
      noiseGate.threshold.setValueAtTime(-50, currentTime);
      noiseGate.knee.setValueAtTime(0, currentTime);
      noiseGate.ratio.setValueAtTime(20, currentTime);
      noiseGate.attack.setValueAtTime(0, currentTime);
      noiseGate.release.setValueAtTime(0.25, currentTime);
    } else {
      // Neutral settings to effectively bypass the node
      noiseGate.threshold.setValueAtTime(0, currentTime);
      noiseGate.knee.setValueAtTime(0, currentTime);
      noiseGate.ratio.setValueAtTime(1, currentTime);
      noiseGate.attack.setValueAtTime(0, currentTime);
      noiseGate.release.setValueAtTime(0, currentTime);
    }
  }, [isNoiseReductionEnabled]);


  const startMic = async () => {
    try {
      if (audioContextRef.current?.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      cleanupNodes();
      
      const micSource = audioContextRef.current!.createMediaStreamSource(stream);
      sourceNodeRef.current = micSource;
      sourceNodeRef.current.connect(noiseGateNodeRef.current!);
      setIsMicActive(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
    }
  };

  const stopMic = () => {
    if (sourceNodeRef.current && sourceNodeRef.current instanceof MediaStreamAudioSourceNode) {
      sourceNodeRef.current.mediaStream.getTracks().forEach(track => track.stop());
    }
    cleanupNodes();
    setIsMicActive(false);
  };
  
  const startRecording = async () => {
    try {
      if (audioContextRef.current?.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        recordedChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = async () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
          await loadAudioBlob(blob);
          stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error starting recording:', err);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const loadAudioBlob = async (blob: Blob, name: string = 'recording.webm') => {
      try {
        const arrayBuffer = await blob.arrayBuffer();
        const decodedBuffer = await audioContextRef.current!.decodeAudioData(arrayBuffer);
        audioBufferRef.current = decodedBuffer;
        setAudioFileName(name);
      } catch(e) {
        console.error("Failed to decode audio data", e);
      }
  };
  
  const loadAudioFile = async (file: File) => {
    await loadAudioBlob(file, file.name);
  };
  
  const play = () => {
      if (!audioBufferRef.current || isPlaying) return;

      cleanupNodes();

      const source = audioContextRef.current!.createBufferSource();
      source.buffer = audioBufferRef.current;
      sourceNodeRef.current = source;
      pitchNodeRef.current = source; // For file playback, pitch/speed is playbackRate

      source.connect(noiseGateNodeRef.current!);
      source.onended = () => setIsPlaying(false);
      source.start();
      setIsPlaying(true);
  };

  const stop = () => {
      if (sourceNodeRef.current instanceof AudioBufferSourceNode) {
          sourceNodeRef.current.stop();
      }
      setIsPlaying(false);
  };

  const applyEffect = useCallback((preset: EffectPreset) => {
      const { pitch, tone, echo, robot } = preset;
      const currentTime = audioContextRef.current?.currentTime ?? 0;
      
      // Pitch/Speed for file playback
      if (pitchNodeRef.current) {
          pitchNodeRef.current.playbackRate.setValueAtTime(pitch, currentTime);
      }

      // Tone (High/Low Shelf Filter)
      if (toneNodeRef.current) {
          if (tone === 0) {
              // Neutralize the filter by setting gain to 0
              toneNodeRef.current.gain.setValueAtTime(0, currentTime);
          } else {
              toneNodeRef.current.type = tone > 0 ? 'highshelf' : 'lowshelf';
              toneNodeRef.current.frequency.setValueAtTime(Math.abs(tone), currentTime);
              toneNodeRef.current.gain.setValueAtTime(tone > 0 ? 15 : -15, currentTime);
          }
      }

      // Echo (Delay)
      if (delayNodeRef.current && feedbackNodeRef.current) {
        delayNodeRef.current.delayTime.setValueAtTime(echo[0], currentTime);
        feedbackNodeRef.current.gain.setValueAtTime(echo[1], currentTime);
      }

      // Robot/Radio (Peaking Filter for metallic resonance or EQ)
      if (robotFilterNodeRef.current) {
          const [robotFreq, robotQ, robotGain] = robot;
          // Peaking filter is versatile. With gain=0, it's a pass-through.
          // It can be used for both boosting (robot) and cutting (radio) frequencies.
          robotFilterNodeRef.current.type = 'peaking';
          robotFilterNodeRef.current.frequency.setValueAtTime(robotFreq > 0 ? robotFreq : 1000, currentTime);
          robotFilterNodeRef.current.Q.setValueAtTime(robotQ > 0 ? robotQ : 1, currentTime);
          robotFilterNodeRef.current.gain.setValueAtTime(robotGain, currentTime);
      }
  }, []);

  const updateManualControl = useCallback((param: string, value: number) => {
    const currentTime = audioContextRef.current?.currentTime ?? 0;
    switch (param) {
      case 'pitch':
      case 'speed':
        if (pitchNodeRef.current) {
          pitchNodeRef.current.playbackRate.setValueAtTime(value, currentTime);
        }
        break;
      case 'tone':
        if (toneNodeRef.current) {
            toneNodeRef.current.frequency.setValueAtTime(Math.abs(value), currentTime);
            toneNodeRef.current.type = value >= 0 ? 'highshelf' : 'lowshelf';
            toneNodeRef.current.gain.setValueAtTime(value !== 0 ? (value > 0 ? 15: -15) : 0, currentTime);
        }
        break;
    }
  }, []);
  
  const exportAudio = async (): Promise<Blob | null> => {
    if (!audioBufferRef.current) return null;

    setIsProcessing(true);
    
    // Create an offline audio context
    const offlineContext = new OfflineAudioContext(
        audioBufferRef.current.numberOfChannels,
        audioBufferRef.current.length,
        audioBufferRef.current.sampleRate
    );

    // Recreate nodes for offline context
    const offlineSource = offlineContext.createBufferSource();
    offlineSource.buffer = audioBufferRef.current;
    
    const offlineNoiseGate = offlineContext.createDynamicsCompressor();
    if (isNoiseReductionEnabled) {
      offlineNoiseGate.threshold.value = -50;
      offlineNoiseGate.knee.value = 0;
      offlineNoiseGate.ratio.value = 20;
      offlineNoiseGate.attack.value = 0;
      offlineNoiseGate.release.value = 0.25;
    } else {
      offlineNoiseGate.threshold.value = 0;
      offlineNoiseGate.knee.value = 0;
      offlineNoiseGate.ratio.value = 1;
      offlineNoiseGate.attack.value = 0;
      offlineNoiseGate.release.value = 0;
    }

    const offlineMasterGain = offlineContext.createGain();
    offlineMasterGain.gain.value = masterVolume;

    const offlineTone = offlineContext.createBiquadFilter();
    offlineTone.type = toneNodeRef.current!.type;
    offlineTone.frequency.value = toneNodeRef.current!.frequency.value;
    offlineTone.gain.value = toneNodeRef.current!.gain.value;
    
    const offlineDelay = offlineContext.createDelay();
    offlineDelay.delayTime.value = delayNodeRef.current!.delayTime.value;
    const offlineFeedback = offlineContext.createGain();
    offlineFeedback.gain.value = feedbackNodeRef.current!.gain.value;

    const offlineRobotFilter = offlineContext.createBiquadFilter();
    offlineRobotFilter.type = robotFilterNodeRef.current!.type;
    offlineRobotFilter.frequency.value = robotFilterNodeRef.current!.frequency.value;
    offlineRobotFilter.Q.value = robotFilterNodeRef.current!.Q.value;
    offlineRobotFilter.gain.value = robotFilterNodeRef.current!.gain.value;

    // Connect offline nodes
    offlineSource.connect(offlineNoiseGate);
    offlineNoiseGate.connect(offlineMasterGain);
    offlineMasterGain.connect(offlineTone);
    offlineTone.connect(offlineDelay);
    offlineDelay.connect(offlineFeedback);
    offlineFeedback.connect(offlineDelay);
    offlineDelay.connect(offlineRobotFilter);
    offlineRobotFilter.connect(offlineContext.destination);
    
    if (pitchNodeRef.current) {
      offlineSource.playbackRate.value = pitchNodeRef.current.playbackRate.value;
    } else if (sourceNodeRef.current instanceof AudioBufferSourceNode) {
      offlineSource.playbackRate.value = sourceNodeRef.current.playbackRate.value;
    }


    offlineSource.start(0);

    const renderedBuffer = await offlineContext.startRendering();
    const wavBlob = bufferToWave(renderedBuffer);

    setIsProcessing(false);
    return wavBlob;
  };
  
  return {
    isMicActive, isRecording, isPlaying, audioFileName, analyserNode, masterVolume, isProcessing,
    isNoiseReductionEnabled,
    startMic, stopMic, startRecording, stopRecording, loadAudioFile, play, stop, applyEffect,
    updateManualControl, exportAudio, setMasterVolume, setIsNoiseReductionEnabled
  };
};


// Helper function to convert AudioBuffer to WAV Blob
function bufferToWave(abuffer: AudioBuffer): Blob {
  const numOfChan = abuffer.numberOfChannels;
  const length = abuffer.length * numOfChan * 2 + 44;
  const buffer = new ArrayBuffer(length);
  const view = new DataView(buffer);
  const channels = [];
  let i = 0;
  let sample = 0;
  let offset = 0;
  let pos = 0;

  const setUint16 = (data: number) => {
    view.setUint16(offset, data, true);
    offset += 2;
  };

  const setUint32 = (data: number) => {
    view.setUint32(offset, data, true);
    offset += 4;
  };
  
  // write WAVE header
  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8); // file length - 8
  setUint32(0x45564157); // "WAVE"

  setUint32(0x20746d66); // "fmt " chunk
  setUint32(16); // length = 16
  setUint16(1); // PCM (uncompressed)
  setUint16(numOfChan);
  setUint32(abuffer.sampleRate);
  setUint32(abuffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
  setUint16(numOfChan * 2); // block-align
  setUint16(16); // 16-bit

  setUint32(0x61746164); // "data" - chunk
  setUint32(length - pos - 4); // chunk length

  for (i = 0; i < abuffer.numberOfChannels; i++) {
    channels.push(abuffer.getChannelData(i));
  }

  while (pos < abuffer.length) {
    for (i = 0; i < numOfChan; i++) {
      sample = Math.max(-1, Math.min(1, channels[i][pos]));
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
      view.setInt16(offset, sample, true);
      offset += 2;
    }
    pos++;
  }

  return new Blob([view], { type: 'audio/wav' });
}