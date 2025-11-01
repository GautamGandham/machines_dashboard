import { useEffect, useState } from 'react';
import { Thermometer, Clock, RotateCcw } from 'lucide-react';

const API_BASE_URL = 'http://192.168.29.7:1880';

export default function IdlyMachine() {
  const [waterTemp, setWaterTemp] = useState<number>(0);
  const [machineStatus, setMachineStatus] = useState<boolean>(false);
  const [timeDuration, setTimeDuration] = useState<string>('--');
  const [cycles, setCycles] = useState<number>(0);
  const [showNotification, setShowNotification] = useState<boolean>(false);
  const [cookingPhase, setCookingPhase] = useState<'idle' | 'heating' | 'ready' | 'cooking'>('idle');
  const [countdownTimer, setCountdownTimer] = useState<number>(0);

  useEffect(() => {
    const fetchStatus = async () => {n
      try {
        const res = await fetch(`${API_BASE_URL}/esp32statusIdly`);
        const data = await res.json();

        if (data && data.status) {
          try {
            const inner = JSON.parse(data.status);
            const temp = parseFloat(inner.waterTemp) || 0;
            const status = inner.machineStatus === 'on' || inner.machineStatus === true;
            
            setWaterTemp(temp);
            setMachineStatus(status);
            
            if (!status) {
              setCookingPhase('idle');
              setCountdownTimer(0);
              setTimeDuration('--');
            }
          } catch {
            setWaterTemp(0);
            setMachineStatus(false);
          }
        }
      } catch (err) {
        console.error('Failed to fetch Idly status:', err);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  // Handle temperature reaching 100°C
  useEffect(() => {
    if (machineStatus && waterTemp >= 100 && cookingPhase === 'heating') {
      setCookingPhase('ready');
      setShowNotification(true);
      setCountdownTimer(120); // 2 minutes countdown
      
      setTimeout(() => {
        setShowNotification(false);
      }, 5000);
    }
  }, [waterTemp, machineStatus, cookingPhase]);

  // Handle heating phase
  useEffect(() => {
    if (machineStatus && waterTemp < 100 && cookingPhase === 'idle') {
      setCookingPhase('heating');
    }
  }, [machineStatus, waterTemp, cookingPhase]);

  // Countdown timer (2 min before cooking starts)
  useEffect(() => {
    if (countdownTimer > 0 && cookingPhase === 'ready') {
      const timer = setTimeout(() => {
        setCountdownTimer(countdownTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdownTimer === 0 && cookingPhase === 'ready') {
      setCookingPhase('cooking');
      setTimeDuration('0');
    }
  }, [countdownTimer, cookingPhase]);

  // Cooking duration timer (20 min)
  useEffect(() => {
    if (cookingPhase === 'cooking') {
      const timer = setInterval(() => {
        setTimeDuration((prev) => {
          if (prev === '--') return '1';
          const currentTime = parseInt(prev);
          if (currentTime >= 1200) { // 20 minutes = 1200 seconds
            setCycles((c) => c + 1);
            setCookingPhase('idle');
            setTimeDuration('--');
            return '--';
          }
          return String(currentTime + 1);
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [cookingPhase]);

  const formatTime = (seconds: number | string): string => {
    if (seconds === '--') return '--';
    const sec = typeof seconds === 'string' ? parseInt(seconds) : seconds;
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col bg-slate-950">
      {showNotification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
          <div className="bg-green-500 text-white px-8 py-4 rounded-2xl shadow-2xl shadow-green-500/50 text-xl font-bold border-2 border-green-400">
            ✅ Ready to Cook!
          </div>
        </div>
      )}

      <div className="bg-slate-900 px-10 py-8 border-b-2 border-slate-700 flex justify-between items-center">
        <h1 className="text-4xl text-indigo-100 font-semibold flex items-center gap-4">
          🍚 Idly Machine
        </h1>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium shadow-lg ${
          machineStatus 
            ? 'bg-green-500 text-white shadow-green-500/50' 
            : 'bg-red-500 text-white shadow-red-500/50'
        }`}>
          <span className={`w-2 h-2 bg-white rounded-full ${machineStatus ? 'animate-pulse' : ''}`}></span>
          <span>Machine {machineStatus ? 'ON' : 'OFF'}</span>
        </div>
      </div>

      <div className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <MetricCard
              icon={<Thermometer className="w-10 h-10" />}
              label="Water Temperature"
              value={waterTemp.toString()}
              unit="°C"
              isHeating={machineStatus && waterTemp < 100 && cookingPhase === 'heating'}
            />
            <MetricCard
              icon={<Clock className="w-10 h-10" />}
              label={cookingPhase === 'ready' ? 'Starting in' : 'Cooking Duration'}
              value={cookingPhase === 'ready' ? formatTime(countdownTimer) : formatTime(timeDuration)}
              unit={cookingPhase === 'ready' ? 'min:sec' : 'min:sec'}
              showTimer={cookingPhase === 'cooking' || cookingPhase === 'ready'}
            />
            <MetricCard
              icon={<RotateCcw className="w-10 h-10" />}
              label="Cycles Completed"
              value={cycles.toString()}
              unit="cycles"
            />
          </div>

          {cookingPhase === 'heating' && (
            <div className="mt-8 bg-slate-900 rounded-2xl p-6 border border-orange-500">
              <div className="flex items-center gap-4">
                <div className="text-4xl">🔥</div>
                <div>
                  <div className="text-xl text-orange-400 font-bold">Heating Water...</div>
                  <div className="text-slate-400">Current: {waterTemp}°C → Target: 100°C</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  unit,
  isHeating = false,
  showTimer = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  isHeating?: boolean;
  showTimer?: boolean;
}) {
  return (
    <div className={`bg-slate-900 rounded-2xl p-10 shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-slate-700 hover:border-violet-500 relative overflow-hidden ${
      isHeating ? 'hover:shadow-orange-500/20' : 'hover:shadow-violet-500/20'
    }`}>
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
        isHeating ? 'from-orange-500 to-red-600' : 'from-violet-500 to-purple-600'
      }`}></div>
      
      {isHeating && (
        <div className="absolute top-4 right-4 text-4xl animate-bounce">
          💧
        </div>
      )}
      
      {showTimer && (
        <div className="absolute top-4 right-4 text-2xl animate-pulse">
          ⏱️
        </div>
      )}
      
      <div className={`w-20 h-20 bg-gradient-to-br rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg ${
        isHeating 
          ? 'from-orange-500 to-red-700 shadow-orange-500/30' 
          : 'from-violet-500 to-purple-700 shadow-violet-500/30'
      }`}>
        {icon}
      </div>
      <div className="text-base text-slate-400 font-semibold mb-4 uppercase tracking-wide">
        {label}
      </div>
      <div className="text-5xl font-bold text-indigo-100 mb-2">{value}</div>
      <div className="text-xl text-slate-500 font-medium">{unit}</div>
    </div>
  );
}