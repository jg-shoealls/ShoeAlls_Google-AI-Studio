import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import { generateData, Point } from '../lib/datasets';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Play, Pause, RotateCcw, Settings2, Activity, Brain } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import DiseaseDistribution3D from './DiseaseDistribution3D';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const GRID_SIZE = 50;
const DOMAIN = 6;

export default function Visualizer() {
  const [datasetType, setDatasetType] = useState<'circle' | 'xor' | 'gaussian'>('circle');
  const [points, setPoints] = useState<Point[]>([]);
  const [isTraining, setIsTraining] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [logs, setLogs] = useState<{ epoch: number; loss: number; accuracy: number }[]>([]);
  const [learningRate, setLearningRate] = useState(0.03);

  const modelRef = useRef<tf.Sequential | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isTrainingRef = useRef(isTraining);

  // Sync ref with state
  useEffect(() => {
    isTrainingRef.current = isTraining;
  }, [isTraining]);

  // Generate data on type change
  useEffect(() => {
    setPoints(generateData(datasetType));
    resetModel();
  }, [datasetType]);

  const drawGrid = useCallback((predictions: Float32Array) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cellW = width / GRID_SIZE;
    const cellH = height / GRID_SIZE;

    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        const idx = i * GRID_SIZE + j;
        const pred = predictions[idx];
        
        // 0 -> Orange (249, 115, 22)
        // 1 -> Blue (59, 130, 246)
        const r = Math.round(249 + pred * (59 - 249));
        const g = Math.round(115 + pred * (130 - 115));
        const b = Math.round(22 + pred * (246 - 22));
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.6)`;
        ctx.fillRect(j * cellW, i * cellH, cellW + 1, cellH + 1);
      }
    }
  }, []);

  const updateDecisionBoundary = useCallback(async () => {
    if (!modelRef.current || !canvasRef.current) return;
    
    const preds = tf.tidy(() => {
      const gridPoints = [];
      for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
          const x = -DOMAIN + (j / (GRID_SIZE - 1)) * (2 * DOMAIN);
          const y = DOMAIN - (i / (GRID_SIZE - 1)) * (2 * DOMAIN);
          gridPoints.push([x, y]);
        }
      }
      const gridTensor = tf.tensor2d(gridPoints);
      const predictions = modelRef.current!.predict(gridTensor) as tf.Tensor;
      return predictions.dataSync();
    });
    
    drawGrid(preds as Float32Array);
  }, [drawGrid]);

  const resetModel = useCallback(async () => {
    setIsTraining(false);
    if (modelRef.current) {
      modelRef.current.dispose();
    }
    
    const model = tf.sequential();
    model.add(tf.layers.dense({ units: 8, inputShape: [2], activation: 'relu' }));
    model.add(tf.layers.dense({ units: 8, activation: 'relu' }));
    model.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));
    
    model.compile({
      optimizer: tf.train.adam(learningRate),
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });
    
    modelRef.current = model;
    setEpoch(0);
    setLogs([]);
    
    // Initial boundary
    await updateDecisionBoundary();
  }, [learningRate, updateDecisionBoundary]);

  // Handle learning rate change
  useEffect(() => {
    resetModel();
  }, [learningRate, resetModel]);

  const runTraining = async () => {
    if (!modelRef.current || points.length === 0) return;

    const inputs = tf.tensor2d(points.map(p => [p.x, p.y]));
    const labels = tf.tensor2d(points.map(p => [p.label]));

    while (isTrainingRef.current && modelRef.current) {
      const h = await modelRef.current.fit(inputs, labels, {
        epochs: 1,
        batchSize: 32,
        shuffle: true,
        yieldEvery: 'never'
      });

      const loss = h.history.loss[0] as number;
      const acc = h.history.acc[0] as number;

      setEpoch(e => {
        const nextEpoch = e + 1;
        setLogs(prev => {
          const newLogs = [...prev, { epoch: nextEpoch, loss, accuracy: acc }];
          // Keep last 100 epochs to prevent memory issues
          return newLogs.length > 100 ? newLogs.slice(newLogs.length - 100) : newLogs;
        });
        return nextEpoch;
      });

      await updateDecisionBoundary();
      await tf.nextFrame();
    }

    inputs.dispose();
    labels.dispose();
  };

  useEffect(() => {
    if (isTraining) {
      runTraining();
    }
  }, [isTraining]);

  const mapX = (x: number) => `${((x + DOMAIN) / (2 * DOMAIN)) * 100}%`;
  const mapY = (y: number) => `${((DOMAIN - y) / (2 * DOMAIN)) * 100}%`;

  const latestLog = logs.length > 0 ? logs[logs.length - 1] : null;

  const getResultRecommendation = () => {
    if (epoch === 0) return "▶️ 우측 '학습 설정'에서 'AI 학습 시작' 버튼을 눌러 인공지능 모델이 보행 데이터를 어떻게 분류하는지 확인해보세요.";
    if (!latestLog) return "데이터를 불러오는 중입니다...";
    
    if (isTraining) {
      if (latestLog.accuracy < 0.6) return "⚠️ 인공지능이 정상 보행과 의심 보행의 패턴을 파악하고 있습니다. 아직은 혼동이 있는 초기 학습 단계입니다.";
      if (latestLog.accuracy < 0.85) return "⏳ 분류 경계를 점차 세밀하게 다듬어 가는 중입니다. 정확도가 꾸준히 상승하고 있습니다.";
      return "🚀 높은 정확도로 의심 증상 패턴을 성공적으로 분류해내고 있습니다. 인공지능의 학습이 매우 순조롭습니다.";
    } else {
      if (latestLog.accuracy >= 0.85) return `✅ 완료: 인공지능 모델이 ${Math.round(latestLog.accuracy * 100)}%의 우수한 정확도로 분류를 수행했습니다. 이 모델은 스마트 인솔의 실시간 판별 알고리즘에 즉시 적용 가능한 수준입니다.`;
      return "⏸️ 학습이 일시정지되었습니다. 모델이 복잡한 데이터 사이의 패턴을 완전히 분리할 수 있도록 학습을 다시 재개하거나 '학습률'을 조절해보세요.";
    }
  };

  return (
    <div className="font-sans text-slate-900 dark:text-slate-100">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
              <Activity className="w-10 h-10 text-blue-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">AI 보행 데이터 시각화</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                3차원 질병 분포도 및 인공지능의 실시간 보행 패턴 학습 과정을 확인하세요.
              </p>
            </div>
          </div>
        </header>

        {/* 3D Disease Distribution Section */}
        <div className="w-full">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span className="text-blue-500">📊</span> 3차원 질병별 분포도 (3D Scatter Plot)
          </h2>
          <DiseaseDistribution3D />
        </div>

        <div className="mt-12 mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="text-purple-500">🧠</span> 2D 신경망 학습 경계 시각화
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Controls & Chart */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Controls Card */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-4">
                <Settings2 className="w-5 h-5 text-blue-500" />
                <h2 className="text-lg font-semibold">학습 설정</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    보행 데이터셋 유형
                  </label>
                  <select 
                    value={datasetType}
                    onChange={(e) => setDatasetType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  >
                    <option value="circle">초기 파킨슨병 (원형 분포)</option>
                    <option value="xor">복합 보행 장애 (XOR 분포)</option>
                    <option value="gaussian">중증 파킨슨병 (가우시안 분포)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    학습률 (Learning Rate)
                  </label>
                  <select 
                    value={learningRate}
                    onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  >
                    <option value={0.001}>0.001 (매우 느림)</option>
                    <option value={0.01}>0.01 (느림)</option>
                    <option value={0.03}>0.03 (보통)</option>
                    <option value={0.1}>0.1 (빠름)</option>
                  </select>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    onClick={() => setIsTraining(!isTraining)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium transition-all",
                      isTraining 
                        ? "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400" 
                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200 dark:shadow-none"
                    )}
                  >
                    {isTraining ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {isTraining ? '학습 일시정지' : 'AI 학습 시작'}
                  </button>
                  <button
                    onClick={resetModel}
                    className="px-4 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 rounded-lg font-medium transition-all flex items-center justify-center"
                    title="모델 초기화"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Metrics Card */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">학습 지표</h2>
                <span className="text-sm font-mono bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md">
                  Epoch: {epoch}
                </span>
              </div>
              
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={logs} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="epoch" type="number" domain={['dataMin', 'dataMax']} hide />
                    <YAxis yAxisId="left" domain={[0, 1]} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ fontWeight: 'bold', color: '#0f172a' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                    <Line yAxisId="left" type="monotone" dataKey="loss" name="손실(Loss)" stroke="#ef4444" strokeWidth={2} dot={false} isAnimationActive={false} />
                    <Line yAxisId="left" type="monotone" dataKey="accuracy" name="정확도(Accuracy)" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Right Column: Visualization */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">AI 결정 경계 (Decision Boundary)</h2>
              <div className="flex gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span>정상 보행</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span>파킨슨병 의심</span>
                </div>
              </div>
            </div>
            
            <div className="relative w-full aspect-square max-w-2xl mx-auto rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
              {/* Canvas for Decision Boundary */}
              <canvas
                ref={canvasRef}
                width={GRID_SIZE}
                height={GRID_SIZE}
                className="absolute inset-0 w-full h-full"
                style={{ imageRendering: 'pixelated' }}
              />
              
              {/* SVG for Data Points */}
              <svg className="absolute inset-0 w-full h-full">
                {points.map((p, i) => (
                  <circle
                    key={i}
                    cx={mapX(p.x)}
                    cy={mapY(p.y)}
                    r={5}
                    fill={p.label === 0 ? '#f97316' : '#3b82f6'}
                    stroke="white"
                    strokeWidth={1.5}
                    className="shadow-sm"
                  />
                ))}
              </svg>
            </div>
          </div>

        </div>

        {/* Real-time Result Explanation */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/50 mt-6 shadow-sm flex flex-col md:flex-row gap-5 items-start md:items-center">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-full shadow-sm flex-shrink-0">
            <Brain className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-blue-900 dark:text-blue-200 mb-1.5 flex items-center gap-2">
              실시간 AI 분석 결과
              {isTraining && <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>학습 중</span>}
            </h3>
            <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
              {getResultRecommendation()}
            </p>
            {epoch > 0 && latestLog && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 pt-3 border-t border-blue-200/50 dark:border-blue-800/50">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  현재 반복 학습 횟수 (Epoch): <strong className="text-blue-600 dark:text-blue-400">{epoch}회</strong>
                </p>
                <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700 hidden md:block"></div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  현재 도출된 병증 예측 정확도: <strong className={latestLog.accuracy >= 0.85 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>{Math.round(latestLog.accuracy * 100)}%</strong>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Real-time Result Explanation */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/50 mt-6 shadow-sm flex flex-col md:flex-row gap-5 items-start md:items-center">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-full shadow-sm flex-shrink-0">
            <Brain className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-blue-900 dark:text-blue-200 mb-1.5 flex items-center gap-2">
              실시간 AI 분석 결과
              {isTraining && <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>학습 중</span>}
            </h3>
            <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
              {getResultRecommendation()}
            </p>
            {epoch > 0 && latestLog && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 pt-3 border-t border-blue-200/50 dark:border-blue-800/50">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  현재 반복 학습 횟수 (Epoch): <strong className="text-blue-600 dark:text-blue-400">{epoch}회</strong>
                </p>
                <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700 hidden md:block"></div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  현재 도출된 병증 예측 정확도: <strong className={latestLog.accuracy >= 0.85 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>{Math.round(latestLog.accuracy * 100)}%</strong>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Explanation Section */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 mt-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span className="text-blue-500">💡</span> AI 학습 과정 이해하기
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                데이터 포인트
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                화면의 주황색과 파란색 점들은 인공지능이 구분해야 할 두 가지 종류의 데이터입니다. 선택한 데이터셋(원형, XOR 등)에 따라 분포가 달라집니다.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                결정 경계 (배경색)
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                배경의 색상은 AI가 현재 공간을 어떻게 분류하고 있는지 보여줍니다. 학습(Train)이 진행될수록 색상의 경계선이 점들을 정확하게 나누는 방향으로 똑똑하게 변화합니다.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                손실(Loss)과 정확도
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                <span className="text-rose-500 font-medium">손실(Loss)</span>은 AI의 오답률로 0에 가까워질수록 좋고, <span className="text-emerald-500 font-medium">정확도(Accuracy)</span>는 정답률로 1(100%)에 가까워질수록 우수한 모델입니다.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <svg className="w-4 h-4 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                에포크 (Epoch)
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                전체 데이터를 한 번 모두 학습한 횟수를 의미합니다. 에포크가 증가할수록 AI는 데이터를 더 많이 반복 학습하여 분류 능력이 정교해집니다.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
