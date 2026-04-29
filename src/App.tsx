import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  ChevronRight, 
  Heart, 
  History, 
  Info, 
  LayoutDashboard, 
  Settings, 
  User, 
  Zap,
  TrendingUp,
  TrendingDown,
  Brain,
  Footprints,
  ShieldAlert,
  RefreshCw,
  Smartphone,
  CheckCircle,
  AlertOctagon,
  X,
  BellRing,
  MapPin,
  Phone,
  Edit2,
  Camera,
  Calendar,
  Ruler,
  Weight,
  Bluetooth,
  BluetoothConnected,
  BluetoothSearching,
  Bell,
  Battery,
  Download,
  Moon,
  Sun,
  Users,
  Gamepad2,
  FileText,
  Type,
  Siren,
  Search,
  MessageSquare,
  ShieldCheck,
  Award,
  Coins,
  Building,
  Plus,
  Dumbbell,
  PlayCircle,
  Clock,
  CheckCircle2,
  Headphones,
  Play,
  Pause,
  Square,
  Volume2,
  Settings2,
  CreditCard,
  Watch,
  Stethoscope,
  HeartPulse,
  Crown,
  Sparkles
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Cell,
  ComposedChart,
  Legend
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type as GenAIType } from "@google/genai";
import { cn } from './lib/utils';
import Visualizer from './components/Visualizer';
import PremiumTab from './components/PremiumTab';
import LongTermAnomalyDetection from './components/LongTermAnomalyDetection';
import SasangAnalysis from './components/SasangAnalysis';
import Insole3D from './components/Insole3D';
import VisionCamera from './components/VisionCamera';

// --- Types ---
interface GaitDataPoint {
  time: number;
  leftPressure: number;
  rightPressure: number;
  acceleration: number;
  balance: number;
}

interface HealthStats {
  steps: number;
  fallRisk: number; // 0-100
  diseaseRisk: number; // 0-100
  symmetry: number; // 0-100
  avgSpeed: number;
}

// --- Mock Data Generator ---
const generateMockGaitData = (length: number): GaitDataPoint[] => {
  return Array.from({ length }, (_, i) => ({
    time: i,
    leftPressure: 40 + Math.sin(i * 0.5) * 20 + Math.random() * 5,
    rightPressure: 40 + Math.cos(i * 0.5) * 18 + Math.random() * 5,
    acceleration: Math.random() * 2 + Math.sin(i * 0.8) * 1,
    balance: 50 + Math.sin(i * 0.2) * 10 + Math.random() * 2,
  }));
};

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active?: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex items-center w-full gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative overflow-hidden",
      active 
        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" 
        : "text-slate-500 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
    )}
  >
    {active && (
      <motion.div 
        layoutId="sidebar-active" 
        className="absolute inset-0 bg-blue-600" 
        initial={false} 
        transition={{ type: "spring", stiffness: 300, damping: 30 }} 
      />
    )}
    <div className="relative z-10 flex items-center gap-3 w-full">
      <Icon size={20} className={cn("transition-transform duration-300", active ? "scale-110" : "group-hover:scale-110")} />
      <span className="font-semibold tracking-tight">{label}</span>
    </div>
  </button>
);

const StatCard = ({ title, value, unit, trend, trendValue, icon: Icon, color }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
  >
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-3 rounded-2xl shadow-sm", color)}>
        <Icon size={24} className="text-white" />
      </div>
      {trend && (
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
          trend === 'up' ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400"
        )}>
          {trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {trendValue}%
        </div>
      )}
    </div>
    <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1 tracking-tight">{title}</h3>
    <div className="flex items-baseline gap-1">
      <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</span>
      <span className="text-slate-400 dark:text-slate-500 text-sm font-medium">{unit}</span>
    </div>
  </motion.div>
);

const RiskIndicator = ({ label, value, color, icon: Icon }: any) => {
  const getStatus = (v: number) => {
    if (v < 30) return { text: 'Low', color: 'text-emerald-600', bg: 'bg-emerald-50' };
    if (v < 70) return { text: 'Moderate', color: 'text-amber-600', bg: 'bg-amber-50' };
    return { text: 'High', color: 'text-rose-600', bg: 'bg-rose-50' };
  };
  const status = getStatus(value);

  return (
    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl">
      <div className="flex items-center gap-3">
        <div className={cn("p-2 rounded-lg bg-white dark:bg-slate-900 shadow-sm", color)}>
          <Icon size={18} className="text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
          <div className="w-32 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${value}%` }}
              className={cn("h-full", value > 70 ? "bg-rose-500" : value > 30 ? "bg-amber-500" : "bg-emerald-500")}
            />
          </div>
        </div>
      </div>
      <div className={cn("px-3 py-1 rounded-full text-xs font-bold", status.bg, status.color)}>
        {status.text}
      </div>
    </div>
  );
};

const weeklyStepsData = [
  { week: '1주차', steps: 45000 },
  { week: '2주차', steps: 52000 },
  { week: '3주차', steps: 48000 },
  { week: '4주차', steps: 61000 },
];

const longTermTrendData = [
  { month: '1월', strideLength: 65, variability: 2.1 },
  { month: '2월', strideLength: 64, variability: 2.3 },
  { month: '3월', strideLength: 64, variability: 2.2 },
  { month: '4월', strideLength: 62, variability: 2.8 },
  { month: '5월', strideLength: 61, variability: 3.1 },
  { month: '6월', strideLength: 60, variability: 3.5 },
  { month: '7월', strideLength: 58, variability: 4.2 },
  { month: '8월', strideLength: 57, variability: 4.8 },
  { month: '9월', strideLength: 55, variability: 5.5 },
  { month: '10월', strideLength: 52, variability: 6.2 },
  { month: '11월', strideLength: 48, variability: 7.5 },
  { month: '12월', strideLength: 45, variability: 8.9 },
];

const recentActivities = [
  { id: 1, date: '2026-03-31', time: '18:30', duration: '45 min', steps: 4500, distance: '3.2 km', type: '저녁 산책' },
  { id: 2, date: '2026-03-31', time: '08:15', duration: '20 min', steps: 2100, distance: '1.5 km', type: '출근길' },
  { id: 3, date: '2026-03-30', time: '19:00', duration: '60 min', steps: 6200, distance: '4.5 km', type: '공원 걷기' },
  { id: 4, date: '2026-03-29', time: '10:00', duration: '120 min', steps: 11000, distance: '8.0 km', type: '주말 등산' },
];

const alertHistory = [
  { id: 1, date: '2026-03-31', time: '18:45', type: 'warning', message: '우측 발 족저압 비대칭성 경고 (42%)' },
  { id: 2, date: '2026-03-31', time: '08:20', type: 'info', message: '출근 경로 이탈 알림' },
  { id: 3, date: '2026-03-29', time: '11:30', type: 'danger', message: '무릎 관절 부하 지수 높음 (68)' },
];

const leftFootPressure = [
  [0, 30, 60, 0],
  [20, 80, 90, 40],
  [10, 50, 70, 20],
  [0, 30, 40, 10],
  [0, 20, 20, 0],
  [0, 10, 10, 0],
  [0, 20, 30, 0],
  [10, 40, 50, 10],
  [20, 70, 80, 20],
  [0, 40, 50, 0],
];

const rightFootPressure = [
  [0, 20, 10, 0],
  [10, 40, 30, 10],
  [10, 30, 20, 10],
  [0, 20, 10, 0],
  [0, 10, 10, 0],
  [0, 10, 10, 0],
  [0, 20, 10, 0],
  [10, 30, 20, 10],
  [10, 40, 30, 10],
  [0, 20, 10, 0],
];

const PlantarHeatmap = ({ data, label }: { data: number[][], label: string }) => {
  return (
    <div className="flex flex-col items-center">
      <div className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">{label}</div>
      <div className="grid grid-cols-4 gap-1 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800" style={{ width: '140px', height: '280px', borderRadius: '40% 40% 20% 20% / 60% 60% 30% 30%' }}>
        {data.map((row, i) => 
          row.map((val, j) => {
            let colorClass = 'bg-slate-100 dark:bg-slate-800';
            if (val > 80) colorClass = 'bg-rose-500';
            else if (val > 60) colorClass = 'bg-orange-400';
            else if (val > 40) colorClass = 'bg-amber-300';
            else if (val > 20) colorClass = 'bg-emerald-300';
            else if (val > 0) colorClass = 'bg-blue-300';

            return (
              <motion.div 
                key={`${i}-${j}`} 
                className={cn("w-full h-full rounded-full opacity-80", colorClass)}
                initial={{ scale: 0.5 }}
                animate={{ scale: val > 0 ? 0.5 + (val/200) : 1 }}
                transition={{ duration: 0.5 }}
              />
            )
          })
        )}
      </div>
    </div>
  );
};

const ToggleSetting = ({ label, description, checked, onChange }: { label: string, description: string, checked: boolean, onChange: (val: boolean) => void }) => (
  <div className="flex items-center justify-between">
    <div>
      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{label}</h4>
      <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
    </div>
    <label className="relative inline-flex items-center cursor-pointer">
      <input 
        type="checkbox" 
        className="sr-only peer" 
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-slate-900 after:border-slate-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
    </label>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCoachingActive, setIsCoachingActive] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState('준비가 완료되었습니다. 힘차게 걸어보세요!');
  const [userName, setUserName] = useState('김정규');
  const [userBirthYear, setUserBirthYear] = useState('1952');
  const [userHeight, setUserHeight] = useState('168');
  const [userWeight, setUserWeight] = useState('65');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [gaitData, setGaitData] = useState<GaitDataPoint[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [calibrationState, setCalibrationState] = useState<'idle' | 'step1' | 'step2' | 'step3' | 'success'>('idle');
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  
  // Bluetooth Connection State
  const [insoleStatus, setInsoleStatus] = useState<'disconnected' | 'scanning' | 'connected'>('disconnected');
  const [smartwatchStatus, setSmartwatchStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [liveMetrics, setLiveMetrics] = useState({ steps: 8432, cadence: 0, pressureL: 0, pressureR: 0 });
  
  // Location & Commute Settings
  const [homeAddress, setHomeAddress] = useState('서울특별시 강남구 테헤란로 123');
  const [workAddress, setWorkAddress] = useState('서울특별시 서초구 서초대로 456');
  const [commuteStartTime, setCommuteStartTime] = useState('08:00');
  const [commuteEndTime, setCommuteEndTime] = useState('19:00');
  const [enableDeviationAlert, setEnableDeviationAlert] = useState(true);

  // Emergency Contact
  const [emergencyName, setEmergencyName] = useState('보호자');
  const [emergencyPhone, setEmergencyPhone] = useState('010-1234-5678');
  const [contact119, setContact119] = useState(true);

  // Notifications
  const [pushNotifications, setPushNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [batteryAlert, setBatteryAlert] = useState(true);
  const [goalAlert, setGoalAlert] = useState(true);

  // Health Data Sync
  const [syncAppleHealth, setSyncAppleHealth] = useState(false);
  const [syncSamsungHealth, setSyncSamsungHealth] = useState(true);

  // Device Management
  const [batterySaveMode, setBatterySaveMode] = useState(false);

  // Preferences
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isLargeText, setIsLargeText] = useState(false);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');

  // SOS State
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(5);
  const [sosSent, setSosSent] = useState(false);

  // Training State
  const [trainingScore, setTrainingScore] = useState(0);
  const [trainingActive, setTrainingActive] = useState(false);
  const [copPosition, setCopPosition] = useState({ x: 50, y: 50 });
  const [targetPosition, setTargetPosition] = useState({ x: 50, y: 50 });

  // Family Care State
  const [familyMembers, setFamilyMembers] = useState([
    { id: 1, name: '김영희', relationship: '어머니', age: 72, phone: '010-1111-2222', status: 'active', steps: 4250, balance: 85, fallRisk: '안전', lastSync: '방금 전' },
    { id: 2, name: '이철수', relationship: '아버지', age: 75, phone: '010-3333-4444', status: 'warning', steps: 1200, balance: 60, fallRisk: '주의', lastSync: '3시간 전' },
  ]);
  const [showAddFamilyModal, setShowAddFamilyModal] = useState(false);
  const [newFamilyData, setNewFamilyData] = useState({ name: '', relationship: '', age: '', phone: '' });

  const handleAddFamily = () => {
    if (newFamilyData.name && newFamilyData.relationship) {
      setFamilyMembers(prev => [...prev, {
        id: Date.now(),
        name: newFamilyData.name,
        relationship: newFamilyData.relationship,
        age: parseInt(newFamilyData.age) || 0,
        phone: newFamilyData.phone,
        status: 'active',
        steps: 0,
        balance: 100,
        fallRisk: '안전',
        lastSync: '방금 전'
      }]);
      setShowAddFamilyModal(false);
      setNewFamilyData({ name: '', relationship: '', age: '', phone: '' });
      setNotifications(prev => [...prev, {
        id: Date.now(),
        title: "가족 추가 완료",
        message: `${newFamilyData.name}님이 모니터링 대상으로 추가되었습니다.`,
        type: "info"
      }]);
    }
  };

  // Medical Dashboard State
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [patientSearchQuery, setPatientSearchQuery] = useState('');
  const [patientFilter, setPatientFilter] = useState<'all' | 'warning'>('all');
  const [isAnalyzingPatient, setIsAnalyzingPatient] = useState(false);
  const [patientAIReport, setPatientAIReport] = useState<any | null>(null);

  useEffect(() => {
    setPatientAIReport(null);
  }, [selectedPatient]);

  const generatePatientReport = async (patient: any) => {
    setIsAnalyzingPatient(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `환자 이름: ${patient.name}, 나이: ${patient.age}세.
      현재 상태: ${patient.status === 'stable' ? '안정' : patient.status === 'warning' ? '주의' : '위험'}.
      낙상 위험도: ${patient.fallRisk}%.
      최근 7일 낙상 위험도 추이: ${patient.trend.join(', ')}.
      기존 의심 질환: ${patient.diseaseRisk}.
      
      위 데이터를 바탕으로 이 환자의 보행 및 균형 상태를 분석하고, 향후 발생할 수 있는 주요 질환(관절염, 파킨슨병, 뇌졸중, 근감소증 등)의 위험도를 예측해주세요.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: GenAIType.OBJECT,
            properties: {
              summary: { type: GenAIType.STRING, description: "환자 상태에 대한 1~2문장 요약" },
              predictedDiseases: {
                type: GenAIType.ARRAY,
                items: {
                  type: GenAIType.OBJECT,
                  properties: {
                    name: { type: GenAIType.STRING, description: "질환명" },
                    riskLevel: { type: GenAIType.STRING, description: "위험도 (High, Medium, Low 중 하나)" },
                    reason: { type: GenAIType.STRING, description: "예측 이유" }
                  },
                  required: ["name", "riskLevel", "reason"]
                }
              },
              recommendations: {
                type: GenAIType.ARRAY,
                items: { type: GenAIType.STRING },
                description: "의료진을 위한 구체적인 모니터링 조언 및 예방 조치 (3~4개)"
              }
            },
            required: ["summary", "predictedDiseases", "recommendations"]
          }
        }
      });
      
      const reportData = JSON.parse(response.text || "{}");
      setPatientAIReport(reportData);
    } catch (error) {
      console.error("Patient AI Analysis failed:", error);
      setPatientAIReport(null);
    } finally {
      setIsAnalyzingPatient(false);
    }
  };

  const patients = [
    { id: 1, name: '김정규', age: 75, status: 'stable', fallRisk: 24, lastSync: '10분 전', phone: '010-1111-2222', diseaseRisk: '관절염 (경증)', battery: 78, trend: [20, 22, 25, 23, 24, 26, 24] },
    { id: 2, name: '이순자', age: 82, status: 'warning', fallRisk: 68, lastSync: '2시간 전', phone: '010-3333-4444', diseaseRisk: '파킨슨 의심', battery: 45, trend: [50, 55, 60, 65, 62, 66, 68] },
    { id: 3, name: '박영호', age: 78, status: 'critical', fallRisk: 85, lastSync: '1분 전', phone: '010-5555-6666', diseaseRisk: '낙상 고위험군', battery: 15, trend: [70, 75, 72, 80, 82, 84, 85] },
    { id: 4, name: '최민희', age: 71, status: 'stable', fallRisk: 15, lastSync: '5분 전', phone: '010-7777-8888', diseaseRisk: '정상', battery: 92, trend: [15, 14, 16, 15, 13, 15, 15] },
    { id: 5, name: '정동환', age: 79, status: 'warning', fallRisk: 55, lastSync: '30분 전', phone: '010-9999-0000', diseaseRisk: '근감소증', battery: 60, trend: [40, 45, 48, 50, 52, 54, 55] },
  ];

  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.includes(patientSearchQuery);
    const matchesFilter = patientFilter === 'all' ? true : (p.status === 'warning' || p.status === 'critical');
    return matchesSearch && matchesFilter;
  });

  // Apply theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Apply large text mode to document
  useEffect(() => {
    if (isLargeText) {
      document.documentElement.style.fontSize = '115%'; // Increase base font size by 15%
    } else {
      document.documentElement.style.fontSize = '100%';
    }
  }, [isLargeText]);

  // SOS Logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showSOSModal && sosCountdown > 0 && !sosSent) {
      timer = setTimeout(() => setSosCountdown(c => c - 1), 1000);
    } else if (showSOSModal && sosCountdown === 0 && !sosSent) {
      setSosSent(true);
      // Simulate sending SMS
      setTimeout(() => {
        setShowSOSModal(false);
        setSosCountdown(5);
        setSosSent(false);
        const contactMessage = contact119 ? `${emergencyName}님 및 119` : `${emergencyName}님`;
        setNotifications(prev => [...prev, {
          id: Date.now(),
          title: "SOS 발송 완료",
          message: `${contactMessage}에게 긴급 구조 요청 및 위치 정보를 전송했습니다.`,
          type: "critical"
        }]);
      }, 2000);
    }
    return () => clearTimeout(timer);
  }, [showSOSModal, sosCountdown, sosSent]);

  const triggerSOS = () => {
    setShowSOSModal(true);
    setSosCountdown(5);
    setSosSent(false);
  };

  // Training Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (trainingActive) {
      interval = setInterval(() => {
        // Move COP randomly based on "live" data
        setCopPosition({
          x: 40 + Math.random() * 20,
          y: 40 + Math.random() * 20
        });
        
        // Check if COP is close to target
        const dist = Math.sqrt(Math.pow(copPosition.x - targetPosition.x, 2) + Math.pow(copPosition.y - targetPosition.y, 2));
        if (dist < 15) {
          setTrainingScore(s => s + 10);
          setTargetPosition({
            x: 20 + Math.random() * 60,
            y: 20 + Math.random() * 60
          });
        }
      }, 500);
    }
    return () => clearInterval(interval);
  }, [trainingActive, copPosition, targetPosition]);

  // AI Alert Notifications
  const [notifications, setNotifications] = useState<{id: number, title: string, message: string, type: 'warning' | 'critical' | 'info'}[]>([]);
  const [isScanningRisk, setIsScanningRisk] = useState(false);

  const removeNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Profile Image Upload Handler
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Bluetooth Connection Handler
  const handleConnectInsole = () => {
    setInsoleStatus('scanning');
    setTimeout(() => {
      setInsoleStatus('connected');
    }, 2500); // Simulate 2.5s connection time
  };

  const handleConnectSmartwatch = () => {
    setSmartwatchStatus('connecting');
    setTimeout(() => {
      setSmartwatchStatus('connected');
    }, 2000);
  };

  // Live Data Simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (insoleStatus === 'connected') {
      interval = setInterval(() => {
        setLiveMetrics(prev => ({
          steps: prev.steps + Math.floor(Math.random() * 3), // 0~2 steps per second
          cadence: 100 + Math.floor(Math.random() * 20), // 100~120 spm
          pressureL: 30 + Math.floor(Math.random() * 40), // 30~70%
          pressureR: 30 + Math.floor(Math.random() * 40), // 30~70%
        }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [insoleStatus]);

  // Simulate real-time background AI detection
  useEffect(() => {
    const timer = setTimeout(() => {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        title: "주간 보행 분석 리포트",
        message: "이번 주 평균 보폭이 지난주 대비 5% 감소했습니다. 상세 리포트를 확인하고 맞춤형 스트레칭을 진행해보세요.",
        type: "info"
      }]);
    }, 15000); // Trigger after 15 seconds

    return () => clearTimeout(timer);
  }, []);

  // Simulate Location Deviation Alert
  useEffect(() => {
    if (enableDeviationAlert) {
      const timer = setTimeout(() => {
        setNotifications(prev => [...prev, {
          id: Date.now() + 1,
          title: "경로 이탈 알림",
          message: `현재 출퇴근 시간(${commuteStartTime} ~ ${commuteEndTime}) 중 등록된 집/회사 경로를 이탈했습니다. 안전을 확인해주세요.`,
          type: "critical"
        }]);
      }, 20000); // Trigger after 20 seconds
      
      return () => clearTimeout(timer);
    }
  }, [enableDeviationAlert, commuteStartTime, commuteEndTime]);

  const [detailedDiseaseReport, setDetailedDiseaseReport] = useState<any | null>(null);
  const [showDetailedReport, setShowDetailedReport] = useState(false);

  const scanDiseaseRisk = async () => {
    setIsScanningRisk(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `다음 노인 보행 데이터를 바탕으로 가장 위험이 높은 질병을 예측하고 상세한 분석 리포트를 작성해주세요.
        데이터: 걸음수 8432, 낙상위험 24%, 대칭성 92%, 우측 무릎 부하 15% 증가, 유각기 비대칭성 감지.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: GenAIType.OBJECT,
            properties: {
              primaryDisease: { type: GenAIType.STRING, description: "가장 의심되는 질환명" },
              riskLevel: { type: GenAIType.STRING, description: "위험도 (High, Medium, Low 중 하나)" },
              evidence: {
                type: GenAIType.ARRAY,
                items: { type: GenAIType.STRING },
                description: "해당 질환을 의심하는 데이터 기반 이유 (2~3개)"
              },
              actionItems: {
                type: GenAIType.ARRAY,
                items: { type: GenAIType.STRING },
                description: "권장되는 예방 및 조치 사항 (2~3개)"
              }
            },
            required: ["primaryDisease", "riskLevel", "evidence", "actionItems"]
          }
        }
      });
      
      const reportData = JSON.parse(response.text || "{}");
      setDetailedDiseaseReport(reportData);
      
      setNotifications(prev => [...prev, {
        id: Date.now(),
        title: "AI 질환 예측 완료",
        message: "정밀 분석 리포트가 생성되었습니다. 대시보드에서 확인하세요.",
        type: "warning"
      }]);
    } catch (error) {
      console.error("Risk scan failed:", error);
      setNotifications(prev => [...prev, {
        id: Date.now(),
        title: "AI 분석 오류",
        message: "위험도 분석 서버에 연결할 수 없습니다.",
        type: "warning"
      }]);
    } finally {
      setIsScanningRisk(false);
    }
  };

  const startCalibration = () => {
    if (calibrationState !== 'idle') return;
    setCalibrationState('step1');
    setCalibrationProgress(0);
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += 1;
      setCalibrationProgress(progress);
      
      if (progress === 33) setCalibrationState('step2');
      if (progress === 66) setCalibrationState('step3');
      if (progress >= 100) {
        clearInterval(interval);
        setCalibrationState('success');
        setTimeout(() => {
          setCalibrationState('idle');
          setCalibrationProgress(0);
        }, 3000);
      }
    }, 100);
  };

  useEffect(() => {
    setGaitData(generateMockGaitData(30));
    const interval = setInterval(() => {
      setGaitData(prev => {
        const next = [...prev.slice(1), {
          time: prev[prev.length - 1].time + 1,
          leftPressure: 40 + Math.sin((prev[prev.length - 1].time + 1) * 0.5) * 20 + Math.random() * 5,
          rightPressure: 40 + Math.cos((prev[prev.length - 1].time + 1) * 0.5) * 18 + Math.random() * 5,
          acceleration: Math.random() * 2 + Math.sin((prev[prev.length - 1].time + 1) * 0.8) * 1,
          balance: 50 + Math.sin((prev[prev.length - 1].time + 1) * 0.2) * 10 + Math.random() * 2,
        }];
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Voice Coaching Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isCoachingActive) {
      const speak = (text: string) => {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel(); // Cancel any ongoing speech
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = 'ko-KR';
          utterance.rate = 1.0;
          utterance.pitch = 1.1;
          window.speechSynthesis.speak(utterance);
        }
      };

      const initialMessage = "실시간 보행 코칭을 시작합니다. 허리를 펴고 가볍게 걸어보세요.";
      setCurrentFeedback(initialMessage);
      speak(initialMessage);

      const feedbacks = [
        "오른쪽 발에 힘이 너무 들어갑니다. 무게중심을 중앙으로 이동해보세요.",
        "현재 페이스가 아주 좋습니다. 계속 유지하세요.",
        "시선은 정면을 향하고, 어깨에 힘을 빼보세요.",
        "보폭이 조금 좁아졌습니다. 보폭을 조금 더 넓혀보세요.",
        "양발의 균형이 아주 좋습니다. 훌륭해요!"
      ];

      let index = 0;
      interval = setInterval(() => {
        const nextFeedback = feedbacks[index % feedbacks.length];
        setCurrentFeedback(nextFeedback);
        speak(nextFeedback);
        index++;
      }, 10000); // 10 seconds for demo purposes
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    return () => {
      clearInterval(interval);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isCoachingActive]);

  const getAIInsight = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `다음 노인 보행 데이터를 분석해주세요: 
        걸음수: 8,432, 낙상위험: 24%, 대칭성: 92%, 평균속도: 0.72 m/s.
        사용자는 75세 남성입니다. 짧고 격려가 되는 건강 인사이트와 실천 가능한 조언 1가지를 한국어로 작성해주세요.
        3문장 이내로 작성하세요.`,
      });
      setAiInsight(response.text || "분석이 완료되었습니다. 현재의 안정적인 걸음을 유지하세요!");
    } catch (error) {
      console.error("AI Analysis failed:", error);
      setAiInsight("AI 서버에 연결할 수 없습니다. 수집된 데이터에 따르면 오늘의 보행 대칭성은 매우 우수합니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50/50 dark:bg-slate-950 font-sans text-slate-900 dark:text-white overflow-hidden relative">
      
      {/* Animated Background Gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div 
          className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-400/20 dark:bg-blue-600/10 blur-[120px]"
          animate={{ 
            x: [0, 100, 0], 
            y: [0, 50, 0], 
            scale: [1, 1.1, 1] 
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute top-[20%] -right-[10%] w-[40%] h-[60%] rounded-full bg-emerald-400/20 dark:bg-emerald-600/10 blur-[120px]"
          animate={{ 
            x: [0, -80, 0], 
            y: [0, 80, 0], 
            scale: [1, 1.2, 1] 
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
        <motion.div 
          className="absolute -bottom-[20%] left-[20%] w-[60%] h-[50%] rounded-full bg-indigo-400/20 dark:bg-indigo-600/10 blur-[120px]"
          animate={{ 
            x: [0, 50, 0], 
            y: [0, -50, 0], 
            scale: [1, 1.1, 1] 
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      {/* Floating AI Notifications */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3">
        <AnimatePresence>
          {notifications.map(note => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={`p-4 rounded-2xl shadow-xl border w-80 relative overflow-hidden backdrop-blur-sm ${
                note.type === 'critical' ? 'bg-rose-50/95 border-rose-200' : 
                note.type === 'warning' ? 'bg-amber-50/95 border-amber-200' : 
                'bg-blue-50/95 border-blue-200'
              }`}
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                note.type === 'critical' ? 'bg-rose-500' : 
                note.type === 'warning' ? 'bg-amber-500' : 
                'bg-blue-500'
              }`} />
              <div className="flex justify-between items-start mb-1 pl-2">
                <div className="flex items-center gap-2">
                  {note.type === 'critical' ? <AlertOctagon size={18} className="text-rose-600" /> : 
                   note.type === 'warning' ? <AlertTriangle size={18} className="text-amber-600" /> :
                   <Info size={18} className="text-blue-600" />}
                  <h4 className={`font-bold ${
                    note.type === 'critical' ? 'text-rose-900' : 
                    note.type === 'warning' ? 'text-amber-900' : 
                    'text-blue-900'
                  }`}>{note.title}</h4>
                </div>
                <button onClick={() => removeNotification(note.id)} className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:text-slate-300 transition-colors">
                  <X size={16} />
                </button>
              </div>
              <p className={`text-sm mt-2 pl-2 leading-relaxed ${
                note.type === 'critical' ? 'text-rose-700' : 
                note.type === 'warning' ? 'text-amber-800' : 
                'text-blue-800'
              }`}>
                {note.message}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Sidebar */}
      <aside className="hidden md:flex w-72 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border-r border-slate-200/60 dark:border-slate-800/60 flex-col p-6 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 transition-colors duration-300">
        <div className="flex flex-col items-center justify-center mb-10 px-2 pt-4">
          <div className="p-3 bg-blue-600 dark:bg-blue-600/20 rounded-[28px] shadow-xl shadow-blue-500/10 dark:shadow-none mb-4 border border-blue-500/20">
            <img 
              src="https://shoealls.com/upload/site/20241030133113_d9feb5cb.png" 
              alt="슈올즈 로고" 
              className="h-12 w-12 object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            슈올즈 <span className="text-blue-600">AI</span>
          </h1>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pb-4">
          {/* 일상 헬스케어 플랫폼 */}
          <div className="mt-2 mb-1 px-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            일상 헬스케어 플랫폼
          </div>
          <SidebarItem 
            icon={LayoutDashboard} 
            label="대시보드" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={History} 
            label="활동 기록" 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')} 
          />
          <SidebarItem 
            icon={Gamepad2} 
            label="보행 교정 훈련" 
            active={activeTab === 'training'} 
            onClick={() => setActiveTab('training')} 
          />
          <SidebarItem 
            icon={Dumbbell} 
            label="맞춤형 교정 운동" 
            active={activeTab === 'rehab'} 
            onClick={() => setActiveTab('rehab')} 
          />
          <SidebarItem 
            icon={Headphones} 
            label="실시간 음성 코치" 
            active={activeTab === 'coach'} 
            onClick={() => setActiveTab('coach')} 
          />
          <SidebarItem 
            icon={Camera} 
            label="비전 AI 카메라" 
            active={activeTab === 'vision'} 
            onClick={() => setActiveTab('vision')} 
          />
          <SidebarItem 
            icon={HeartPulse} 
            label="가족 케어" 
            active={activeTab === 'family'} 
            onClick={() => setActiveTab('family')} 
          />
          <SidebarItem 
            icon={Award} 
            label="보험 및 리워드" 
            active={activeTab === 'insurance'} 
            onClick={() => setActiveTab('insurance')} 
          />

          {/* AI 질환 예측 솔루션 */}
          <div className="mt-6 mb-1 px-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            AI 질환 예측 솔루션
          </div>
          <SidebarItem 
            icon={Activity} 
            label="생체역학 데이터 분석" 
            active={activeTab === 'analysis'} 
            onClick={() => setActiveTab('analysis')} 
          />
          <SidebarItem 
            icon={Stethoscope} 
            label="장기 질환 예측" 
            active={activeTab === 'prediction'} 
            onClick={() => setActiveTab('prediction')} 
          />
          <SidebarItem 
            icon={Brain} 
            label="AI 학습 시각화" 
            active={activeTab === 'visualizer'} 
            onClick={() => setActiveTab('visualizer')} 
          />
          <SidebarItem 
            icon={Sparkles} 
            label="AI 사상체질 분석" 
            active={activeTab === 'sasang'} 
            onClick={() => setActiveTab('sasang')} 
          />
          <SidebarItem 
            icon={Users} 
            label="의료진 연동" 
            active={activeTab === 'medical'} 
            onClick={() => setActiveTab('medical')} 
          />

          {/* 설정 및 구독 */}
          <div className="mt-6 mb-1 px-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            설정 및 구독
          </div>
          <SidebarItem 
            icon={Crown} 
            label="프리미엄 구독" 
            active={activeTab === 'premium'} 
            onClick={() => setActiveTab('premium')} 
          />
          <SidebarItem 
            icon={Settings} 
            label="설정" 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
          />
          <SidebarItem 
            icon={User} 
            label="프로필" 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')} 
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800">
          <SidebarItem 
            icon={Settings} 
            label="설정" 
            active={activeTab === 'settings'}
            onClick={() => setActiveTab('settings')} 
          />
          <div className="mt-6 p-4 bg-rose-50 dark:bg-rose-900/10 rounded-2xl border border-rose-100 dark:border-rose-900/30">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 mb-2">
              <ShieldAlert size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">긴급 연락처</span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mb-0.5">{emergencyName}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{emergencyPhone}</p>
            {contact119 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 rounded-md mt-2 w-fit">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></div>
                <span className="text-[10px] font-bold">119 동시 호출 알림 켜짐</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 md:pb-0">
        <header className="sticky top-0 z-30 flex justify-between items-center px-4 md:px-10 py-4 md:py-6 bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50 mb-6 md:mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <h2 className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
              {activeTab === 'dashboard' ? `안녕하세요, ${userName}님` : 
               activeTab === 'analysis' ? '생체역학 데이터 분석' : 
               activeTab === 'prediction' ? '장기 질환 예측' : 
               activeTab === 'history' ? '활동 기록' : 
               activeTab === 'training' ? '보행 교정 훈련' :
               activeTab === 'rehab' ? '맞춤형 교정 운동' :
               activeTab === 'coach' ? '실시간 음성 코치' :
               activeTab === 'vision' ? '비전 AI 카메라' :
               activeTab === 'medical' ? '의료진 연동' :
               activeTab === 'family' ? '가족 케어' : 
               activeTab === 'sasang' ? 'AI 사상체질 분석' :
               activeTab === 'visualizer' ? 'AI 학습 시각화' :
               activeTab === 'insurance' ? '보험 및 리워드' :
               activeTab === 'premium' ? '프리미엄 구독' :
               activeTab === 'settings' ? '설정' : '내 프로필'}
            </h2>
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-2 font-medium">
              {activeTab === 'dashboard' ? '오늘의 건강 상태는 매우 안정적입니다.' : 
               activeTab === 'settings' ? '기기 및 앱 환경설정을 관리하세요.' :
               activeTab === 'training' ? '게임처럼 재미있게 보행 균형을 맞춰보세요.' :
               activeTab === 'rehab' ? 'AI 분석 결과를 바탕으로 집에서 할 수 있는 맞춤형 스트레칭과 운동을 추천합니다.' :
               activeTab === 'coach' ? '이어폰을 끼고 걸으면 AI가 실시간으로 보행 자세를 분석하고 교정해 드립니다.' :
               activeTab === 'vision' ? '카메라를 통해 사용자의 움직임과 자세를 실시간으로 분석합니다.' :
               activeTab === 'medical' ? '환자들의 실시간 상태를 모니터링합니다.' :
               activeTab === 'family' ? '사랑하는 가족의 건강 상태와 활동량을 원격으로 확인하세요.' : 
               activeTab === 'sasang' ? '보행 패턴을 통해 한의학적 사상체질을 분석하고 맞춤형 건강 관리를 제안합니다.' :
               activeTab === 'visualizer' ? '인공지능 모델이 데이터를 학습하고 분류하는 과정을 실시간으로 확인하세요.' :
               activeTab === 'insurance' ? '건강 데이터로 보험료를 할인받고 간편하게 청구하세요.' :
               activeTab === 'premium' ? '더욱 정밀한 AI 분석과 실시간 모니터링 기능을 이용해보세요.' :
               activeTab === 'prediction' ? '1년간의 장기 보행 데이터를 분석하여 특정 질환의 발현 가능성을 예측합니다.' :
               '스마트 인솔(깔창) 센서에서 수집된 상세 데이터입니다.'}
            </p>
          </motion.div>
          <div className="flex items-center gap-2 md:gap-4">
            <button className="p-2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:text-slate-300 transition-colors hidden md:block">
              <Info size={20} />
            </button>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={20} className="text-slate-400 dark:text-slate-500" />
              )}
            </div>
          </div>
        </header>

        <div className="px-4 md:px-10 pb-10">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-8"
            >
              {/* Bluetooth Connection Status */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className={`p-3.5 rounded-2xl flex-shrink-0 shadow-sm ${
                      insoleStatus === 'connected' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 
                      insoleStatus === 'scanning' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 animate-pulse' : 
                      'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                    }`}>
                      {insoleStatus === 'connected' ? <BluetoothConnected size={24} /> : 
                       insoleStatus === 'scanning' ? <BluetoothSearching size={24} /> : 
                       <Bluetooth size={24} />}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white tracking-tight text-lg">슈올즈 스마트 인솔</h3>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                        {insoleStatus === 'connected' ? '연결됨 - 실시간 데이터 수신 중' : 
                         insoleStatus === 'scanning' ? '기기 찾는 중...' : 
                         '연결이 끊어졌습니다'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    <button 
                      onClick={triggerSOS}
                      className="px-6 py-3 rounded-xl font-bold transition-colors bg-rose-600 text-white hover:bg-rose-700 shadow-md shadow-rose-200 flex items-center justify-center gap-2 w-full md:w-auto"
                    >
                      <Siren size={20} /> 긴급 SOS
                    </button>
                    <button 
                      onClick={insoleStatus === 'connected' ? () => setInsoleStatus('disconnected') : handleConnectInsole}
                      disabled={insoleStatus === 'scanning'}
                      className={`w-full md:w-auto px-6 py-3 rounded-xl font-bold transition-colors ${
                        insoleStatus === 'connected' ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700' : 
                        insoleStatus === 'scanning' ? 'bg-blue-300 text-white cursor-not-allowed' : 
                        'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200'
                      }`}
                    >
                      {insoleStatus === 'connected' ? '연결 해제' : 
                       insoleStatus === 'scanning' ? '연결 중...' : 
                       '블루투스 연결'}
                    </button>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className={`p-3.5 rounded-2xl flex-shrink-0 shadow-sm ${
                      smartwatchStatus === 'connected' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                      smartwatchStatus === 'connecting' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 animate-pulse' : 
                      'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                    }`}>
                      <Watch size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white tracking-tight text-lg">스마트워치</h3>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                        {smartwatchStatus === 'connected' ? 'Apple Watch Series 9' : 
                         smartwatchStatus === 'connecting' ? '기기 찾는 중...' : 
                         '연결이 끊어졌습니다'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    <button 
                      onClick={smartwatchStatus === 'connected' ? () => setSmartwatchStatus('disconnected') : handleConnectSmartwatch}
                      disabled={smartwatchStatus === 'connecting'}
                      className={`w-full md:w-auto px-6 py-3 rounded-xl font-bold transition-colors ${
                        smartwatchStatus === 'connected' ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700' : 
                        smartwatchStatus === 'connecting' ? 'bg-blue-300 text-white cursor-not-allowed' : 
                        'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-200'
                      }`}
                    >
                      {smartwatchStatus === 'connected' ? '연결 해제' : 
                       smartwatchStatus === 'connecting' ? '연결 중...' : 
                       '워치 연결'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Data Cards (Only show if connected) */}
              {insoleStatus === 'connected' && (
                <motion.div 
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: { staggerChildren: 0.1 }
                    }
                  }}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } } }} className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl text-white shadow-xl shadow-blue-500/20 hover:-translate-y-1 transition-transform duration-300">
                    <div className="flex items-center gap-2 text-blue-100 mb-3">
                      <Footprints size={18} />
                      <span className="font-semibold tracking-tight">실시간 걸음수</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold tracking-tight">{liveMetrics.steps.toLocaleString()}</span>
                      <span className="text-blue-200 font-medium">걸음</span>
                    </div>
                  </motion.div>
                  <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } } }} className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-3">
                      <Activity size={18} />
                      <span className="font-semibold tracking-tight">실시간 케이던스</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold tracking-tight text-slate-900 dark:text-white">{liveMetrics.cadence}</span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">spm</span>
                    </div>
                  </motion.div>
                  <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } } }} className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-4">
                      <Weight size={18} />
                      <span className="font-semibold tracking-tight">실시간 압력 분포</span>
                    </div>
                    <div className="flex justify-between items-end h-12 gap-4">
                      <div className="flex-1 flex flex-col justify-end gap-1">
                        <div className="text-xs text-center text-slate-400 dark:text-slate-500">좌 (L)</div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-md overflow-hidden flex items-end h-full">
                          <div 
                            className="w-full bg-blue-400 transition-all duration-300" 
                            style={{ height: `${liveMetrics.pressureL}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="flex-1 flex flex-col justify-end gap-1">
                        <div className="text-xs text-center text-slate-400 dark:text-slate-500">우 (R)</div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-md overflow-hidden flex items-end h-full">
                          <div 
                            className="w-full bg-indigo-400 transition-all duration-300" 
                            style={{ height: `${liveMetrics.pressureR}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Stats & Charts */}
                <div className="lg:col-span-2 space-y-8">
                  <motion.div 
                    variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                  >
                    <motion.div variants={{ hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300 } } }} >
                      <StatCard 
                        title="보행 동결(FoG) 의심" 
                        value="3" 
                        unit="회" 
                        trend="up" 
                        trendValue="2" 
                        icon={Activity} 
                        color="bg-rose-500" 
                      />
                    </motion.div>
                    <motion.div variants={{ hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300 } } }} >
                      <StatCard 
                        title="보폭 변동성" 
                        value="18.5" 
                        unit="%" 
                        trend="up" 
                        trendValue="4.2" 
                        icon={TrendingDown} 
                        color="bg-orange-500" 
                      />
                    </motion.div>
                    <motion.div variants={{ hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300 } } }} >
                      <StatCard 
                        title="평균 케이던스" 
                        value={insoleStatus === 'connected' ? liveMetrics.cadence.toString() : "85"} 
                        unit="steps/min" 
                        trend="down" 
                        trendValue="5" 
                        icon={Footprints} 
                        color="bg-blue-500" 
                      />
                    </motion.div>
                  </motion.div>

                {/* 3D Insole Visualization */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                  className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-4 md:p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">3D 자세 모니터링</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">스마트 인솔 3차원 축 데이터 실시간 렌더링</p>
                    </div>
                  </div>
                  <div className="h-[400px] md:h-[500px] w-full rounded-2xl overflow-hidden shadow-inner">
                    <Insole3D 
                      isConnected={insoleStatus === 'connected'} 
                      pressureL={liveMetrics.pressureL} 
                      pressureR={liveMetrics.pressureR} 
                    />
                  </div>
                </motion.div>

                {/* Real-time Gait Visualization */}
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">실시간 보행 압력</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">스마트 인솔 센서 실시간 스트리밍</p>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">좌측 (Left)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-rose-500" />
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">우측 (Right)</span>
                      </div>
                    </div>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={gaitData}>
                        <defs>
                          <linearGradient id="colorLeft" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorRight" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="time" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="leftPressure" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorLeft)" 
                          isAnimationActive={false}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="rightPressure" 
                          stroke="#f43f5e" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorRight)" 
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* AI Insights Section */}
                <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-slate-900/20">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2.5 bg-blue-600 rounded-xl shadow-lg shadow-blue-600/30">
                        <Brain size={20} />
                      </div>
                      <h3 className="text-lg font-bold tracking-tight">AI 건강 인사이트</h3>
                    </div>
                    
                    <AnimatePresence mode="wait">
                      {aiInsight ? (
                        <motion.div 
                          key="insight"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-4"
                        >
                          <p className="text-slate-200 leading-relaxed text-lg font-medium">
                            "{aiInsight}"
                          </p>
                          <button 
                            onClick={() => setAiInsight(null)}
                            className="text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                          >
                            분석 초기화 <ChevronRight size={16} />
                          </button>
                        </motion.div>
                      ) : (
                        <motion.div 
                          key="action"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex flex-col items-start gap-4"
                        >
                          <p className="text-slate-400 dark:text-slate-500">오늘의 보행 패턴을 심층 분석하여 피로도나 신경학적 변화의 조기 징후를 감지합니다.</p>
                          <button 
                            onClick={getAIInsight}
                            disabled={isAnalyzing}
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 rounded-xl font-bold transition-all flex items-center gap-2"
                          >
                            {isAnalyzing ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                분석 중...
                              </>
                            ) : (
                              <>내 보행 분석하기</>
                            )}
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -mr-32 -mt-32" />
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl -ml-24 -mb-24" />
                </div>
              </div>

              {/* Right Column: Risk & Alerts */}
              <div className="space-y-8">
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">주요 질환 위험도 예측</h3>
                    <button 
                      onClick={scanDiseaseRisk}
                      disabled={isScanningRisk}
                      className="p-2 bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors disabled:opacity-50"
                      title="AI 정밀 위험도 검사"
                    >
                      {isScanningRisk ? <RefreshCw size={20} className="animate-spin" /> : <ShieldAlert size={20} />}
                    </button>
                  </div>
                  <div className="space-y-4">
                    <RiskIndicator 
                      label="낙상 위험도 (Fall Risk)" 
                      value={24} 
                      color="bg-blue-500" 
                      icon={AlertTriangle} 
                    />
                    <RiskIndicator 
                      label="치매 조기 징후 (Dementia)" 
                      value={12} 
                      color="bg-purple-500" 
                      icon={Brain} 
                    />
                    <RiskIndicator 
                      label="파킨슨병 징후 (Parkinson's)" 
                      value={8} 
                      color="bg-rose-500" 
                      icon={ShieldAlert} 
                    />
                  </div>
                  
                  <div className="mt-8 p-5 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/30">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-2">
                      <Heart size={16} fill="currentColor" />
                      <span className="text-xs font-bold uppercase tracking-wider">Health Tip</span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">이번 주 보행 균형이 5% 향상되었습니다. 아침 걷기 루틴을 계속 유지해 보세요.</p>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">주간 활동량</h3>
                    <select className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border-none rounded-lg px-3 py-1.5 outline-none cursor-pointer">
                      <option>이번 주</option>
                      <option>지난 주</option>
                    </select>
                  </div>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { day: 'M', steps: 6200 },
                        { day: 'T', steps: 7800 },
                        { day: 'W', steps: insoleStatus === 'connected' ? liveMetrics.steps : 8432 },
                        { day: 'T', steps: 5900 },
                        { day: 'F', steps: 7100 },
                        { day: 'S', steps: 9200 },
                        { day: 'S', steps: 4500 },
                      ]}>
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#94a3b8' }} />
                        <Tooltip 
                          cursor={{ fill: '#f8fafc' }}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="steps" radius={[6, 6, 6, 6]}>
                          {Array.from({ length: 7 }).map((_, index) => (
                            <Cell key={`cell-${index}`} fill={index === 2 ? '#3b82f6' : '#e2e8f0'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <button 
                  onClick={() => setShowDetailedReport(true)}
                  className="w-full py-4 bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:shadow-md transition-all duration-300 flex items-center justify-center gap-2"
                >
                  상세 리포트 보기 <ChevronRight size={18} />
                </button>
              </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'prediction' && (
            <motion.div 
              key="prediction"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <LongTermAnomalyDetection />
            </motion.div>
          )}

          {activeTab === 'sasang' && (
            <motion.div 
              key="sasang"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <SasangAnalysis />
            </motion.div>
          )}

          {activeTab === 'analysis' && (
            <motion.div 
              key="analysis"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 tracking-tight">가속도 (9축 IMU)</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={gaitData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="time" hide />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Line type="monotone" dataKey="acceleration" stroke="#8b5cf6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 tracking-tight">균형 및 안정성</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={gaitData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="time" hide />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                        <Line type="monotone" dataKey="balance" stroke="#10b981" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 tracking-tight">보행 주기 분석</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[
                    { label: '입각기 (Stance)', value: '62%', sub: '정상: 60-65%' },
                    { label: '유각기 (Swing)', value: '38%', sub: '정상: 35-40%' },
                    { label: '양발 지지기', value: '12%', sub: '정상: 10-15%' },
                    { label: '케이던스', value: '104', sub: '걸음/분' },
                  ].map((item, i) => (
                    <div key={i} className="p-6 bg-slate-100/50 dark:bg-slate-800/50 rounded-2xl text-center border border-slate-200/50 dark:border-slate-700/50">
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">{item.label}</p>
                      <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{item.value}</p>
                      <p className="text-xs font-medium text-slate-400 dark:text-slate-500 mt-2">{item.sub}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Disease-Specific Indicators (관절염, 뇌졸중 등) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Plantar Pressure Heatmap */}
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-xl shadow-sm">
                      <Footprints size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">족저압 비대칭성 시각화</h3>
                  </div>
                  <div className="flex justify-around items-center py-4">
                    <PlantarHeatmap data={leftFootPressure} label="좌측 (Left)" />
                    <PlantarHeatmap data={rightFootPressure} label="우측 (Right)" />
                  </div>
                  <div className="mt-6 p-5 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/30">
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span className="font-bold text-slate-900 dark:text-white">AI 분석:</span> 우측 발의 족저압이 좌측에 비해 현저히 낮습니다 (비대칭성 42%). 우측 무릎이나 고관절 통증으로 인한 회피 보행(Antalgic gait) 패턴이 의심됩니다.
                    </p>
                  </div>
                </div>

                {/* Disease Prediction Risk Dashboard */}
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 rounded-xl shadow-sm">
                      <Brain size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">파킨슨병(PD) 조기 진단 예측도</h3>
                  </div>
                  
                  <div className="mb-8 p-6 bg-gradient-to-br from-rose-50 to-orange-50 dark:from-rose-900/20 dark:to-orange-900/20 rounded-2xl border border-rose-100 dark:border-rose-800/30 flex items-center justify-between">
                    <div>
                      <h4 className="text-rose-800 dark:text-rose-300 font-bold text-lg mb-1">파킨슨병 발병 위험도</h4>
                      <p className="text-sm text-rose-600/80 dark:text-rose-400/80 font-medium">보행 동결 및 보폭 감소 패턴 감지됨</p>
                    </div>
                    <div className="text-right">
                      <span className="text-4xl font-black text-rose-600 dark:text-rose-400">82%</span>
                      <p className="text-xs font-bold text-rose-500 mt-1 uppercase tracking-wider">고위험군 (High Risk)</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">주요 파킨슨병 보행 지표</h4>
                    <RiskIndicator label="보행 동결 (Freezing of Gait) 빈도" value={75} color="bg-rose-500" icon={Activity} />
                    <RiskIndicator label="보폭 변동성 (Stride Variability)" value={88} color="bg-orange-500" icon={TrendingDown} />
                    <RiskIndicator label="발끌림 (Shuffling) 및 케이던스 저하" value={62} color="bg-amber-500" icon={Footprints} />
                    <RiskIndicator label="자세 불안정성 (Postural Instability)" value={45} color="bg-blue-500" icon={Activity} />
                    
                    <div className="mt-6 p-5 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/60">
                      {detailedDiseaseReport ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-700/60 pb-4">
                            <div className="flex items-center gap-2">
                              <Brain className="text-blue-600 dark:text-blue-400" size={20} />
                              <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">AI 파킨슨병 정밀 분석 결과</span>
                            </div>
                            <button onClick={() => setDetailedDiseaseReport(null)} className="text-sm font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 bg-slate-200/50 dark:bg-slate-800/50 px-4 py-2 rounded-lg transition-colors">닫기</button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
                              <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">진행 단계 예측</h4>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Hoehn & Yahr 2단계</span>
                                <span className="text-sm px-3 py-1.5 rounded-full font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">
                                  전문의 상담 요망
                                </span>
                              </div>
                            </div>

                            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
                              <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-wider">데이터 기반 근거</h4>
                              <ul className="space-y-3">
                                <li className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-3">
                                  <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 shrink-0" />
                                  <span className="leading-relaxed font-medium">최근 2주간 보폭이 평균 15% 감소함</span>
                                </li>
                                <li className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-3">
                                  <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 shrink-0" />
                                  <span className="leading-relaxed font-medium">회전 시 보행 동결(FoG) 패턴 3회 감지</span>
                                </li>
                                <li className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-3">
                                  <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 shrink-0" />
                                  <span className="leading-relaxed font-medium">비대칭적인 발구름(Tremor 연관성) 관찰됨</span>
                                </li>
                              </ul>
                            </div>
                          </div>

                          <div className="bg-blue-50/50 dark:bg-blue-900/10 p-6 rounded-xl border border-blue-100/50 dark:border-blue-800/20">
                            <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-4 uppercase tracking-wider flex items-center gap-2">
                              <Activity size={18} /> 권장 조치 사항
                            </h4>
                            <ul className="space-y-3">
                              <li className="text-sm text-blue-900 dark:text-blue-100 flex items-start gap-3">
                                <CheckCircle size={18} className="text-blue-500 mt-0.5 shrink-0" />
                                <span className="leading-relaxed font-medium">신경과 전문의 진료 예약 및 보행 데이터 리포트 제출</span>
                              </li>
                              <li className="text-sm text-blue-900 dark:text-blue-100 flex items-start gap-3">
                                <CheckCircle size={18} className="text-blue-500 mt-0.5 shrink-0" />
                                <span className="leading-relaxed font-medium">낙상 위험이 높으므로 실내 장애물 제거 및 안전바 설치 권장</span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                          <span className="font-bold text-slate-900 dark:text-white">종합 소견:</span> 보폭 감소, 발끌림, 그리고 간헐적인 보행 동결(FoG) 패턴이 뚜렷하게 관찰됩니다. 이는 <span className="text-rose-600 dark:text-rose-400 font-bold">파킨슨병 초기 증상과 매우 유사</span>합니다. 상단의 버튼을 눌러 AI 정밀 분석을 실행해보세요.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Long-term Trend & Variability Chart */}
              <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                      <Brain className="w-5 h-5 text-purple-500" />
                      장기 보행 추세 및 변동성 분석 (12개월)
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      단순 평균이 아닌, 보폭의 감소 추세와 보행 불안정성(변동성) 증가 추이를 분석하여 질환의 진행을 예측합니다.
                    </p>
                  </div>
                  <div className="text-sm font-bold text-rose-500 bg-rose-50 dark:bg-rose-900/30 px-3 py-1.5 rounded-lg border border-rose-100 dark:border-rose-800/50">
                    주의 요망: 변동성 증가 추세
                  </div>
                </div>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={longTermTrendData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                      <YAxis yAxisId="left" orientation="left" domain={[40, 70]} axisLine={false} tickLine={false} tick={{ fill: '#3b82f6', fontSize: 12 }} label={{ value: '보폭 (cm)', angle: -90, position: 'insideLeft', fill: '#3b82f6', fontSize: 12 }} />
                      <YAxis yAxisId="right" orientation="right" domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fill: '#f43f5e', fontSize: 12 }} label={{ value: '보폭 변동성 (%)', angle: 90, position: 'insideRight', fill: '#f43f5e', fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}
                        itemStyle={{ fontWeight: 'bold' }}
                      />
                      <Legend wrapperStyle={{ paddingTop: '20px' }} />
                      <Bar yAxisId="left" dataKey="strideLength" name="월간 평균 보폭 (cm)" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} opacity={0.8} />
                      <Line yAxisId="right" type="monotone" dataKey="variability" name="보폭 변동성 (불안정성, %)" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: '#f43f5e', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="font-bold text-slate-900 dark:text-white">AI 분석 소견:</span> 지난 1년간 보폭(파란 막대)은 <span className="font-bold text-blue-600 dark:text-blue-400">65cm에서 45cm로 지속적으로 감소</span>하는 추세를 보입니다. 더욱 중요한 것은 보폭 변동성(빨간 선)이 <span className="font-bold text-rose-600 dark:text-rose-400">2.1%에서 8.9%로 급격히 증가</span>했다는 점입니다. 이는 걸음걸이가 매우 불규칙해지고 불안정해졌음을 의미하며, 파킨슨병 진행에 따른 전형적인 보행 패턴 변화일 가능성이 높습니다.
                  </p>
                </div>
              </div>

              {/* Weekly Chart */}
              <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">주차별 걸음 수 기록</h3>
                  <div className="text-sm font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg">총 206,000 걸음</div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyStepsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <Tooltip 
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="steps" radius={[6, 6, 0, 0]} barSize={48}>
                        {weeklyStepsData.map((entry, index) => {
                          const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
                          return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Activities */}
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-xl shadow-sm">
                      <Footprints size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">최근 활동 기록</h3>
                  </div>
                  <div className="space-y-4">
                    {recentActivities.map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between p-4 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all duration-300 cursor-pointer hover:shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-sm border border-slate-100 dark:border-slate-800">
                            <Activity size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{activity.type}</p>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{activity.date} • {activity.time}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-emerald-600 dark:text-emerald-400">{activity.steps.toLocaleString()} 걸음</p>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{activity.distance} • {activity.duration}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="w-full mt-6 py-3.5 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100/50 dark:bg-slate-800/50 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors">
                    모든 활동 보기
                  </button>
                </div>

                {/* Alerts History */}
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 rounded-xl shadow-sm">
                      <BellRing size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">알림 내역</h3>
                  </div>
                  <div className="space-y-4">
                    {alertHistory.map((alert) => (
                      <div key={alert.id} className="flex items-start gap-4 p-4 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-rose-200 dark:hover:border-rose-800/50 transition-all duration-300 cursor-pointer hover:shadow-sm">
                        <div className={cn(
                          "p-2.5 rounded-xl mt-0.5 shadow-sm",
                          alert.type === 'warning' ? "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400" :
                          alert.type === 'danger' ? "bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400" :
                          "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
                        )}>
                          {alert.type === 'warning' ? <AlertTriangle size={18} /> :
                           alert.type === 'danger' ? <AlertOctagon size={18} /> :
                           <Info size={18} />}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{alert.message}</p>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">{alert.date} • {alert.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="w-full mt-6 py-3.5 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100/50 dark:bg-slate-800/50 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors">
                    모든 알림 보기
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'insurance' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">보험 서비스 연계</h2>
                  <p className="text-slate-500 dark:text-slate-400 mt-1">건강 데이터를 활용해 보험료 할인을 받고 간편하게 청구하세요.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Linked Insurances */}
                  <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 tracking-tight">
                        <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-xl shadow-sm">
                          <Building size={20} />
                        </div>
                        연결된 보험
                      </h3>
                      <button className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg transition-colors">추가하기</button>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="p-5 rounded-2xl border-2 border-blue-100 dark:border-blue-800/50 bg-blue-50/50 dark:bg-blue-900/10 flex items-center justify-between hover:shadow-sm transition-all duration-300">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center border border-blue-100 dark:border-blue-800/50">
                            <ShieldCheck size={24} className="text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">데이터 연동 중</span>
                            </div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">시니어 안심 실손의료보험</h4>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">A생명보험 • 매월 25일 갱신</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mb-1">건강 걸음 할인 적용 중</div>
                          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">- 5%</div>
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 bg-white/50 dark:bg-slate-800/50 flex items-center justify-between opacity-70 hover:opacity-100 transition-opacity duration-300">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center border border-slate-200/60 dark:border-slate-600/60">
                            <ShieldCheck size={24} className="text-slate-400 dark:text-slate-500" />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">낙상 케어 특약</h4>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">B손해보험 • 연동 대기 중</p>
                          </div>
                        </div>
                        <button className="px-5 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                          연동하기
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Easy Claim */}
                  <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 tracking-tight">
                        <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-xl shadow-sm">
                          <FileText size={20} />
                        </div>
                        간편 보험 청구
                      </h3>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                      최근 감지된 이상 징후나 낙상 기록을 바탕으로 빠르게 보험금을 청구할 수 있습니다.
                    </p>
                    
                    <div className="space-y-4">
                      <div className="p-5 rounded-2xl border border-rose-100 dark:border-rose-800/30 bg-rose-50/50 dark:bg-rose-900/10 flex items-center justify-between hover:shadow-sm transition-all duration-300">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                            <span className="text-xs font-bold text-rose-600 dark:text-rose-400">낙상 감지 기록</span>
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">2026.03.25</span>
                          </div>
                          <p className="text-base font-bold text-slate-900 dark:text-white tracking-tight">자택 거실 낙상 의심 이벤트</p>
                        </div>
                        <button className="px-5 py-2.5 bg-rose-600 text-white rounded-xl text-sm font-bold hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200 dark:shadow-none">
                          청구하기
                        </button>
                      </div>
                      
                      <div className="p-5 rounded-2xl border border-amber-100 dark:border-amber-800/30 bg-amber-50/50 dark:bg-amber-900/10 flex items-center justify-between hover:shadow-sm transition-all duration-300">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">AI 질환 예측</span>
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">2026.03.20</span>
                          </div>
                          <p className="text-base font-bold text-slate-900 dark:text-white tracking-tight">관절염 악화 의심 (병원 방문 권고)</p>
                        </div>
                        <button className="px-5 py-2.5 bg-amber-600 text-white rounded-xl text-sm font-bold hover:bg-amber-700 transition-colors shadow-sm shadow-amber-200 dark:shadow-none">
                          진료비 청구
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Rewards Card */}
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl text-white shadow-xl shadow-blue-500/20 relative overflow-hidden hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 right-0 p-4 opacity-20">
                      <Award size={120} />
                    </div>
                    <div className="relative z-10">
                      <h3 className="text-blue-100 font-medium mb-2 tracking-tight">나의 건강 리워드</h3>
                      <div className="flex items-baseline gap-2 mb-8">
                        <span className="text-5xl font-black tracking-tight">12,500</span>
                        <span className="text-blue-200 font-bold text-xl">P</span>
                      </div>
                      
                      <div className="space-y-5">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-blue-100 font-medium">이번 달 목표 달성률</span>
                            <span className="font-bold">85%</span>
                          </div>
                          <div className="w-full h-2.5 bg-blue-900/50 rounded-full overflow-hidden">
                            <div className="h-full bg-white rounded-full" style={{ width: '85%' }}></div>
                          </div>
                          <p className="text-xs text-blue-200 mt-3 font-medium leading-relaxed">5일만 더 목표를 달성하면 다음 달 보험료 5% 추가 할인!</p>
                        </div>
                        
                        <button className="w-full py-3.5 bg-white text-blue-700 rounded-xl font-bold hover:bg-blue-50 transition-colors mt-2 flex items-center justify-center gap-2 shadow-sm">
                          <Coins size={18} />
                          포인트로 보험료 납부
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Data Sharing Settings */}
                  <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 tracking-tight">데이터 제공 설정</h3>
                    <div className="space-y-5">
                      <ToggleSetting 
                        label="보행 데이터 제공" 
                        description="걸음 수, 보행 속도 등 기본 데이터 제공 (할인 혜택 적용)" 
                        checked={true} 
                        onChange={() => {}} 
                      />
                      <ToggleSetting 
                        label="AI 분석 결과 제공" 
                        description="질환 예측 및 낙상 위험도 분석 결과 제공 (맞춤형 특약 추천)" 
                        checked={false} 
                        onChange={() => {}} 
                      />
                      <ToggleSetting 
                        label="긴급 상황 자동 알림" 
                        description="낙상 등 긴급 상황 발생 시 보험사 지정 병원으로 자동 연계" 
                        checked={true} 
                        onChange={() => {}} 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Profile Header */}
              <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-blue-500/20 to-indigo-600/20 dark:from-blue-500/10 dark:to-indigo-600/10"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
                  <div className="relative group">
                    <div className="w-28 h-28 bg-slate-100 dark:bg-slate-800 rounded-full border-4 border-white dark:border-slate-900 shadow-md flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-105">
                      {profileImage ? (
                        <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User size={48} className="text-slate-400 dark:text-slate-500" />
                      )}
                    </div>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-1 right-1 p-2.5 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 hover:scale-110 transition-all duration-300"
                    >
                      <Camera size={16} />
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                  </div>
                  <div className="flex-1 text-center md:text-left pt-2">
                    <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 mb-3">
                      {isEditingProfile ? (
                        <input 
                          type="text" 
                          value={userName} 
                          onChange={(e) => setUserName(e.target.value)} 
                          className="text-3xl font-black text-slate-900 dark:text-white border-b-2 border-blue-500 focus:outline-none bg-transparent w-40 text-center md:text-left tracking-tight"
                        />
                      ) : (
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{userName}</h2>
                      )}
                      <span className="px-3 py-1 bg-blue-100/80 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-full w-max mx-auto md:mx-0 shadow-sm">
                        프리미엄 회원
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-5">가입일: 2025년 10월 12일</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-slate-800/50 px-4 py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm">
                        <Calendar size={16} className="text-slate-400 dark:text-slate-500" />
                        {isEditingProfile ? (
                          <div className="flex items-center gap-1">
                            <input 
                              type="number" 
                              value={userBirthYear} 
                              onChange={(e) => setUserBirthYear(e.target.value)} 
                              className="w-16 bg-transparent border-b-2 border-blue-300 dark:border-blue-600 focus:border-blue-500 focus:outline-none text-center font-bold"
                            />
                            <span>년생</span>
                          </div>
                        ) : (
                          <span>{userBirthYear}년생 ({new Date().getFullYear() - parseInt(userBirthYear)}세)</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-slate-800/50 px-4 py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm">
                        <Ruler size={16} className="text-slate-400 dark:text-slate-500" />
                        {isEditingProfile ? (
                          <div className="flex items-center gap-1">
                            <input 
                              type="number" 
                              value={userHeight} 
                              onChange={(e) => setUserHeight(e.target.value)} 
                              className="w-12 bg-transparent border-b-2 border-blue-300 dark:border-blue-600 focus:border-blue-500 focus:outline-none text-center font-bold"
                            />
                            <span>cm</span>
                          </div>
                        ) : (
                          <span>{userHeight} cm</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-50/80 dark:bg-slate-800/50 px-4 py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm">
                        <Weight size={16} className="text-slate-400 dark:text-slate-500" />
                        {isEditingProfile ? (
                          <div className="flex items-center gap-1">
                            <input 
                              type="number" 
                              value={userWeight} 
                              onChange={(e) => setUserWeight(e.target.value)} 
                              className="w-12 bg-transparent border-b-2 border-blue-300 dark:border-blue-600 focus:border-blue-500 focus:outline-none text-center font-bold"
                            />
                            <span>kg</span>
                          </div>
                        ) : (
                          <span>{userWeight} kg</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all duration-300 shadow-sm ${isEditingProfile ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                  >
                    <Edit2 size={16} />
                    <span>{isEditingProfile ? '저장' : '프로필 수정'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Health Information */}
                <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 rounded-xl shadow-sm">
                      <Heart size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">건강 정보 및 병력</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="p-5 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-rose-200 dark:hover:border-rose-800/50 transition-colors duration-300">
                      <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">기저 질환</div>
                      <div className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">고혈압, 경증 퇴행성 관절염 (우측 무릎)</div>
                    </div>
                    <div className="p-5 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-rose-200 dark:hover:border-rose-800/50 transition-colors duration-300">
                      <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">복용 중인 약물</div>
                      <div className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">혈압약 (아침 1회), 관절염 진통제 (필요시)</div>
                    </div>
                    <div className="p-5 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-rose-200 dark:hover:border-rose-800/50 transition-colors duration-300">
                      <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">주요 건강 목표</div>
                      <div className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">일일 7,000보 걷기, 무릎 통증 없이 30분 산책</div>
                    </div>
                  </div>
                </div>

                {/* Emergency Contacts & Devices */}
                <div className="space-y-8">
                  <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2.5 bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 rounded-xl shadow-sm">
                        <ShieldAlert size={20} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">비상 연락망 (보호자)</h3>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-5 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-amber-200 dark:hover:border-amber-800/50 transition-all duration-300 hover:shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-sm border border-slate-100 dark:border-slate-800">
                            <User size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">김지영 (딸)</p>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">010-1234-5678</p>
                          </div>
                        </div>
                        <button className="p-3 bg-emerald-100/80 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400 rounded-full hover:bg-emerald-200 dark:hover:bg-emerald-800/60 hover:scale-110 transition-all duration-300 shadow-sm">
                          <Phone size={18} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-5 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-amber-200 dark:hover:border-amber-800/50 transition-all duration-300 hover:shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-sm border border-slate-100 dark:border-slate-800">
                            <User size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">김민수 (아들)</p>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">010-8765-4321</p>
                          </div>
                        </div>
                        <button className="p-3 bg-emerald-100/80 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400 rounded-full hover:bg-emerald-200 dark:hover:bg-emerald-800/60 hover:scale-110 transition-all duration-300 shadow-sm">
                          <Phone size={18} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2.5 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-xl shadow-sm">
                        <Smartphone size={20} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">연결된 기기</h3>
                    </div>
                    <div className="space-y-4">
                      <div className={`flex items-center justify-between p-5 rounded-2xl border transition-all duration-300 hover:shadow-sm ${
                        insoleStatus === 'connected' ? 'bg-indigo-50/80 border-indigo-200 dark:bg-indigo-900/20 dark:border-indigo-800/50' : 'bg-slate-50/80 dark:bg-slate-950/80 border-slate-200/60 dark:border-slate-800/60'
                      }`}>
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl shadow-sm border ${
                            insoleStatus === 'connected' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800/50' : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800'
                          }`}>
                            <Footprints size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">슈올즈 스마트 인솔</p>
                            <p className={`text-sm font-medium mt-0.5 ${
                              insoleStatus === 'connected' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
                            }`}>
                              {insoleStatus === 'connected' ? '연결됨 • 배터리 78%' : '연결 해제됨'}
                            </p>
                          </div>
                        </div>
                        {insoleStatus === 'connected' ? (
                          <CheckCircle size={24} className="text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <X size={24} className="text-slate-400 dark:text-slate-500" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm max-w-3xl hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-2xl shadow-sm">
                    <Settings size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">기기 설정</h3>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">슈올즈 스마트 인솔 및 연동 기기 관리</p>
                  </div>
                </div>

                <div className="border-t border-slate-200/60 dark:border-slate-800/60 pt-8">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">스마트워치 연동</h4>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-md mt-2 leading-relaxed">
                        애플워치, 갤럭시워치 등 스마트워치를 연동하여 심박수, 수면 데이터와 보행 데이터를 통합 분석합니다.
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-inner flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                      <div className={`p-3.5 rounded-2xl flex-shrink-0 shadow-sm ${
                        smartwatchStatus === 'connected' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                        smartwatchStatus === 'connecting' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 animate-pulse' : 
                        'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}>
                        <Watch size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white tracking-tight text-lg">
                          {smartwatchStatus === 'connected' ? 'Apple Watch Series 9' : '연결된 워치 없음'}
                        </h3>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                          {smartwatchStatus === 'connected' ? '동기화 완료 (방금 전)' : 
                           smartwatchStatus === 'connecting' ? '기기 찾는 중...' : 
                           '블루투스로 주변 기기를 검색합니다'}
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={smartwatchStatus === 'connected' ? () => setSmartwatchStatus('disconnected') : handleConnectSmartwatch}
                      disabled={smartwatchStatus === 'connecting'}
                      className={`w-full md:w-auto px-6 py-3 rounded-xl font-bold transition-colors ${
                        smartwatchStatus === 'connected' ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700' : 
                        smartwatchStatus === 'connecting' ? 'bg-blue-300 text-white cursor-not-allowed' : 
                        'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 shadow-md'
                      }`}
                    >
                      {smartwatchStatus === 'connected' ? '연결 해제' : 
                       smartwatchStatus === 'connecting' ? '연결 중...' : 
                       '워치 연결하기'}
                    </button>
                  </div>

                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">센서 캘리브레이션</h4>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-md mt-2 leading-relaxed">
                        정확한 보행 분석, 압력 매핑, 낙상 위험 감지를 위해 인솔 센서를 캘리브레이션 합니다.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">최근 캘리브레이션</span>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">2일 전</p>
                    </div>
                  </div>

                  {calibrationState === 'idle' ? (
                    <button 
                      onClick={startCalibration}
                      className="px-8 py-3.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-bold transition-all duration-300 flex items-center gap-3 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                    >
                      <RefreshCw size={18} /> 캘리브레이션 시작
                    </button>
                  ) : (
                    <div className="bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl p-8 border border-slate-200/60 dark:border-slate-800/60 shadow-inner">
                      <div className="flex justify-between items-center mb-6">
                        <span className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">
                          {calibrationState === 'step1' && "1단계: 평평한 바닥에 신발을 놓아주세요"}
                          {calibrationState === 'step2' && "2단계: 3초간 가만히 서 계세요"}
                          {calibrationState === 'step3' && "3단계: 평소처럼 5보 걸어주세요"}
                          {calibrationState === 'success' && "캘리브레이션 완료!"}
                        </span>
                        <span className="text-lg font-black text-blue-600 dark:text-blue-400">{calibrationProgress}%</span>
                      </div>
                      
                      <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-8 shadow-inner">
                        <motion.div 
                          className={cn("h-full", calibrationState === 'success' ? "bg-emerald-500" : "bg-blue-600")}
                          initial={{ width: 0 }}
                          animate={{ width: `${calibrationProgress}%` }}
                          transition={{ ease: "linear", duration: 0.1 }}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-6">
                        <div className={cn("flex flex-col items-center text-center p-5 rounded-xl transition-all duration-300 border border-transparent", calibrationProgress >= 0 ? "bg-white dark:bg-slate-900 shadow-sm border-slate-200/60 dark:border-slate-700/60" : "opacity-50")}>
                          <Smartphone size={28} className={cn("mb-3 transition-colors duration-300", calibrationProgress >= 33 ? "text-emerald-500" : "text-blue-500")} />
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-tight">센서 초기화</span>
                        </div>
                        <div className={cn("flex flex-col items-center text-center p-5 rounded-xl transition-all duration-300 border border-transparent", calibrationProgress >= 33 ? "bg-white dark:bg-slate-900 shadow-sm border-slate-200/60 dark:border-slate-700/60" : "opacity-50")}>
                          <User size={28} className={cn("mb-3 transition-colors duration-300", calibrationProgress >= 66 ? "text-emerald-500" : calibrationProgress >= 33 ? "text-blue-500" : "text-slate-400 dark:text-slate-500")} />
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-tight">정적 밸런스</span>
                        </div>
                        <div className={cn("flex flex-col items-center text-center p-5 rounded-xl transition-all duration-300 border border-transparent", calibrationProgress >= 66 ? "bg-white dark:bg-slate-900 shadow-sm border-slate-200/60 dark:border-slate-700/60" : "opacity-50")}>
                          <Footprints size={28} className={cn("mb-3 transition-colors duration-300", calibrationProgress >= 100 ? "text-emerald-500" : calibrationProgress >= 66 ? "text-blue-500" : "text-slate-400 dark:text-slate-500")} />
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-tight">동적 보행</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Location & Commute Settings */}
              <div className="bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm max-w-3xl mt-8 hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 rounded-2xl shadow-sm">
                    <MapPin size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">위치 및 출퇴근 설정</h3>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">집, 회사 주소와 출퇴근 시간을 설정하여 안전을 관리하세요.</p>
                  </div>
                </div>

                <div className="border-t border-slate-200/60 dark:border-slate-800/60 pt-8 space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">경로 이탈 알림</h4>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">출퇴근 시간에 등록된 경로를 벗어나면 알림을 받습니다.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={enableDeviationAlert}
                        onChange={(e) => setEnableDeviationAlert(e.target.checked)}
                      />
                      <div className="w-14 h-7 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:after:border-slate-600 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">집 주소</label>
                      <input 
                        type="text" 
                        value={homeAddress}
                        onChange={(e) => setHomeAddress(e.target.value)}
                        className="w-full px-5 py-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 text-slate-900 dark:text-white font-medium placeholder:text-slate-400"
                        placeholder="집 주소를 입력하세요"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">회사 주소</label>
                      <input 
                        type="text" 
                        value={workAddress}
                        onChange={(e) => setWorkAddress(e.target.value)}
                        className="w-full px-5 py-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 text-slate-900 dark:text-white font-medium placeholder:text-slate-400"
                        placeholder="회사 주소를 입력하세요"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-200">출근 시간</label>
                      <input 
                        type="time" 
                        value={commuteStartTime}
                        onChange={(e) => setCommuteStartTime(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-200">퇴근 시간</label>
                      <input 
                        type="time" 
                        value={commuteEndTime}
                        onChange={(e) => setCommuteEndTime(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 1. Emergency Contacts */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-3xl mt-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-red-50 text-red-600 rounded-2xl">
                    <ShieldAlert size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">긴급 연락처 관리</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">위험 감지 시 알림을 받을 보호자나 담당 의사를 설정하세요.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-200">보호자 이름 / 관계</label>
                    <input 
                      type="text" 
                      value={emergencyName} 
                      onChange={e => setEmergencyName(e.target.value)} 
                      className="w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-200">연락처</label>
                    <input 
                      type="text" 
                      value={emergencyPhone} 
                      onChange={e => setEmergencyPhone(e.target.value)} 
                      className="w-full px-4 py-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500" 
                    />
                  </div>
                  <div className="md:col-span-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <ToggleSetting 
                      label="119 동시 호출" 
                      description="긴급 상황 발생 시 보호자 연락과 함께 119에 자동으로 구조를 요청하고 정확한 GPS 위치를 전송합니다." 
                      checked={contact119} 
                      onChange={setContact119} 
                    />
                  </div>
                </div>
              </div>

              {/* 2. Notification Settings */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-3xl mt-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                    <Bell size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">알림 및 소리 설정</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">앱에서 보내는 다양한 알림 방식을 설정하세요.</p>
                  </div>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-6">
                  <ToggleSetting label="앱 푸시 알림" description="위험 감지 및 주요 알림을 푸시로 받습니다." checked={pushNotifications} onChange={setPushNotifications} />
                  <ToggleSetting label="SMS 문자 알림" description="긴급 상황 발생 시 등록된 연락처로 문자를 전송합니다." checked={smsNotifications} onChange={setSmsNotifications} />
                  <ToggleSetting label="배터리 부족 알림" description="인솔 배터리가 20% 이하일 때 알림을 받습니다." checked={batteryAlert} onChange={setBatteryAlert} />
                  <ToggleSetting label="목표 달성 알림" description="일일 걸음 수 목표 달성 시 축하 알림을 받습니다." checked={goalAlert} onChange={setGoalAlert} />
                </div>
              </div>

              {/* 3. Health Data Sync */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-3xl mt-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                    <Heart size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">건강 데이터 연동</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">다른 헬스케어 앱과 걸음수 및 보행 데이터를 동기화합니다.</p>
                  </div>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-6">
                  <ToggleSetting label="Apple Health 연동" description="애플 건강 앱에 데이터를 기록합니다." checked={syncAppleHealth} onChange={setSyncAppleHealth} />
                  <ToggleSetting label="Samsung Health 연동" description="삼성 헬스 앱에 데이터를 기록합니다." checked={syncSamsungHealth} onChange={setSyncSamsungHealth} />
                </div>
              </div>

              {/* 4. Device Management */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-3xl mt-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl">
                    <Battery size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">기기 고급 관리</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">스마트 인솔의 배터리 및 펌웨어를 관리합니다.</p>
                  </div>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-6">
                  <ToggleSetting label="배터리 절약 모드" description="실시간 동기화 주기를 늘려 배터리 소모를 줄입니다." checked={batterySaveMode} onChange={setBatterySaveMode} />
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">펌웨어 업데이트</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">현재 버전: v1.2.4 (최신)</p>
                    </div>
                    <button className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-2">
                      <Download size={16} /> 업데이트 확인
                    </button>
                  </div>
                </div>
              </div>

              {/* 5. Preferences */}
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-3xl mt-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <Sun size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">화면 및 단위 설정</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">앱의 테마와 측정 단위를 변경합니다.</p>
                  </div>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">앱 테마</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">라이트 모드 또는 다크 모드를 선택하세요.</p>
                    </div>
                    <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                      <button onClick={() => setTheme('light')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${theme === 'light' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 dark:text-slate-400'}`}>
                        <Sun size={16} /> 라이트
                      </button>
                      <button onClick={() => setTheme('dark')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${theme === 'dark' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 dark:text-slate-400'}`}>
                        <Moon size={16} /> 다크
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">큰 글씨 모드</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">시니어 사용자를 위해 전체 글씨 크기를 키웁니다.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={isLargeText}
                        onChange={(e) => setIsLargeText(e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-slate-900 after:border-slate-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">측정 단위</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">길이 및 무게 단위를 선택하세요.</p>
                    </div>
                    <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                      <button onClick={() => setUnitSystem('metric')} className={`px-4 py-2 rounded-lg text-sm font-bold ${unitSystem === 'metric' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 dark:text-slate-400'}`}>
                        cm / kg
                      </button>
                      <button onClick={() => setUnitSystem('imperial')} className={`px-4 py-2 rounded-lg text-sm font-bold ${unitSystem === 'imperial' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 dark:text-slate-400'}`}>
                        inch / lbs
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {activeTab === 'training' && (
            <motion.div 
              key="training"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center">
                <div className="flex justify-between w-full mb-8">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">균형 잡기 게임</h3>
                    <p className="text-slate-500 dark:text-slate-400">파란 점(무게 중심)을 초록색 타겟에 맞추세요!</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500 dark:text-slate-400">현재 점수</p>
                    <p className="text-3xl font-bold text-blue-600">{trainingScore}</p>
                  </div>
                </div>

                <div className="relative w-64 h-64 md:w-96 md:h-96 bg-slate-100 dark:bg-slate-800 rounded-full border-4 border-slate-200 dark:border-slate-700 overflow-hidden shadow-inner mb-8">
                  {/* Crosshairs */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-300 dark:bg-slate-600" />
                  <div className="absolute left-0 right-0 top-1/2 h-px bg-slate-300 dark:bg-slate-600" />
                  
                  {/* Target */}
                  {trainingActive && (
                    <motion.div 
                      className="absolute w-12 h-12 bg-emerald-400/50 border-2 border-emerald-500 rounded-full"
                      style={{ left: `${targetPosition.x}%`, top: `${targetPosition.y}%`, x: '-50%', y: '-50%' }}
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    />
                  )}

                  {/* COP (Center of Pressure) */}
                  <motion.div 
                    className="absolute w-8 h-8 bg-blue-600 rounded-full shadow-lg"
                    style={{ left: `${copPosition.x}%`, top: `${copPosition.y}%`, x: '-50%', y: '-50%' }}
                    animate={{ left: `${copPosition.x}%`, top: `${copPosition.y}%` }}
                    transition={{ type: 'spring', stiffness: 100 }}
                  />
                </div>

                <button 
                  onClick={() => {
                    setTrainingActive(!trainingActive);
                    if (!trainingActive) setTrainingScore(0);
                  }}
                  className={`px-8 py-4 rounded-2xl font-bold text-lg transition-colors shadow-lg ${
                    trainingActive ? 'bg-rose-100 text-rose-600 hover:bg-rose-200' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                  }`}
                >
                  {trainingActive ? '훈련 종료' : '훈련 시작하기'}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'medical' && (
            <motion.div 
              key="medical"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard title="전체 모니터링 환자" value={patients.length} unit="명" icon={Users} color="bg-blue-500" />
                <StatCard title="주의 필요" value={patients.filter(p => p.status === 'warning').length} unit="명" icon={AlertTriangle} color="bg-amber-500" />
                <StatCard title="위험/긴급" value={patients.filter(p => p.status === 'critical').length} unit="명" icon={AlertOctagon} color="bg-rose-500" />
                <StatCard title="금일 평균 활동량" value="4.2" unit="km" icon={Activity} color="bg-emerald-500" />
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">실시간 환자 상태</h3>
                  <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="환자 이름 검색..." 
                        value={patientSearchQuery}
                        onChange={(e) => setPatientSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setPatientFilter('all')}
                        className={cn("px-4 py-2 text-sm rounded-xl font-medium transition-colors", patientFilter === 'all' ? "bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300")}
                      >
                        전체
                      </button>
                      <button 
                        onClick={() => setPatientFilter('warning')}
                        className={cn("px-4 py-2 text-sm rounded-xl font-medium transition-colors", patientFilter === 'warning' ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400")}
                      >
                        위험군
                      </button>
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 text-sm">
                        <th className="p-4 font-medium">환자명</th>
                        <th className="p-4 font-medium">상태</th>
                        <th className="p-4 font-medium">낙상 위험도</th>
                        <th className="p-4 font-medium">질환 예측</th>
                        <th className="p-4 font-medium">기기 배터리</th>
                        <th className="p-4 font-medium">최근 동기화</th>
                        <th className="p-4 font-medium">액션</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredPatients.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/50 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-600 dark:text-slate-300">
                                {p.name[0]}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                                <p className="text-xs text-slate-500">{p.age}세</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-xs font-bold",
                              p.status === 'stable' ? "bg-emerald-100 text-emerald-700" :
                              p.status === 'warning' ? "bg-amber-100 text-amber-700" :
                              "bg-rose-100 text-rose-700"
                            )}>
                              {p.status === 'stable' ? '안정' : p.status === 'warning' ? '주의' : '위험'}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-20 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div 
                                  className={cn("h-full", p.fallRisk > 70 ? "bg-rose-500" : p.fallRisk > 30 ? "bg-amber-500" : "bg-emerald-500")}
                                  style={{ width: `${p.fallRisk}%` }}
                                />
                              </div>
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{p.fallRisk}%</span>
                            </div>
                          </td>
                          <td className="p-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                            {p.diseaseRisk}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1 text-sm">
                              <Battery size={16} className={p.battery < 20 ? "text-rose-500" : "text-emerald-500"} />
                              <span className={p.battery < 20 ? "text-rose-600 font-bold" : "text-slate-600 dark:text-slate-400"}>{p.battery}%</span>
                            </div>
                          </td>
                          <td className="p-4 text-sm text-slate-500">{p.lastSync}</td>
                          <td className="p-4">
                            <button 
                              onClick={() => setSelectedPatient(p)}
                              className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 rounded-xl font-bold text-sm transition-colors"
                            >
                              상세 보기
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredPatients.length === 0 && (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-500 dark:text-slate-400">
                            검색 결과가 없습니다.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        {activeTab === 'family' && (
          <motion.div 
            key="family"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Header Actions */}
            <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-lg">
                  <Heart size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">연결된 가족</h3>
                  <p className="text-sm text-slate-500">현재 {familyMembers.length}명의 가족을 모니터링 중입니다.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddFamilyModal(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-sm shadow-blue-200 dark:shadow-none"
              >
                <Plus size={18} />
                <span>가족 추가하기</span>
              </button>
            </div>

            {/* Family Member Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {familyMembers.map((member) => (
                <div key={member.id} className={`bg-white dark:bg-slate-900 rounded-3xl shadow-sm overflow-hidden flex flex-col relative ${member.status === 'warning' ? 'border-2 border-rose-200 dark:border-rose-900/50' : 'border border-slate-200 dark:border-slate-800'}`}>
                  {member.status === 'warning' && <div className="absolute top-0 left-0 w-full h-1 bg-rose-500"></div>}
                  <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden">
                        <User size={32} className="text-slate-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{member.name}</h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium">{member.relationship} ({member.age}세)</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {member.status === 'active' ? (
                            <span className="flex items-center gap-1 text-sm font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-md">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                              활동 중
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-sm font-medium text-rose-600 bg-rose-50 dark:bg-rose-900/20 px-2 py-0.5 rounded-md">
                              <AlertTriangle size={14} />
                              주의 필요
                            </span>
                          )}
                          <span className="text-xs text-slate-500">마지막 동기화: {member.lastSync}</span>
                        </div>
                      </div>
                    </div>
                    <button className="p-2.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 text-blue-600 rounded-full transition-colors" title="전화 걸기">
                      <Phone size={20} />
                    </button>
                  </div>
                  
                  <div className="p-6 grid grid-cols-3 gap-4 bg-slate-50/50 dark:bg-slate-900/50 flex-1">
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col items-center justify-center text-center">
                      <Footprints size={24} className={member.status === 'active' ? 'text-blue-500 mb-2' : 'text-slate-400 mb-2'} />
                      <span className="text-sm text-slate-500 mb-1">오늘 걸음 수</span>
                      <span className="text-xl font-bold text-slate-900 dark:text-white">{member.steps.toLocaleString()}<span className="text-sm font-normal text-slate-500 ml-1">걸음</span></span>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col items-center justify-center text-center">
                      <Activity size={24} className={member.status === 'active' ? 'text-emerald-500 mb-2' : 'text-amber-500 mb-2'} />
                      <span className="text-sm text-slate-500 mb-1">보행 균형</span>
                      <span className={`text-xl font-bold ${member.status === 'active' ? 'text-emerald-600' : 'text-amber-600'}`}>{member.balance}<span className={`text-sm font-normal ${member.status === 'active' ? 'text-emerald-600/70' : 'text-amber-600/70'} ml-1`}>점</span></span>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col items-center justify-center text-center">
                      <ShieldAlert size={24} className={member.status === 'active' ? 'text-emerald-500 mb-2' : 'text-amber-500 mb-2'} />
                      <span className="text-sm text-slate-500 mb-1">낙상 위험도</span>
                      <span className={`text-xl font-bold ${member.status === 'active' ? 'text-emerald-600' : 'text-amber-600'}`}>{member.fallRisk}</span>
                    </div>
                  </div>

                  {member.status === 'warning' && (
                    <div className="px-6 pb-6 bg-slate-50/50 dark:bg-slate-900/50 flex-1">
                      <div className="bg-rose-50 dark:bg-rose-900/20 p-4 rounded-xl border border-rose-100 dark:border-rose-800/30 flex items-start gap-3">
                        <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" size={20} />
                        <div>
                          <h4 className="text-sm font-bold text-rose-800 dark:text-rose-300">활동량 급감 알림</h4>
                          <p className="text-sm text-rose-700 dark:text-rose-400 mt-1 leading-relaxed">
                            어제 같은 시간 대비 활동량이 크게 감소했습니다. 안부 전화로 상태를 확인해 보시는 것을 권장합니다.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'rehab' && (
          <motion.div 
            key="rehab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* AI Recommendation Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Brain size={20} className="text-blue-200" />
                    <span className="text-blue-100 font-medium text-sm">AI 맞춤 분석 결과</span>
                  </div>
                  <h3 className="text-2xl font-bold mb-2">우측 족저압 부족 및 거북목 의심</h3>
                  <p className="text-blue-100 max-w-xl leading-relaxed">
                    최근 1주일간의 보행 데이터를 분석한 결과, 오른쪽 발의 압력이 정상보다 낮고 무게중심이 앞으로 쏠려 있습니다. 이를 교정하기 위한 3가지 맞춤형 운동을 추천합니다.
                  </p>
                </div>
                <button className="bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors whitespace-nowrap shadow-sm">
                  오늘의 루틴 시작하기
                </button>
              </div>
            </div>

            {/* Exercise List */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Exercise 1 */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden group hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer">
                <div className="relative h-48 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img src="https://picsum.photos/seed/stretch1/600/400" alt="종아리 스트레칭" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center text-blue-600 shadow-lg transform group-hover:scale-110 transition-transform">
                      <PlayCircle size={24} className="ml-1" />
                    </div>
                  </div>
                  <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Clock size={14} />
                    3분
                  </div>
                  <div className="absolute top-3 right-3 bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm">
                    초급
                  </div>
                </div>
                <div className="p-5">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">우측 종아리 밸런스 스트레칭</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                    오른쪽 발의 압력을 높이고 하체 균형을 맞추기 위한 기본적인 종아리 스트레칭입니다.
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md">족저압 교정</span>
                    <div className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
                      <CheckCircle2 size={16} />
                      <span>완료 (오늘)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exercise 2 */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden group hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer">
                <div className="relative h-48 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img src="https://picsum.photos/seed/posture/600/400" alt="거북목 교정" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center text-blue-600 shadow-lg transform group-hover:scale-110 transition-transform">
                      <PlayCircle size={24} className="ml-1" />
                    </div>
                  </div>
                  <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Clock size={14} />
                    5분
                  </div>
                  <div className="absolute top-3 right-3 bg-amber-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm">
                    중급
                  </div>
                </div>
                <div className="p-5">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">거북목 완화 넥 릴리즈</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                    앞으로 쏠린 무게중심을 뒤로 가져오고 목과 어깨의 긴장을 풀어주는 동작입니다.
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-rose-600 bg-rose-50 dark:bg-rose-900/20 px-2 py-1 rounded-md">자세 교정</span>
                    <span className="text-sm font-medium text-slate-400">미완료</span>
                  </div>
                </div>
              </div>

              {/* Exercise 3 */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden group hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer">
                <div className="relative h-48 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img src="https://picsum.photos/seed/core/600/400" alt="코어 강화" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center text-blue-600 shadow-lg transform group-hover:scale-110 transition-transform">
                      <PlayCircle size={24} className="ml-1" />
                    </div>
                  </div>
                  <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Clock size={14} />
                    4분
                  </div>
                  <div className="absolute top-3 right-3 bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm">
                    초급
                  </div>
                </div>
                <div className="p-5">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">골반 안정화 코어 운동</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                    걸을 때 좌우 흔들림을 잡아주기 위해 골반 주변 근육을 강화하는 가벼운 코어 운동입니다.
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-md">코어 강화</span>
                    <span className="text-sm font-medium text-slate-400">미완료</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress & Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">주간 교정 운동 달성률</h3>
                <div className="flex items-end gap-2 h-40 mt-6">
                  {['월', '화', '수', '목', '금', '토', '일'].map((day, i) => {
                    const heights = [60, 80, 40, 100, 70, 0, 0];
                    const isToday = i === 4; // 금요일
                    return (
                      <div key={day} className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-lg relative group h-full flex items-end">
                          <div 
                            className={cn(
                              "w-full rounded-t-lg transition-all duration-500",
                              isToday ? "bg-blue-500" : "bg-blue-200 dark:bg-blue-900/40"
                            )}
                            style={{ height: `${heights[i]}%` }}
                          ></div>
                        </div>
                        <span className={cn("text-xs font-medium", isToday ? "text-blue-600 dark:text-blue-400" : "text-slate-500")}>{day}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 mb-4">
                    <Award size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">연속 달성 4일차!</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                    꾸준한 교정 운동으로 보행 균형 점수가 지난주 대비 <strong>+5점</strong> 상승했습니다.
                  </p>
                  <button className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium transition-colors">
                    전체 기록 보기
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'coach' && (
          <motion.div 
            key="coach"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {!isCoachingActive ? (
              // Setup Screen
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm max-w-4xl mx-auto">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 mb-6">
                    <Headphones size={40} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">AI 실시간 보행 코치</h3>
                  <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
                    스마트폰을 보지 않고도 이어폰을 통해 실시간으로 자세 교정 피드백을 받을 수 있습니다. 나만의 AI 코치와 함께 올바른 자세로 걸어보세요.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">코칭 스타일</label>
                    <div className="grid grid-cols-3 gap-3">
                      <button className="py-3 px-4 rounded-xl border-2 border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-medium text-sm">에너제틱</button>
                      <button className="py-3 px-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50">차분한</button>
                      <button className="py-3 px-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50">엄격한</button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">피드백 빈도</label>
                    <div className="grid grid-cols-3 gap-3">
                      <button className="py-3 px-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50">1분마다</button>
                      <button className="py-3 px-4 rounded-xl border-2 border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-medium text-sm">자세 흐트러질 때만</button>
                      <button className="py-3 px-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50">5분마다</button>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setIsCoachingActive(true)}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg transition-colors shadow-lg shadow-blue-200 dark:shadow-none flex items-center justify-center gap-2"
                >
                  <Play size={24} className="fill-current" />
                  코칭 시작하기
                </button>
              </div>
            ) : (
              // Active Coaching Screen
              <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-slate-900 rounded-3xl p-8 md:p-12 text-white shadow-xl relative overflow-hidden flex flex-col items-center text-center min-h-[600px] justify-center">
                  {/* Pulsing background effect */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-50 pointer-events-none">
                    <div className="w-64 h-64 bg-blue-500 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute w-96 h-96 bg-indigo-500 rounded-full blur-3xl animate-pulse delay-700 opacity-50"></div>
                  </div>

                  <div className="relative z-10 w-full flex flex-col h-full justify-between">
                    <div className="flex justify-between items-center mb-12">
                      <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                        <span className="text-sm font-medium">LIVE 코칭 중</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full">
                        <Volume2 size={16} />
                        <span className="text-sm font-medium">에너제틱 보이스</span>
                      </div>
                    </div>

                    {/* Voice Visualizer */}
                    <div className="flex justify-center items-center gap-1.5 h-32 mb-8">
                      {[...Array(15)].map((_, i) => (
                        <motion.div
                          key={i}
                          animate={{ height: [20, Math.random() * 80 + 40, 20] }}
                          transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.1 }}
                          className="w-2 bg-white/80 rounded-full"
                        />
                      ))}
                    </div>

                    {/* Current Feedback */}
                    <div className="min-h-[120px] flex items-center justify-center mb-12">
                      <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-200 px-4">
                        "{currentFeedback}"
                      </h2>
                    </div>

                    {/* Live Metrics */}
                    <div className="grid grid-cols-3 gap-4 mb-12">
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
                        <div className="text-blue-200 text-sm mb-1">운동 시간</div>
                        <div className="text-2xl font-bold font-mono">14:25</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
                        <div className="text-blue-200 text-sm mb-1">현재 페이스</div>
                        <div className="text-2xl font-bold font-mono">105<span className="text-sm font-sans ml-1">걸음/분</span></div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
                        <div className="text-blue-200 text-sm mb-1">좌우 밸런스</div>
                        <div className="text-2xl font-bold font-mono text-rose-300">42 : 58</div>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex justify-center items-center gap-6">
                      <button className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition-colors">
                        <Pause size={24} className="text-white fill-current" />
                      </button>
                      <button 
                        onClick={() => setIsCoachingActive(false)}
                        className="w-20 h-20 rounded-full bg-rose-500 hover:bg-rose-600 flex items-center justify-center transition-colors shadow-lg shadow-rose-500/30"
                      >
                        <Square size={28} className="text-white fill-current" />
                      </button>
                      <button className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition-colors">
                        <Settings2 size={24} className="text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'visualizer' && (
          <motion.div 
            key="visualizer"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
          >
            <Visualizer />
          </motion.div>
        )}

        {activeTab === 'vision' && (
          <motion.div 
            key="vision"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
          >
            <VisionCamera />
          </motion.div>
        )}

        {activeTab === 'premium' && (
          <motion.div 
            key="premium"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
          >
            <PremiumTab />
          </motion.div>
        )}
        </AnimatePresence>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200/60 dark:border-slate-800/60 z-40 pb-safe">
        <div className="flex justify-around items-center h-16 px-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'dashboard' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <LayoutDashboard size={20} />
            <span className="text-[10px] font-medium">홈</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'history' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <History size={20} />
            <span className="text-[10px] font-medium">헬스케어</span>
          </button>
          <button 
            onClick={() => setActiveTab('prediction')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'prediction' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <Stethoscope size={20} />
            <span className="text-[10px] font-medium">질환예측</span>
          </button>
          <button 
            onClick={() => setActiveTab('medical')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'medical' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <Users size={20} />
            <span className="text-[10px] font-medium">의료진</span>
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === 'settings' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <Settings size={20} />
            <span className="text-[10px] font-medium">설정</span>
          </button>
        </div>
      </nav>

      {/* Patient Details Modal */}
      <AnimatePresence>
        {selectedPatient && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col"
            >
              <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 p-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xl font-bold">
                    {selectedPatient.name[0]}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      {selectedPatient.name} 
                      <span className="text-sm font-medium text-slate-500">({selectedPatient.age}세)</span>
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <Phone size={14} /> {selectedPatient.phone}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors" title="메시지 보내기">
                    <MessageSquare size={20} />
                  </button>
                  <button className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors" title="전화 걸기">
                    <Phone size={20} />
                  </button>
                  <button 
                    onClick={() => setSelectedPatient(null)}
                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors ml-2"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Status Overview */}
                <div className="space-y-6">
                  <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wider">현재 상태 요약</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600 dark:text-slate-300">종합 상태</span>
                        <span className={cn(
                          "px-3 py-1 rounded-full text-xs font-bold",
                          selectedPatient.status === 'stable' ? "bg-emerald-100 text-emerald-700" :
                          selectedPatient.status === 'warning' ? "bg-amber-100 text-amber-700" :
                          "bg-rose-100 text-rose-700"
                        )}>
                          {selectedPatient.status === 'stable' ? '안정적' : selectedPatient.status === 'warning' ? '주의 요망' : '위험/긴급'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600 dark:text-slate-300">파킨슨병 위험도</span>
                        <span className={cn(
                          "font-bold",
                          selectedPatient.fallRisk > 70 ? "text-rose-600" : selectedPatient.fallRisk > 30 ? "text-amber-600" : "text-emerald-600"
                        )}>
                          {selectedPatient.fallRisk}%
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600 dark:text-slate-300">보행 동결(FoG)</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400">최근 3회 감지</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600 dark:text-slate-300">기기 배터리</span>
                        <span className={cn(
                          "font-bold flex items-center gap-1",
                          selectedPatient.battery < 20 ? "text-rose-600" : "text-slate-900 dark:text-white"
                        )}>
                          <Battery size={14} /> {selectedPatient.battery}%
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600 dark:text-slate-300">최근 동기화</span>
                        <span className="text-sm text-slate-500">{selectedPatient.lastSync}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                        <Brain size={18} />
                        <h3 className="font-bold">AI 정밀 질환 예측 및 소견</h3>
                      </div>
                      {!patientAIReport && (
                        <button 
                          onClick={() => generatePatientReport(selectedPatient)}
                          disabled={isAnalyzingPatient}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          {isAnalyzingPatient ? <RefreshCw size={14} className="animate-spin" /> : <Zap size={14} />}
                          {isAnalyzingPatient ? '분석 중...' : 'AI 분석 실행'}
                        </button>
                      )}
                    </div>
                    
                    {patientAIReport ? (
                      <div className="space-y-5">
                        <div className="bg-white/60 dark:bg-slate-900/60 p-5 rounded-xl border border-blue-100 dark:border-blue-800/50">
                          <p className="text-base font-medium text-slate-800 dark:text-slate-200 leading-relaxed">{patientAIReport.summary}</p>
                        </div>
                        
                        <div>
                          <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-3 uppercase tracking-wider">예측 질환</h4>
                          <div className="space-y-3">
                            {patientAIReport.predictedDiseases?.map((disease: any, idx: number) => (
                              <div key={idx} className="bg-white/40 dark:bg-slate-900/40 p-4 rounded-xl flex flex-col gap-2 border border-blue-50 dark:border-blue-800/30">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-base text-slate-900 dark:text-white">{disease.name}</span>
                                  <span className={cn("text-xs px-2.5 py-1 rounded-full font-bold", 
                                    disease.riskLevel === 'High' ? "bg-rose-100 text-rose-700" : 
                                    disease.riskLevel === 'Medium' ? "bg-amber-100 text-amber-700" : 
                                    "bg-emerald-100 text-emerald-700"
                                  )}>{disease.riskLevel}</span>
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{disease.reason}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-3 uppercase tracking-wider">권고 조치</h4>
                          <ul className="space-y-3">
                            {patientAIReport.recommendations?.map((rec: string, idx: number) => (
                              <li key={idx} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                                <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                                <span className="leading-relaxed">{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button 
                          onClick={() => setPatientAIReport(null)}
                          className="text-sm font-bold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 pt-2"
                        >
                          초기화
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm text-blue-800/70 dark:text-blue-300/70 leading-relaxed">
                        상단 'AI 분석 실행' 버튼을 눌러 환자의 실시간 데이터와 누적 기록을 바탕으로 한 정밀 질환 예측 리포트를 생성하세요.
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Column: Charts & Data */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">주간 낙상 위험도 추이</h3>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={selectedPatient.trend.map((val: number, i: number) => ({ day: ['월', '화', '수', '목', '금', '토', '일'][i], risk: val }))}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                          <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="risk" 
                            stroke={selectedPatient.status === 'critical' ? '#f43f5e' : selectedPatient.status === 'warning' ? '#f59e0b' : '#3b82f6'} 
                            strokeWidth={3} 
                            dot={{ r: 4, strokeWidth: 2 }} 
                            activeDot={{ r: 6 }} 
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-2">평균 보행 속도</h4>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-slate-900 dark:text-white">
                          {selectedPatient.status === 'critical' ? '0.45' : selectedPatient.status === 'warning' ? '0.62' : '0.85'}
                        </span>
                        <span className="text-slate-500">m/s</span>
                      </div>
                      <p className={cn("text-xs mt-2 font-medium", selectedPatient.status === 'critical' ? "text-rose-500" : "text-emerald-500")}>
                        {selectedPatient.status === 'critical' ? "↓ 12% (전주 대비)" : "↑ 3% (전주 대비)"}
                      </p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-2">보행 대칭성</h4>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-slate-900 dark:text-white">
                          {selectedPatient.status === 'critical' ? '68' : selectedPatient.status === 'warning' ? '82' : '95'}
                        </span>
                        <span className="text-slate-500">%</span>
                      </div>
                      <p className={cn("text-xs mt-2 font-medium", selectedPatient.status === 'critical' ? "text-rose-500" : "text-emerald-500")}>
                        {selectedPatient.status === 'critical' ? "우측 편향 심각" : "정상 범위"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SOS Modal */}
      <AnimatePresence>
        {showSOSModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-md w-full shadow-2xl flex flex-col items-center text-center border-2 border-rose-500"
            >
              <div className="w-24 h-24 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-6 animate-pulse">
                <Siren size={48} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">긴급 구조 요청</h2>
              
              {!sosSent ? (
                <>
                  <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-[280px] mx-auto leading-relaxed">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{contact119 ? `${emergencyName}님 및 119` : `${emergencyName}님`}</span>에게 긴급 알림과 현재 위치를 전송합니다. 실수로 누르셨다면 취소해주세요.
                  </p>
                  <div className="text-6xl font-black text-rose-600 mb-8">
                    {sosCountdown}
                  </div>
                  <div className="flex gap-4 w-full">
                    <button 
                      onClick={() => setShowSOSModal(false)}
                      className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                      취소하기
                    </button>
                    <button 
                      onClick={() => setSosCountdown(0)}
                      className="flex-1 py-4 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200"
                    >
                      즉시 전송
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-slate-500 dark:text-slate-400 mb-8">
                    긴급 메시지를 전송 중입니다...
                  </p>
                  <div className="w-12 h-12 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin mb-8" />
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detailed Report Modal */}
      <AnimatePresence>
        {showDetailedReport && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col"
            >
              <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 p-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-2xl shadow-sm">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">주간 보행 분석 상세 리포트</h3>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">2026년 4월 3주차 데이터 기반 종합 분석</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowDetailedReport(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 md:p-8 space-y-8">
                {/* 1. Summary Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-xl">
                      <Footprints size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-500 tracking-tight">주간 평균 걸음</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white">6,832 <span className="text-sm font-medium text-slate-400">보</span></p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-xl">
                      <Activity size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-500 tracking-tight">보폭 대칭성</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white">92 <span className="text-sm font-medium text-slate-400">%</span></p>
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 rounded-xl">
                      <AlertTriangle size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-500 tracking-tight">낙상 위험도</p>
                      <p className="text-2xl font-black text-slate-900 dark:text-white">2 <span className="text-sm font-medium text-slate-400">%</span></p>
                    </div>
                  </div>
                </div>

                {/* 2. Detailed Insights */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Sparkles size={18} className="text-amber-500" />
                      AI 분석 인사이트
                    </h4>
                  </div>
                  <div className="p-6 space-y-6">
                    <div>
                      <h5 className="text-md font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span> 보행 패턴 변화
                      </h5>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                        지난주 대비 보폭이 평균 3cm 정도 넓어졌으며, 걷는 속도가 5% 증가하여 매우 긍정적인 운동 효과가 나타나고 있습니다. 좌우 밸런스 역시 92%로 상위 10%에 해당하는 안정적인 대칭성을 보입니다.
                      </p>
                    </div>
                    <div className="h-px bg-slate-100 dark:bg-slate-800 w-full" />
                    <div>
                      <h5 className="text-md font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span> 근골격계 주의점
                      </h5>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                        3일 연속으로 보행 시 좌측 발뒤꿈치에 압력이 약간 집중되는 경향(편차 8%)이 발견되었습니다. 무릎 관절에 미세한 영향을 줄 수 있으니 가벼운 스트레칭이 필요합니다.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. Actionable Recommendations */}
                <div className="bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl p-6 border border-blue-100 dark:border-blue-800/30">
                  <h4 className="font-bold text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
                    <HeartPulse size={20} className="text-blue-500" />
                    맞춤형 건강 솔루션
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">1</div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">왼쪽 종아리 및 아킬레스건 부위 스트레칭을 매일 10분씩 실천해 주세요.</p>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">2</div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">내일은 장시간 걷기보다는 1시간 이내의 가벼운 평지 걷기를 권장합니다.</p>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">3</div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">슈올즈 스마트 인솔의 충격 흡수 효과를 위해 신발 끈을 단단히 묶어 발을 고정시켜주세요.</p>
                    </li>
                  </ul>
                </div>

                <button 
                  onClick={() => setShowDetailedReport(false)}
                  className="w-full py-4 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-lg shadow-slate-200 dark:shadow-none"
                >
                  확인했습니다
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Family Modal */}
      <AnimatePresence>
        {showAddFamilyModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/50">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <User size={20} className="text-blue-500" />
                  새로운 가족 추가
                </h3>
                <button 
                  onClick={() => setShowAddFamilyModal(false)}
                  className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">이름</label>
                  <input 
                    type="text" 
                    value={newFamilyData.name}
                    onChange={(e) => setNewFamilyData({...newFamilyData, name: e.target.value})}
                    placeholder="예: 김영희"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">관계</label>
                  <input 
                    type="text" 
                    value={newFamilyData.relationship}
                    onChange={(e) => setNewFamilyData({...newFamilyData, relationship: e.target.value})}
                    placeholder="예: 어머니, 아버지, 배우자"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">나이</label>
                  <input 
                    type="number" 
                    value={newFamilyData.age}
                    onChange={(e) => setNewFamilyData({...newFamilyData, age: e.target.value})}
                    placeholder="예: 72"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">전화번호</label>
                  <input 
                    type="tel" 
                    value={newFamilyData.phone}
                    onChange={(e) => setNewFamilyData({...newFamilyData, phone: e.target.value})}
                    placeholder="예: 010-1234-5678"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  />
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex justify-end gap-3">
                <button 
                  onClick={() => setShowAddFamilyModal(false)}
                  className="px-6 py-3 font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  취소
                </button>
                <button 
                  onClick={handleAddFamily}
                  disabled={!newFamilyData.name || !newFamilyData.relationship}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white rounded-xl font-bold transition-colors shadow-sm"
                >
                  추가완료
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Family Modal */}
      <AnimatePresence>
        {showAddFamilyModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/50">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <User size={20} className="text-blue-500" />
                  새로운 가족 추가
                </h3>
                <button 
                  onClick={() => setShowAddFamilyModal(false)}
                  className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">이름</label>
                  <input 
                    type="text" 
                    value={newFamilyData.name}
                    onChange={(e) => setNewFamilyData({...newFamilyData, name: e.target.value})}
                    placeholder="예: 김영희"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">관계</label>
                  <input 
                    type="text" 
                    value={newFamilyData.relationship}
                    onChange={(e) => setNewFamilyData({...newFamilyData, relationship: e.target.value})}
                    placeholder="예: 어머니, 아버지, 배우자"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">나이</label>
                  <input 
                    type="number" 
                    value={newFamilyData.age}
                    onChange={(e) => setNewFamilyData({...newFamilyData, age: e.target.value})}
                    placeholder="예: 72"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">전화번호</label>
                  <input 
                    type="tel" 
                    value={newFamilyData.phone}
                    onChange={(e) => setNewFamilyData({...newFamilyData, phone: e.target.value})}
                    placeholder="예: 010-1234-5678"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  />
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex justify-end gap-3">
                <button 
                  onClick={() => setShowAddFamilyModal(false)}
                  className="px-6 py-3 font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  취소
                </button>
                <button 
                  onClick={handleAddFamily}
                  disabled={!newFamilyData.name || !newFamilyData.relationship}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white rounded-xl font-bold transition-colors shadow-sm"
                >
                  추가완료
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}