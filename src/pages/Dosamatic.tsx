import { useEffect, useState } from 'react';
import { Power, Thermometer, Droplets, Fuel } from 'lucide-react';

const API_BASE_URL = 'http://192.168.29.7:1880';

export default function Dosamatic() {
  const [machineOn, setMachineOn] = useState<boolean>(false);
  const [panTemp, setPanTemp] = useState<string>('--');
  const [batterLevel, setBatterLevel] = useState<number>(0);
  const [oilLevel, setOilLevel] = useState<number>(0);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/esp32statusDosamatic`);
        const data = await res.json();

        if (data && data.status) {
          try {
            const inner = JSON.parse(data.status);
            setMachineOn(inner.machineOn ?? false);
            setPanTemp(inner.panTemp ?? '--');
            setBatterLevel(inner.batterLevel ?? 0);
            setOilLevel(inner.oilLevel ?? 0);
          } catch {
            setMachineOn(false);
            setPanTemp('--');
            setBatterLevel(0);
            setOilLevel(0);
          }
        }
      } catch (err) {
        console.error('Failed to fetch Dosamatic status:', err);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const getLevelClass = (level: number) => {
    if (level < 30) return 'bg-gradient-to-r from-red-500 to-red-600';
    if (level < 60) return 'bg-gradient-to-r from-orange-500 to-orange-600';
    return 'bg-gradient-to-r from-violet-500 to-purple-600';
  };

  return (
    <div className="h-full flex flex-col">
      <div className="bg-slate-900 px-10 py-8 border-b-2 border-slate-700 flex justify-between items-center">
        <h1 className="text-4xl text-indigo-100 font-semibold flex items-center gap-4">
          🥞 Dosamatic System
        </h1>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-full text-sm font-medium shadow-lg shadow-green-500/50">
          <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
          <span>Monitoring</span>
        </div>
      </div>

      <div className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-slate-900 rounded-2xl p-10 shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-violet-500/20 border border-slate-700 hover:border-violet-500 relative overflow-hidden text-center">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-600"></div>
              <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-700 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-violet-500/30 mx-auto">
                <Power className="w-10 h-10" />
              </div>
              <div className="text-base text-slate-400 font-semibold mb-6 uppercase tracking-wide">
                Machine Status
              </div>
              <div className="flex items-center justify-center gap-3 text-3xl font-bold">
                <span
                  className={`w-5 h-5 rounded-full ${
                    machineOn ? 'bg-green-400 animate-pulse' : 'bg-red-500'
                  }`}
                ></span>
                <span className={machineOn ? 'text-green-400' : 'text-red-400'}>
                  {machineOn ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-10 shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-violet-500/20 border border-slate-700 hover:border-violet-500 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-600"></div>
              <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-700 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-violet-500/30">
                <Thermometer className="w-10 h-10" />
              </div>
              <div className="text-base text-slate-400 font-semibold mb-4 uppercase tracking-wide">
                Pan Temperature
              </div>
              <div className="text-5xl font-bold text-indigo-100 mb-2">{panTemp}</div>
              <div className="text-xl text-slate-500 font-medium">°C</div>
            </div>

            <LevelCard
              icon={<Droplets className="w-10 h-10" />}
              label="Batter Level"
              level={batterLevel}
              getLevelClass={getLevelClass}
            />

            <LevelCard
              icon={<Fuel className="w-10 h-10" />}
              label="Oil Level"
              level={oilLevel}
              getLevelClass={getLevelClass}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function LevelCard({
  icon,
  label,
  level,
  getLevelClass,
}: {
  icon: React.ReactNode;
  label: string;
  level: number;
  getLevelClass: (level: number) => string;
}) {
  return (
    <div className="bg-slate-900 rounded-2xl p-10 shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-violet-500/20 border border-slate-700 hover:border-violet-500 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-600"></div>
      <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-700 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-violet-500/30">
        {icon}
      </div>
      <div className="text-base text-slate-400 font-semibold mb-4 uppercase tracking-wide">
        {label}
      </div>
      <div className="text-5xl font-bold text-indigo-100 mb-2">{level}</div>
      <div className="text-xl text-slate-500 font-medium mb-4">%</div>
      <div className="w-full bg-slate-800 rounded-full h-8 overflow-hidden border border-slate-700">
        <div
          className={`h-full transition-all duration-500 ${getLevelClass(level)} flex items-center justify-center text-white font-semibold text-sm`}
          style={{ width: `${level}%` }}
        >
          {level}%
        </div>
      </div>
    </div>
  );
}
