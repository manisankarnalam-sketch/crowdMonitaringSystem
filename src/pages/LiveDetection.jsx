import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  Square,
  ShieldCheck,
  Loader2,
  Users,
  Activity,
  AlertCircle,
  Play,
  Pause,
  Link2,
} from 'lucide-react';
import { useCrowd } from '../context/CrowdContext';
import { getStatusMeta } from '../utils/density';
import { StatusBadge } from '../components/StatusBadge';

export default function LiveDetection() {
  const { zones, updateLiveDetection } = useCrowd();
  const entranceZone = zones.find((z) => z.id === 'entrance') || zones[0];

  const [sourceMode, setSourceMode] = useState('webcam'); // 'webcam' | 'video'
  const [modelState, setModelState] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [detectedCount, setDetectedCount] = useState(0);
  const [confidence, setConfidence] = useState(0.45);
  const [fps, setFps] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [feedToEntrance, setFeedToEntrance] = useState(true);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const modelRef = useRef(null);
  const streamRef = useRef(null);
  const objectUrlRef = useRef(null);
  const rafRef = useRef(null);
  const isRunningRef = useRef(false);
  const isPausedRef = useRef(false);
  const confidenceRef = useRef(confidence);
  const feedToEntranceRef = useRef(feedToEntrance);
  const lastFrameTimeRef = useRef(0);
  const lastPushTimeRef = useRef(0);
  const detectingRef = useRef(false);

  useEffect(() => {
    confidenceRef.current = confidence;
  }, [confidence]);

  useEffect(() => {
    feedToEntranceRef.current = feedToEntrance;
    updateLiveDetection({
      active: isRunningRef.current,
      feedToEntrance,
    });
  }, [feedToEntrance, updateLiveDetection]);

  // Clear canvas overlay helper
  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  // Stop webcam stream, animation loop, and object URL safely
  const stopMedia = useCallback(
    ({ clearUploadedUrl = true } = {}) => {
      isRunningRef.current = false;
      isPausedRef.current = false;
      setIsRunning(false);
      setIsPaused(false);
      setFps(0);

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      const video = videoRef.current;
      if (video) {
        video.pause();
        video.srcObject = null;
        if (clearUploadedUrl) {
          video.removeAttribute('src');
          video.load();
        }
      }

      if (clearUploadedUrl && objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
        setUploadedFileName('');
      }

      clearCanvas();
      setDetectedCount(0);
      updateLiveDetection({
        active: false,
        mode: null,
        count: 0,
        feedToEntrance: feedToEntranceRef.current,
      });
    },
    [clearCanvas, updateLiveDetection]
  );

  // Clean up everything on unmount so camera LED always turns off
  useEffect(() => {
    return () => {
      stopMedia({ clearUploadedUrl: true });
    };
  }, [stopMedia]);

  // Lazily load TensorFlow.js + COCO-SSD model on demand
  const ensureModelLoaded = useCallback(async () => {
    if (modelRef.current) {
      setModelState('ready');
      return modelRef.current;
    }

    setModelState('loading');
    setErrorMsg('');

    try {
      const [tf, cocoSsd] = await Promise.all([
        import('@tensorflow/tfjs'),
        import('@tensorflow-models/coco-ssd'),
      ]);
      await tf.ready();
      const loaded = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
      modelRef.current = loaded;
      setModelState('ready');
      return loaded;
    } catch (err) {
      setModelState('error');
      setErrorMsg(
        'Could not load the COCO-SSD AI model. Please check your internet connection (model weights download once from CDN) and try again.'
      );
      throw err;
    }
  }, []);

  // Draw anonymous cyan bounding boxes around detected people only
  const drawDetections = useCallback((video, predictions) => {
    const canvas = canvasRef.current;
    if (!canvas || !video) return;

    const width = video.videoWidth;
    const height = video.videoHeight;
    if (!width || !height) return;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    predictions.forEach((pred, idx) => {
      const [x, y, w, h] = pred.bbox;
      const pct = Math.round(pred.score * 100);

      // Soft translucent interior highlight
      ctx.fillStyle = 'rgba(6, 182, 212, 0.12)';
      ctx.fillRect(x, y, w, h);

      // Crisp cyan box
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = Math.max(2, Math.round(width / 320));
      ctx.strokeRect(x, y, w, h);

      // Label tag
      const label = `Person ${idx + 1} • ${pct}%`;
      const fontSize = Math.max(12, Math.round(width / 48));
      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
      const textWidth = ctx.measureText(label).width;
      const tagH = fontSize + 10;
      const tagY = y > tagH ? y - tagH : y;

      ctx.fillStyle = 'rgba(8, 145, 178, 0.92)';
      ctx.fillRect(x, tagY, textWidth + 12, tagH);

      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, x + 6, tagY + fontSize + 1);
    });
  }, []);

  // Continuous frame detection loop
  const runDetectionLoop = useCallback(() => {
    const loop = async (now) => {
      if (!isRunningRef.current) return;

      const video = videoRef.current;
      const model = modelRef.current;

      if (
        !isPausedRef.current &&
        video &&
        model &&
        video.readyState >= 2 &&
        !detectingRef.current
      ) {
        detectingRef.current = true;
        try {
          const predictions = await model.detect(video);
          const people = predictions.filter(
            (p) => p.class === 'person' && p.score >= confidenceRef.current
          );

          drawDetections(video, people);
          const count = people.length;
          setDetectedCount(count);

          // Push to Entrance zone ~2x per second so charts & context stay responsive
          if (now - lastPushTimeRef.current > 450) {
            lastPushTimeRef.current = now;
            updateLiveDetection({
              active: true,
              count,
              feedToEntrance: feedToEntranceRef.current,
            });
          }

          if (lastFrameTimeRef.current > 0) {
            const delta = now - lastFrameTimeRef.current;
            if (delta > 0) {
              setFps(Math.min(60, Math.round(1000 / delta)));
            }
          }
          lastFrameTimeRef.current = now;
        } catch {
          // Ignore single frame glitches during teardown
        } finally {
          detectingRef.current = false;
        }
      }

      if (isRunningRef.current) {
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    rafRef.current = requestAnimationFrame(loop);
  }, [drawDetections, updateLiveDetection]);

  // Start Webcam detection
  const startWebcam = async () => {
    stopMedia({ clearUploadedUrl: true });
    setErrorMsg('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        'Webcam access is not available in this browser context. Try uploading a local video instead.'
      );
      return;
    }

    try {
      await ensureModelLoaded();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });

      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();

      isRunningRef.current = true;
      isPausedRef.current = false;
      setIsRunning(true);
      setIsPaused(false);
      updateLiveDetection({
        active: true,
        mode: 'webcam',
        count: 0,
        feedToEntrance: feedToEntranceRef.current,
      });

      runDetectionLoop();
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        setErrorMsg('Camera permission was denied. Allow camera access or switch to Upload Video.');
      } else if (err?.name === 'NotFoundError') {
        setErrorMsg('No camera device found. You can test detection using Upload Video instead.');
      } else if (modelState !== 'error') {
        setErrorMsg(err?.message || 'Unable to start webcam detection.');
      }
      stopMedia({ clearUploadedUrl: false });
    }
  };

  // Handle local video upload (strictly local object URL — never uploaded!)
  const handleVideoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    stopMedia({ clearUploadedUrl: true });
    setErrorMsg('');
    setSourceMode('video');

    const localUrl = URL.createObjectURL(file);
    objectUrlRef.current = localUrl;
    setUploadedFileName(file.name);

    const video = videoRef.current;
    video.src = localUrl;
    video.loop = true;
    video.muted = true;
    video.load();

    try {
      await ensureModelLoaded();
      await video.play();
      isRunningRef.current = true;
      isPausedRef.current = false;
      setIsRunning(true);
      setIsPaused(false);
      updateLiveDetection({
        active: true,
        mode: 'video',
        count: 0,
        feedToEntrance: feedToEntranceRef.current,
      });
      runDetectionLoop();
    } catch {
      // Error already surfaced if model failed to load
    }

    event.target.value = '';
  };

  const togglePause = () => {
    const video = videoRef.current;
    if (!video || !isRunning) return;

    if (isPausedRef.current) {
      isPausedRef.current = false;
      setIsPaused(false);
      video.play().catch(() => {});
    } else {
      isPausedRef.current = true;
      setIsPaused(true);
      video.pause();
    }
  };

  const entranceMeta = getStatusMeta(entranceZone.status);

  return (
    <div className="space-y-6 pb-6">
      {/* Header + Privacy notice */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Live AI Person Detection
          </h2>
          <p className="text-xs text-slate-400 sm:text-sm">
            Detect people using TensorFlow.js COCO-SSD directly in your browser and optionally feed the live count into the <strong className="text-cyan-300">Entrance</strong> zone.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          100% local processing • No upload • No face recognition
        </div>
      </div>

      {/* Mode Switcher & Controls */}
      <div className="control-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            onClick={() => {
              if (sourceMode !== 'webcam') {
                stopMedia({ clearUploadedUrl: true });
                setSourceMode('webcam');
                setErrorMsg('');
              }
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              sourceMode === 'webcam'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="h-4 w-4" />
            Webcam
          </button>
          <button
            onClick={() => {
              if (sourceMode !== 'video') {
                stopMedia({ clearUploadedUrl: true });
                setSourceMode('video');
                setErrorMsg('');
              }
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              sourceMode === 'video'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="h-4 w-4" />
            Upload Video
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {sourceMode === 'webcam' ? (
            !isRunning ? (
              <button
                onClick={startWebcam}
                disabled={modelState === 'loading'}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60"
              >
                {modelState === 'loading' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                {modelState === 'loading' ? 'Loading AI Model...' : 'Start Camera Detection'}
              </button>
            ) : null
          ) : (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-400 hover:to-blue-500">
              <Upload className="h-4 w-4" />
              {uploadedFileName ? 'Choose Another Video' : 'Select Local Video'}
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className="hidden"
              />
            </label>
          )}

          {isRunning && (
            <>
              <button
                onClick={togglePause}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/40"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={() => stopMedia({ clearUploadedUrl: sourceMode === 'webcam' })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
              >
                <Square className="h-3.5 w-3.5" />
                Stop
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error banner */}
      {errorMsg && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>{errorMsg}</div>
        </div>
      )}

      {/* Main Viewer + Telemetry Side Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Video & Bounding Box Canvas */}
        <div className="control-card overflow-hidden rounded-2xl lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  isRunning && !isPaused
                    ? 'animate-pulse bg-cyan-400'
                    : isPaused
                      ? 'bg-amber-400'
                      : 'bg-slate-600'
                }`}
              />
              <span className="font-mono text-xs font-semibold text-slate-200 uppercase">
                {sourceMode === 'webcam' ? 'CAM-01 • Webcam Stream' : 'Local Video Analysis'}
              </span>
              {uploadedFileName && sourceMode === 'video' && (
                <span className="hidden max-w-[180px] truncate rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
                  {uploadedFileName}
                </span>
              )}
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              Model:{' '}
              <span
                className={
                  modelState === 'ready'
                    ? 'text-emerald-400'
                    : modelState === 'loading'
                      ? 'text-amber-400'
                      : modelState === 'error'
                        ? 'text-rose-400'
                        : 'text-slate-300'
                }
              >
                {modelState === 'ready'
                  ? 'COCO-SSD Ready'
                  : modelState === 'loading'
                    ? 'Downloading...'
                    : modelState === 'error'
                      ? 'Load Error'
                      : 'Idle'}
              </span>
            </div>
          </div>

          <div className="relative flex aspect-video items-center justify-center bg-[#040711]">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-contain ${isRunning || uploadedFileName ? 'block' : 'hidden'}`}
            />
            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            />

            {!isRunning && !uploadedFileName && (
              <div className="flex max-w-md flex-col items-center px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                  {sourceMode === 'webcam' ? (
                    <Camera className="h-8 w-8" />
                  ) : (
                    <Upload className="h-8 w-8" />
                  )}
                </div>
                <h3 className="mt-4 text-base font-bold text-white">
                  {sourceMode === 'webcam'
                    ? 'Ready to start webcam detection'
                    : 'Upload a crowd video clip (MP4, WebM)'}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {sourceMode === 'webcam'
                    ? 'Click "Start Camera Detection" to load TensorFlow.js COCO-SSD and draw anonymous boxes around detected people.'
                    : 'Your video stays strictly inside your browser memory using a temporary local URL—nothing is uploaded or saved.'}
                </p>
              </div>
            )}

            {modelState === 'loading' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm">
                <Loader2 className="h-10 w-10 animate-spin text-cyan-400" />
                <p className="mt-3 font-mono text-sm font-medium text-cyan-200">
                  Loading TensorFlow.js COCO-SSD...
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  First load may take a few seconds.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Live Count & Settings Panel */}
        <div className="space-y-4 lg:col-span-4">
          {/* Live People Count Card */}
          <div className="control-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs tracking-wider text-slate-400 uppercase">
                Live People Count
              </span>
              <Users className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-5xl font-bold text-cyan-300 tabular-nums">
                {detectedCount}
              </span>
              <span className="text-xs text-slate-400">detected</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 font-mono text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-emerald-400" />
                FPS: <strong className="text-white">{fps}</strong>
              </span>
              <span>Class: person only</span>
            </div>
          </div>

          {/* Entrance Zone Sync Card */}
          <div className="control-card rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-cyan-400" />
                <span className="text-sm font-bold text-white">
                  Entrance Zone Link
                </span>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={feedToEntrance}
                  onChange={(e) => setFeedToEntrance(e.target.checked)}
                  className="peer sr-only"
                />
                <div className="h-5 w-9 rounded-full bg-slate-700 transition peer-checked:bg-cyan-500 after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
              </label>
            </div>

            <p className="mt-2 text-xs text-slate-400">
              When active, the detected count directly updates the <strong className="text-slate-200">Entrance</strong> zone on the Dashboard and triggers red-zone alerts if it crosses {entranceZone.alertThreshold}%.
            </p>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Entrance Status</span>
                <StatusBadge status={entranceZone.status} size="xs" />
              </div>
              <div className="mt-2 flex items-baseline justify-between font-mono">
                <span className="text-lg font-bold text-white tabular-nums">
                  {entranceZone.count} / {entranceZone.capacity}
                </span>
                <span className={`text-lg font-bold tabular-nums ${entranceMeta.textClass}`}>
                  {entranceZone.density.toFixed(0)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${entranceMeta.barClass}`}
                  style={{ width: `${Math.min(100, entranceZone.density)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Confidence Slider */}
          <div className="control-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="confidence-slider"
                className="text-sm font-bold text-white"
              >
                Detection Confidence
              </label>
              <span className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300 tabular-nums">
                {Math.round(confidence * 100)}%
              </span>
            </div>
            <input
              id="confidence-slider"
              type="range"
              min="0.2"
              max="0.85"
              step="0.05"
              value={confidence}
              onChange={(e) => setConfidence(parseFloat(e.target.value))}
              className="mt-3 w-full accent-cyan-400"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
              <span>20% (More boxes)</span>
              <span>85% (Stricter)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
