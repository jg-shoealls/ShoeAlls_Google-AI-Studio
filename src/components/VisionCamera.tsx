import React, { useRef, useState, useEffect } from 'react';
import { Camera, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function VisionCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [postureScore, setPostureScore] = useState(100);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    let animationFrameId: number;
    let lastTime = 0;

    const analyzeFrame = (time: number) => {
      if (time - lastTime >= 1000) { // Every 1 second
        if (isAnalyzing && videoRef.current && canvasRef.current) {
          // Simulate some processing/score updates
          setPostureScore(prev => {
            const diff = (Math.random() - 0.5) * 5;
            return Math.min(100, Math.max(0, Math.round(prev + diff)));
          });
        }
        lastTime = time;
      }
      
      // Draw skeleton logic would go here if we had a pose model loaded
      // For now we just keep the video playing
      if (videoRef.current && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          canvasRef.current.width = videoRef.current.videoWidth;
          canvasRef.current.height = videoRef.current.videoHeight;
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          
          if (isAnalyzing) {
            // Draw a mock bounding box or overlay
            const vw = canvasRef.current.width;
            const vh = canvasRef.current.height;
            
            ctx.strokeStyle = postureScore > 80 ? '#10b981' : postureScore > 60 ? '#f59e0b' : '#ef4444';
            ctx.lineWidth = 4;
            ctx.strokeRect(vw * 0.2, vh * 0.1, vw * 0.6, vh * 0.8);
            
            // Draw skeleton dots
            ctx.fillStyle = postureScore > 80 ? '#10b981' : postureScore > 60 ? '#f59e0b' : '#ef4444';
            [[0.5, 0.2], [0.3, 0.3], [0.7, 0.3], [0.4, 0.6], [0.6, 0.6]].forEach(([x, y]) => {
              ctx.beginPath();
              ctx.arc(vw * x, vh * y, 8, 0, 2 * Math.PI);
              ctx.fill();
            });
          }
        }
      }

      animationFrameId = requestAnimationFrame(analyzeFrame);
    };

    animationFrameId = requestAnimationFrame(analyzeFrame);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isAnalyzing, postureScore]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
        audio: false 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasPermission(true);
      setError(null);
    } catch (err: any) {
      console.error("Camera error:", err);
      setHasPermission(false);
      setError(err.message || '카메라 접근 권한이 필요합니다.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const getPostureStatus = () => {
    if (postureScore >= 80) return { text: '매우 좋음', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' };
    if (postureScore >= 60) return { text: '주의 요망', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' };
    return { text: '자세 불량', color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/20' };
  };

  const status = getPostureStatus();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="w-full space-y-6"
    >
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-2xl">
              <Camera size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">실시간 자세 분석</h2>
              <p className="text-sm text-slate-500">카메라를 통해 거북목 및 거동 자세를 실시간으로 분석합니다.</p>
            </div>
          </div>
          <button 
            onClick={() => setIsAnalyzing(!isAnalyzing)}
            className={cn(
              "px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm flex items-center gap-2",
              isAnalyzing 
                ? "bg-rose-100 text-rose-600 hover:bg-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:hover:bg-rose-900/50" 
                : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md"
            )}
            disabled={!hasPermission}
          >
            {isAnalyzing ? (
              <>
                <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                분석 중지
              </>
            ) : (
              '분석 시작'
            )}
          </button>
        </div>

        <div className="relative aspect-video bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
          {hasPermission === false && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-slate-800/80 z-20">
              <AlertCircle size={48} className="text-rose-500 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">카메라 접근 권한 거부됨</h3>
              <p className="text-slate-300 mb-6 max-w-md">
                자세 분석을 위해 기기의 카메라 접근 권한이 필요합니다. 브라우저 설정에서 권한을 허용해주세요.
              </p>
              <button 
                onClick={startCamera}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-colors"
              >
                <RefreshCw size={18} />
                다시 시도
              </button>
            </div>
          )}

          <video 
            ref={videoRef} 
            className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]" 
            autoPlay 
            playsInline 
            muted 
          />
          
          <canvas 
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1] pointer-events-none z-10"
          />

          {!isAnalyzing && hasPermission && (
            <div className="absolute inset-0 bg-slate-900/50 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
              <Camera size={48} className="text-white/50 mb-4" />
              <p className="text-white font-medium">우측 상단의 '분석 시작' 버튼을 눌러주세요</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center">
          <p className="text-slate-500 font-medium mb-2">현재 자세 점수</p>
          <div className="relative w-32 h-32 flex items-center justify-center mb-4">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
              <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-800" />
              <motion.circle 
                cx="50" 
                cy="50" 
                r="40" 
                stroke="currentColor" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray="251.2"
                animate={{ strokeDashoffset: 251.2 - (251.2 * postureScore) / 100 }}
                transition={{ duration: 0.5 }}
                className={postureScore >= 80 ? 'text-emerald-500' : postureScore >= 60 ? 'text-amber-500' : 'text-rose-500'}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-slate-900 dark:text-white">{postureScore}</span>
              <span className="text-xs text-slate-500">/ 100</span>
            </div>
          </div>
          <div className={cn("px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5", status.bg, status.color)}>
            <CheckCircle2 size={16} />
            {status.text}
          </div>
        </div>

        <div className="md:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">실시간 AI 피드백</h3>
          <div className="space-y-4">
            {isAnalyzing ? (
              <>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">목의 각도</span>
                    <span className={postureScore >= 80 ? 'text-emerald-500' : 'text-amber-500'}>
                      {postureScore >= 80 ? '정상 시야각 유지 중' : '거북목 주의 (15도 이상 기울어짐)'}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <motion.div 
                      className={cn("h-full", postureScore >= 80 ? "bg-emerald-500" : "bg-amber-500")}
                      animate={{ width: `${postureScore}%` }}
                    />
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">어깨 대칭성</span>
                    <span className="text-emerald-500">양호 (좌우 균형 맞음)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-emerald-500"
                      animate={{ width: '90%' }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full min-h-[120px] flex flex-col items-center justify-center text-slate-400">
                <Camera size={32} className="mb-2 opacity-20" />
                <p>분석을 시작하면 이곳에 실시간 피드백이 표시됩니다.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
