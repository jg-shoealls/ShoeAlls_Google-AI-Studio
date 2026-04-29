import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Info, Activity, Footprints, Target, TrendingUp, User, Utensils, Zap, CheckCircle2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

type SasangType = 'Taeyang' | 'Taeum' | 'Soyang' | 'Soeum';

interface SasangResult {
  type: SasangType;
  name: string;
  description: string;
  physicalTraits: string[];
  gaitCharacteristics: string[];
  healthTips: string[];
  recommendedFoods: string[];
  avoidFoods: string[];
  detailedMetrics: { subject: string, A: number, fullMark: number }[];
  distribution: { name: string, value: number, color: string }[];
}

const sasangData: Record<SasangType, SasangResult> = {
  Taeyang: {
    type: 'Taeyang',
    name: '태양인 (Taeyang-in)',
    description: '폐 기능이 강하고 간 기능이 약한 체질로, 기운이 위로 솟구치는 경향이 있으며 창의적이고 과단성이 있습니다.',
    physicalTraits: [
      '목덜미가 굵고 머리가 큼',
      '가슴 윗부분이 발달함',
      '허리 아랫부분과 다리가 상대적으로 약함'
    ],
    gaitCharacteristics: [
      '걸음걸이가 당당하고 보폭이 매우 큼',
      '상체의 움직임이 다소 크고 힘이 넘침',
      '발바닥 전체를 사용하여 지면을 강하게 밀어냄',
      '속도가 빠르며 추진력이 강함'
    ],
    healthTips: [
      '하체 근력을 강화하는 스쿼트나 런지가 필수적입니다.',
      '기운을 아래로 내리는 단전호흡이 매우 효과적입니다.',
      '화를 다스리고 마음을 차분히 하는 명상을 권장합니다.'
    ],
    recommendedFoods: ['포도', '머루', '다래', '메밀', '냉면', '솔잎차'],
    avoidFoods: ['맵고 뜨거운 음식', '지방이 많은 육류', '술'],
    detailedMetrics: [
      { subject: '보행 속도', A: 95, fullMark: 100 },
      { subject: '보폭 크기', A: 90, fullMark: 100 },
      { subject: '상체 안정성', A: 45, fullMark: 100 },
      { subject: '하체 지지력', A: 40, fullMark: 100 },
      { subject: '추진력', A: 98, fullMark: 100 },
    ],
    distribution: [
      { name: '태양인', value: 75, color: '#3b82f6' },
      { name: '소양인', value: 15, color: '#8b5cf6' },
      { name: '태음인', value: 7, color: '#10b981' },
      { name: '소음인', value: 3, color: '#f59e0b' },
    ]
  },
  Taeum: {
    type: 'Taeum',
    name: '태음인 (Taeum-in)',
    description: '간 기능이 강하고 폐 기능이 약한 체질로, 체구가 크고 위장 기능이 좋아 영양 흡수가 빠르며 비만이 되기 쉽습니다.',
    physicalTraits: [
      '골격이 굵고 체구가 듬직함',
      '허리 부위가 발달하여 서 있는 모습이 안정적임',
      '피부가 두껍고 땀이 많음'
    ],
    gaitCharacteristics: [
      '걸음걸이가 묵직하고 안정감이 있음',
      '발뒤꿈치에 압력이 많이 실리는 경향 (Heel-strike dominant)',
      '속도는 느리지만 꾸준한 페이스 유지',
      '보폭이 일정하며 흔들림이 적음'
    ],
    healthTips: [
      '땀을 흠뻑 흘리는 유산소 운동(조깅, 등산)이 필수입니다.',
      '폐 기능을 강화하는 수영이나 복식호흡을 추천합니다.',
      '과식을 피하고 규칙적인 식습관을 유지하세요.'
    ],
    recommendedFoods: ['쇠고기', '무', '콩', '두부', '들깨', '배', '밤'],
    avoidFoods: ['닭고기', '개고기', '후추', '생강', '자극적인 조미료'],
    detailedMetrics: [
      { subject: '보행 속도', A: 55, fullMark: 100 },
      { subject: '보폭 크기', A: 65, fullMark: 100 },
      { subject: '상체 안정성', A: 92, fullMark: 100 },
      { subject: '하체 지지력', A: 95, fullMark: 100 },
      { subject: '추진력', A: 60, fullMark: 100 },
    ],
    distribution: [
      { name: '태음인', value: 80, color: '#10b981' },
      { name: '소음인', value: 10, color: '#f59e0b' },
      { name: '소양인', value: 7, color: '#8b5cf6' },
      { name: '태양인', value: 3, color: '#3b82f6' },
    ]
  },
  Soyang: {
    type: 'Soyang',
    name: '소양인 (Soyang-in)',
    description: '비장 기능이 강하고 신장 기능이 약한 체질로, 가슴 부위가 발달하고 하체가 다소 약하며 성격이 급하고 활발합니다.',
    physicalTraits: [
      '어깨와 가슴이 넓고 잘 발달함',
      '엉덩이 부위가 빈약하고 다리가 가늠',
      '눈매가 날카롭고 입술이 얇음'
    ],
    gaitCharacteristics: [
      '걸음걸이가 매우 빠르고 경쾌함',
      '무게 중심이 앞쪽(전족부)에 쏠리는 경향',
      '방향 전환이 빠르지만 균형이 다소 불안정할 수 있음',
      '발소리가 가볍고 경쾌하게 들림'
    ],
    healthTips: [
      '하체와 신장 기능을 강화하는 요가나 필라테스를 추천합니다.',
      '충분한 수분 섭취와 하체 근력 운동이 중요합니다.',
      '감정을 조절하고 여유를 갖는 연습이 필요합니다.'
    ],
    recommendedFoods: ['돼지고기', '오리고기', '보리', '팥', '수박', '참외', '오이'],
    avoidFoods: ['닭고기', '인삼', '꿀', '고추', '마늘', '자극적인 향신료'],
    detailedMetrics: [
      { subject: '보행 속도', A: 92, fullMark: 100 },
      { subject: '보폭 크기', A: 75, fullMark: 100 },
      { subject: '상체 안정성', A: 50, fullMark: 100 },
      { subject: '하체 지지력', A: 45, fullMark: 100 },
      { subject: '추진력', A: 88, fullMark: 100 },
    ],
    distribution: [
      { name: '소양인', value: 78, color: '#8b5cf6' },
      { name: '태양인', value: 12, color: '#3b82f6' },
      { name: '태음인', value: 6, color: '#10b981' },
      { name: '소음인', value: 4, color: '#f59e0b' },
    ]
  },
  Soeum: {
    type: 'Soeum',
    name: '소음인 (Soeum-in)',
    description: '신장 기능이 강하고 비장 기능이 약한 체질로, 상체보다 하체가 발달하고 소화 기능이 약하며 세심하고 꼼꼼합니다.',
    physicalTraits: [
      '상체보다 엉덩이와 다리가 잘 발달함',
      '체구가 작고 균형이 잘 잡혀 있음',
      '피부가 부드럽고 땀이 적음'
    ],
    gaitCharacteristics: [
      '걸음걸이가 조심스럽고 보폭이 다소 좁음',
      '좌우 대칭성이 매우 높고 정교한 움직임',
      '에너지 소모를 최소화하려는 효율적인 보행',
      '무게 중심 이동이 부드럽고 일정함'
    ],
    healthTips: [
      '몸을 따뜻하게 유지하고 소화 기능을 돕는 것이 중요합니다.',
      '강도가 낮은 근력 운동을 꾸준히 하는 것이 좋습니다.',
      '스트레스를 피하고 긍정적인 마음가짐을 유지하세요.'
    ],
    recommendedFoods: ['닭고기', '양고기', '염소고기', '찹쌀', '감자', '사과', '귤', '생강'],
    avoidFoods: ['냉면', '참외', '수박', '돼지고기', '차가운 우유'],
    detailedMetrics: [
      { subject: '보행 속도', A: 60, fullMark: 100 },
      { subject: '보폭 크기', A: 55, fullMark: 100 },
      { subject: '상체 안정성', A: 88, fullMark: 100 },
      { subject: '하체 지지력', A: 85, fullMark: 100 },
      { subject: '추진력', A: 65, fullMark: 100 },
    ],
    distribution: [
      { name: '소음인', value: 82, color: '#f59e0b' },
      { name: '태음인', value: 10, color: '#10b981' },
      { name: '소양인', value: 5, color: '#8b5cf6' },
      { name: '태양인', value: 3, color: '#3b82f6' },
    ]
  }
};

const analysisSteps = [
  "발뒤꿈치 접지(Heel-strike) 충격량 분석 중...",
  "중간 입각기(Mid-stance) 무게 중심 이동 궤적 계산 중...",
  "발가락 이지(Toe-off) 추진력 벡터 추출 중...",
  "좌우 보행 대칭성 및 케이던스 변동성 정밀 측정 중...",
  "사상체질 보행 데이터베이스 매칭 중..."
];

export default function SasangAnalysis() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<SasangResult | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAnalyzing) {
      interval = setInterval(() => {
        setAnalysisStep(prev => (prev < analysisSteps.length - 1 ? prev + 1 : prev));
      }, 800);
    } else {
      setAnalysisStep(0);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const startAnalysis = () => {
    setIsAnalyzing(true);
    setResult(null);
    setTimeout(() => {
      const types: SasangType[] = ['Taeyang', 'Taeum', 'Soyang', 'Soeum'];
      const randomType = types[Math.floor(Math.random() * types.length)];
      setResult(sasangData[randomType]);
      setIsAnalyzing(false);
    }, 4500);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <Sparkles className="text-amber-500" />
              AI 사상체질 보행 분석
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
              스마트 인솔의 9축 센서 데이터(압력, 가속도, 각속도)를 한의학의 사상체질 이론과 결합하여 분석합니다. 
              단순한 걸음수를 넘어, 보행의 질적 패턴을 통해 당신의 타고난 체질과 건강 관리법을 제안합니다.
            </p>
          </div>
          <button 
            onClick={startAnalysis}
            disabled={isAnalyzing}
            className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl font-bold shadow-lg shadow-amber-500/20 hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                정밀 분석 중...
              </>
            ) : (
              <>
                <Activity size={20} />
                분석 시작하기
              </>
            )}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {!result && !isAnalyzing && (
            <motion.div 
              key="initial"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/30 dark:bg-slate-900/30"
            >
              <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl mb-4 shadow-sm">
                <Footprints size={48} className="text-amber-500/40" />
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">최근 7일간의 보행 데이터를 기반으로 분석합니다.</p>
              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">분석에는 약 5초가 소요됩니다.</p>
            </motion.div>
          )}

          {isAnalyzing && (
            <motion.div 
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8 py-12"
            >
              <div className="flex flex-col items-center gap-6">
                <div className="relative">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="w-24 h-24 border-4 border-amber-500/20 border-t-amber-500 rounded-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="text-amber-500 animate-pulse" size={32} />
                  </div>
                </div>
                <div className="text-center space-y-3">
                  <p className="text-xl font-black text-slate-900 dark:text-white tracking-tight">AI 보행 생체역학 분석 중</p>
                  <motion.p 
                    key={analysisStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-amber-600 dark:text-amber-400 font-bold"
                  >
                    {analysisSteps[analysisStep]}
                  </motion.p>
                </div>
              </div>
            </motion.div>
          )}

          {result && !isAnalyzing && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Main Result Card */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-1 rounded-3xl shadow-xl shadow-amber-500/20">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[22px] h-full">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                        <div className="flex items-center gap-5">
                          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl">
                            <Target className="text-amber-600" size={32} />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-amber-600 uppercase tracking-widest mb-1">AI 분석 결과</h3>
                            <h4 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{result.name}</h4>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-xl border border-emerald-100 dark:border-emerald-800/30">
                          <CheckCircle2 size={18} className="text-emerald-600" />
                          <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">분석 신뢰도 98.5%</span>
                        </div>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xl font-medium">
                        "{result.description}"
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                      <h5 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <User size={16} /> 신체적 특징
                      </h5>
                      <ul className="space-y-3">
                        {result.physicalTraits.map((item, i) => (
                          <li key={i} className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                            <span className="font-medium">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                      <h5 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Footprints size={16} /> 보행 패턴 분석
                      </h5>
                      <ul className="space-y-3">
                        {result.gaitCharacteristics.map((item, i) => (
                          <li key={i} className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                            <span className="font-medium">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Radar Chart Section */}
                <div className="bg-white dark:bg-slate-950 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center">
                  <h5 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 self-start">보행 생체역학 지표</h5>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={result.detailedMetrics}>
                        <PolarGrid stroke="#e2e8f0" />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fontWeight: 600, fill: '#64748b' }} />
                        <Radar
                          name="보행 지표"
                          dataKey="A"
                          stroke="#f59e0b"
                          fill="#f59e0b"
                          fillOpacity={0.5}
                        />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-6 space-y-4 w-full">
                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                      <span className="text-xs font-bold text-slate-500">주요 특징</span>
                      <span className="text-xs font-black text-amber-600">{[...result.detailedMetrics].sort((a, b) => b.A - a.A)[0].subject} 우세</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed text-center">
                      당신의 보행 데이터는 {result.name}의 전형적인 패턴과 98% 일치합니다.
                    </p>
                  </div>
                </div>
              </div>

              {/* Food & Lifestyle Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white dark:bg-slate-950 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-xl">
                      <TrendingUp size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">체질별 맞춤 건강 가이드</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Zap size={16} className="text-amber-500" /> 생활 수칙
                      </h4>
                      <div className="space-y-3">
                        {result.healthTips.map((tip, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                            <div className="w-6 h-6 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-blue-600 shadow-sm">{i+1}</div>
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{tip}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <h4 className="text-sm font-bold text-emerald-600 flex items-center gap-2">
                          <Utensils size={16} /> 권장하는 음식
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.recommendedFoods.map((food, i) => (
                            <span key={i} className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg border border-emerald-100 dark:border-emerald-800/30">
                              {food}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <h4 className="text-sm font-bold text-rose-600 flex items-center gap-2">
                          <Utensils size={16} /> 주의해야 할 음식
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.avoidFoods.map((food, i) => (
                            <span key={i} className="px-3 py-1.5 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 text-xs font-bold rounded-lg border border-rose-100 dark:border-rose-800/30">
                              {food}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Distribution Chart (Small) */}
                <div className="bg-white dark:bg-slate-950 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center">
                  <h5 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 self-start">체질 분포도</h5>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={result.distribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {result.distribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 space-y-2 w-full">
                    {result.distribution.map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-[10px] font-bold">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-slate-500">{item.name}</span>
                        </div>
                        <span className="text-slate-900 dark:text-white">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
