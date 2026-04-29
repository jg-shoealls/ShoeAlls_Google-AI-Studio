import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceArea, ReferenceLine } from 'recharts';
import { AlertTriangle, Brain, Activity, Footprints, Bone } from 'lucide-react';

type Condition = 'normal' | 'parkinsons' | 'dementia' | 'stroke' | 'musculoskeletal';

interface MonthlyData {
  month: string;
  speed: number; // 보행 속도 (m/s)
  symmetry: number; // 압력 대칭성 (%)
  angularStability: number; // 각속도 안정성 (점수 0-100)
  isAnomaly?: boolean;
}

const generate1YearData = (condition: Condition): MonthlyData[] => {
  const months = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
  
  // Baseline (Normal)
  let speedBase = 1.2;
  let symBase = 95;
  let angBase = 90;

  return months.map((month, index) => {
    // Add some random noise
    const noise = () => (Math.random() - 0.5) * 0.05;
    const noiseInt = () => (Math.random() - 0.5) * 4;

    let speed = speedBase + noise();
    let symmetry = symBase + noiseInt();
    let angularStability = angBase + noiseInt();

    // Apply disease progression over time (starting around month 5)
    const progression = index > 3 ? (index - 3) / 8 : 0; 

    if (condition === 'parkinsons') {
      // Parkinson's: Speed drops steadily, angular stability drops (shuffling/tremor), symmetry stays relatively okay until late
      speed -= progression * 0.4;
      angularStability -= progression * 30;
    } else if (condition === 'dementia') {
      // Dementia: Speed drops, symmetry fluctuates (wandering/irregular), angular stability drops moderately
      speed -= progression * 0.3;
      symmetry -= progression * 15 + noiseInt() * 2; // High variability
      angularStability -= progression * 20;
    } else if (condition === 'stroke') {
      // Stroke (Cerebral Hemorrhage): Sudden drop in symmetry and speed at a specific event (e.g., month 6)
      if (index >= 5) {
        speed -= 0.5;
        symmetry -= 35; // Severe hemiplegia
        angularStability -= 25;
      }
    } else if (condition === 'musculoskeletal') {
      // Musculoskeletal (e.g., severe knee arthritis): Gradual drop in symmetry (pain avoidance) and speed
      speed -= progression * 0.25;
      symmetry -= progression * 25;
      angularStability -= progression * 10;
    }

    // Determine if it's an anomaly based on baseline (first 3 months)
    // Baseline averages: Speed ~1.2, Sym ~95, Ang ~90
    const isAnomaly = speed < 0.9 || symmetry < 80 || angularStability < 75;

    return {
      month,
      speed: Number(speed.toFixed(2)),
      symmetry: Number(symmetry.toFixed(1)),
      angularStability: Number(angularStability.toFixed(1)),
      isAnomaly
    };
  });
};

export default function LongTermAnomalyDetection() {
  const [selectedCondition, setSelectedCondition] = useState<Condition>('parkinsons');
  
  const data = useMemo(() => generate1YearData(selectedCondition), [selectedCondition]);

  // Calculate Baseline (Average of first 3 months)
  const baselineSpeed = (data[0].speed + data[1].speed + data[2].speed) / 3;
  const baselineSym = (data[0].symmetry + data[1].symmetry + data[2].symmetry) / 3;

  // Find first anomaly month
  const firstAnomalyIndex = data.findIndex(d => d.isAnomaly);

  const getConditionInfo = () => {
    switch(selectedCondition) {
      case 'parkinsons': return { title: '파킨슨병 (Parkinson\'s)', icon: <Brain className="text-purple-500" />, desc: '보행 속도의 지속적 감소 및 각속도 안정성 급감 (발끌림, 종종걸음 패턴 감지)' };
      case 'dementia': return { title: '치매/인지장애 (Dementia)', icon: <Brain className="text-amber-500" />, desc: '보행 속도 감소 및 대칭성의 불규칙한 변동 (배회 및 방향 상실 패턴 감지)' };
      case 'stroke': return { title: '뇌출혈/편마비 (Stroke)', icon: <Activity className="text-rose-500" />, desc: '특정 시점 이후 압력 대칭성의 급격한 비대칭화 및 속도 저하 (편마비 패턴 감지)' };
      case 'musculoskeletal': return { title: '근골격계 질환 (Arthritis)', icon: <Bone className="text-orange-500" />, desc: '점진적인 압력 대칭성 붕괴 (통증 회피성 파행 보행 감지)' };
      default: return { title: '정상 보행 (Normal)', icon: <Footprints className="text-emerald-500" />, desc: '1년간 모든 생체역학 지표가 기준선(Baseline) 내에서 안정적으로 유지됨' };
    }
  };

  const info = getConditionInfo();

  return (
    <div className="space-y-6">
      <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-6 md:p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="text-blue-500" />
              1년 장기 보행패턴 이상 감지 알고리즘
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              개인별 초기 3개월 기준선(Baseline) 대비 압력, 속도, 각속도 센서 데이터의 비정상적 변화를 감지하여 질환을 예측합니다.
            </p>
          </div>
          
          <select 
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value as Condition)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          >
            <option value="normal">정상 보행 시뮬레이션</option>
            <option value="parkinsons">파킨슨병 발현 시뮬레이션</option>
            <option value="dementia">치매/인지장애 발현 시뮬레이션</option>
            <option value="stroke">뇌출혈(편마비) 발생 시뮬레이션</option>
            <option value="musculoskeletal">근골격계(관절염) 악화 시뮬레이션</option>
          </select>
        </div>

        {/* Algorithm Insight Card */}
        <div className="bg-blue-50/50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 rounded-2xl p-5 mb-8 flex items-start gap-4">
          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm shrink-0">
            {info.icon}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              알고리즘 분석 결과: {info.title} 의심
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              {info.desc}
            </p>
            {firstAnomalyIndex > -1 && selectedCondition !== 'normal' && (
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 text-xs font-bold rounded-full">
                <AlertTriangle size={14} />
                {data[firstAnomalyIndex].month}부터 비정상(Abnormal) 패턴 감지됨
              </div>
            )}
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Speed & Angular Stability Chart */}
          <div className="h-[300px] w-full">
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 text-center">보행 속도 및 각속도 안정성 변화</h4>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" domain={[0.4, 1.5]} tick={{ fontSize: 12, fill: '#3b82f6' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[40, 100]} tick={{ fontSize: 12, fill: '#8b5cf6' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '4px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                
                {/* Baseline Reference Area */}
                <ReferenceArea yAxisId="left" x1="1월" x2="3월" fill="#3b82f6" fillOpacity={0.05} />
                <ReferenceLine yAxisId="left" y={baselineSpeed} stroke="#3b82f6" strokeDasharray="3 3" opacity={0.5} />
                
                {firstAnomalyIndex > -1 && selectedCondition !== 'normal' && (
                  <ReferenceLine x={data[firstAnomalyIndex].month} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'top', value: '이상 감지', fill: '#ef4444', fontSize: 10, fontWeight: 'bold' }} />
                )}

                <Line yAxisId="left" type="monotone" dataKey="speed" name="보행 속도 (m/s)" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line yAxisId="right" type="monotone" dataKey="angularStability" name="각속도 안정성 (점수)" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Pressure Symmetry Chart */}
          <div className="h-[300px] w-full">
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 text-center">좌우 압력 대칭성 변화</h4>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[40, 100]} tick={{ fontSize: 12, fill: '#10b981' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '4px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                
                {/* Baseline Reference Area */}
                <ReferenceArea x1="1월" x2="3월" fill="#10b981" fillOpacity={0.05} />
                <ReferenceLine y={baselineSym} stroke="#10b981" strokeDasharray="3 3" opacity={0.5} />

                {firstAnomalyIndex > -1 && selectedCondition !== 'normal' && (
                  <ReferenceLine x={data[firstAnomalyIndex].month} stroke="#ef4444" strokeDasharray="3 3" />
                )}

                <Line type="monotone" dataKey="symmetry" name="압력 대칭성 (%)" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

        </div>
      </div>
    </div>
  );
}
