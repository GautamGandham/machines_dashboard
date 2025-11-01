import { useState, useEffect, useRef } from 'react';
import { Play, Square, RotateCcw, AlertOctagon, Thermometer, Activity, Terminal } from 'lucide-react';

const API_BASE_URL = 'http://192.168.29.7:1880';

export default function VadaDispensing() {
  const [dispenseCount, setDispenseCount] = useState<number>(1);
  const [isDispensing, setIsDispensing] = useState<boolean>(false);
  const [oilTemp, setOilTemp] = useState<string>('--');
  const [dispensedCount, setDispensedCount] = useState<number>(0);
  const [systemStatus, setSystemStatus] = useState<'Ready' | 'Not Ready' | 'Offline'>('Offline');
  const [logs, setLogs] = useState<string[]>(['Initializing system logs...']);
  const [consoleLogs, setConsoleLogs] = useState<string[]>(['Console initialized...']);
  const [consoleOpen, setConsoleOpen] = useState<boolean>(false);

  const logsRef = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);

  const addLog = (message: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${time}] ${message}`]);
  };

  const addConsole = (message: string, type: 'info' | 'success' | 'error' | 'request' | 'response' = 'info') => {
    const timestamp = new Date().toISOString();
    const prefix = type === 'success' ? '✓' : type === 'error' ? '✗' : type === 'request' ? '→' : type === 'response' ? '←' : 'ℹ️';
    setConsoleLogs((prev) => [...prev, `[${timestamp}] ${prefix} ${message}`]);
  };

  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (consoleRef.current && consoleOpen) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [consoleLogs, consoleOpen]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        addConsole(`GET ${API_BASE_URL}/esp32status`, 'request');
        const res = await fetch(`${API_BASE_URL}/esp32status`);
        const data = await res.json();

        if (data && data.status) {
          try {
            const inner = JSON.parse(data.status);
            const temp = inner.temp ?? '--';
            const completed = inner.Completed ?? dispensedCount;

            setOilTemp(temp);
            setDispensedCount(completed);
            setSystemStatus('Ready');
            addConsole(`ESP32 Data: temp=${temp}°C, completed=${completed}`, 'response');
          } catch {
            setOilTemp('--');
            setSystemStatus('Not Ready');
            addConsole('Failed to parse ESP32 status data', 'error');
          }
        } else {
          setSystemStatus('Not Ready');
          addConsole('ESP32 not ready - no status data received', 'error');
        }
      } catch (err) {
        setSystemStatus('Offline');
        addConsole(`Failed to fetch ESP32 status: ${err}`, 'error');
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const sendAction = async (action: string) => {
    try {
      addLog(`→ Sending action: ${action}`);
      addConsole(`POST ${API_BASE_URL}/incomingData`, 'request');
      addConsole(`Payload: {"action":"${action}"}`, 'info');

      const res = await fetch(`${API_BASE_URL}/incomingData`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      addLog(`✓ Response: ${JSON.stringify(data)}`);
      addConsole(`Status: ${res.status} ${res.statusText}`, 'success');
      addConsole(`Response: ${JSON.stringify(data, null, 2)}`, 'response');

      if (action === 'RESET') {
        setDispensedCount(0);
        addConsole('Dispensed count reset to 0', 'info');
      }
    } catch (err) {
      addLog(`✗ Error: ${err}`);
      addConsole(`Error: ${err}`, 'error');
    }
  };

  const handleDispense = async () => {
    if (dispenseCount <= 0 || systemStatus !== 'Ready' || isDispensing) return;

    try {
      setIsDispensing(true);
      addLog(`→ Dispensing ${dispenseCount} vadas...`);
      addConsole(`POST ${API_BASE_URL}/incomingData`, 'request');
      addConsole(`Payload: {"action":"dispense","count":${dispenseCount}}`, 'info');

      const res = await fetch(`${API_BASE_URL}/incomingData`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'dispense', count: parseInt(String(dispenseCount)) }),
      });

      const data = await res.json();
      addLog('✓ Dispense started successfully');
      addConsole(`Status: ${res.status} ${res.statusText}`, 'success');
      addConsole(`Response: ${JSON.stringify(data, null, 2)}`, 'response');

      setDispensedCount((prev) => prev + dispenseCount);
      addConsole(`Total dispensed count updated: ${dispensedCount + dispenseCount}`, 'info');

      setTimeout(() => setIsDispensing(false), 3000);
    } catch (err) {
      addLog(`✗ Error: ${err}`);
      addConsole(`Error: ${err}`, 'error');
      setIsDispensing(false);
    }
  };

  const canDispense = systemStatus === 'Ready' && parseInt(oilTemp) >= 200;

  return (
    <div className="h-full flex flex-col">
      <div className="bg-slate-900 px-10 py-8 border-b-2 border-slate-700 flex justify-between items-center">
        <h1 className="text-4xl text-indigo-100 font-semibold flex items-center gap-4">
          🥯 Vada Dispensing System
        </h1>
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium shadow-lg ${
            systemStatus === 'Ready'
              ? 'bg-green-500 text-white shadow-green-500/50'
              : 'bg-red-500 text-white shadow-red-500/50'
          }`}
        >
          <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
          <span>{systemStatus}</span>
        </div>
      </div>

      <div className="flex-1 p-10 overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-3 gap-6">
              <MetricCard icon="🌡️" label="Oil Temperature" value={oilTemp} unit="°C" />
              <MetricCard icon="📊" label="Dispensed Count" value={String(dispensedCount)} unit="" />
              <MetricCard
                icon="⚡"
                label="System Status"
                value="Operational"
                unit=""
                valueClass="text-2xl text-green-400"
              />
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-700">
              <div className="flex items-center gap-3 mb-4 text-indigo-100 text-xl font-semibold">
                <Activity className="w-6 h-6 text-cyan-400" />
                <span>System Activity Logs</span>
              </div>
              <div
                ref={logsRef}
                className="bg-slate-950 text-green-400 p-5 rounded-xl font-mono text-xs leading-relaxed h-96 overflow-y-auto border border-slate-800"
              >
                {logs.map((log, i) => (
                  <div key={i} dangerouslySetInnerHTML={{ __html: log }} />
                ))}
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
              <div
                className="px-6 py-5 bg-slate-800 border-b-2 border-slate-700 flex justify-between items-center cursor-pointer hover:bg-slate-700 transition-colors"
                onClick={() => setConsoleOpen(!consoleOpen)}
              >
                <div className="flex items-center gap-3 text-indigo-100 text-xl font-semibold">
                  <Terminal className="w-6 h-6 text-cyan-400" />
                  <span>Console Messages</span>
                </div>
                <button className="px-4 py-2 bg-gradient-to-r from-violet-500 to-purple-600 rounded-lg text-sm font-medium flex items-center gap-2 shadow-lg shadow-violet-500/30 hover:-translate-y-0.5 transition-transform">
                  <span className={`text-xs transition-transform ${consoleOpen ? 'rotate-180' : ''}`}>
                    ▼
                  </span>
                  <span>{consoleOpen ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              {consoleOpen && (
                <div
                  ref={consoleRef}
                  className="bg-slate-950 text-blue-400 p-5 font-mono text-xs leading-loose max-h-96 overflow-y-auto"
                >
                  {consoleLogs.map((log, i) => (
                    <div key={i}>{log}</div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl p-8 border-2 border-cyan-500/30 h-fit">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-8 text-center tracking-wide">
              CONTROL PANEL
            </h2>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-cyan-300 text-base font-semibold mb-2">
                    Dispense Count
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={dispenseCount}
                    onChange={(e) => setDispenseCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-24 px-3 py-2 text-xl font-bold text-center border-2 border-cyan-500/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 bg-slate-800 text-white shadow-inner"
                    disabled={isDispensing}
                  />
                </div>

                {isDispensing && (
                  <div className="flex items-center justify-center">
                    <div className="relative">
                      <div className="w-40 h-40 relative">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative">
                            <div className="text-7xl">🍲</div>
                            <div
                              className="absolute top-0 right-0 text-4xl animate-stir"
                              style={{ transformOrigin: 'bottom center' }}
                            >
                              🥄
                            </div>
                          </div>
                        </div>
                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 flex gap-2">
                          <div className="text-2xl animate-float opacity-70">💨</div>
                          <div
                            className="text-2xl animate-float opacity-60"
                            style={{ animationDelay: '0.3s' }}
                          >
                            💨
                          </div>
                          <div
                            className="text-2xl animate-float opacity-50"
                            style={{ animationDelay: '0.6s' }}
                          >
                            💨
                          </div>
                        </div>
                      </div>
                      <p className="text-center text-cyan-400 font-bold text-sm mt-2 animate-pulse">
                        Cooking Vada...
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-4">
                <button
                  onClick={handleDispense}
                  disabled={!canDispense || isDispensing}
                  className={`relative group w-24 h-24 rounded-full font-bold text-sm shadow-2xl transform transition-all duration-200 ${
                    canDispense && !isDispensing
                      ? 'bg-gradient-to-br from-green-400 to-emerald-600 hover:from-green-500 hover:to-emerald-700 hover:scale-105 active:scale-95 text-white shadow-green-500/50'
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  } border-2 ${canDispense && !isDispensing ? 'border-green-400' : 'border-slate-600'}`}
                >
                  <div className="flex flex-col items-center justify-center">
                    <Play className="w-8 h-8 mb-1" fill="currentColor" />
                    <span className="text-xs">DISPENSE</span>
                  </div>
                </button>

                <button
                  onClick={() => sendAction('stop')}
                  disabled={!isDispensing}
                  className={`relative group w-24 h-24 rounded-full font-bold text-sm shadow-2xl transform transition-all duration-200 ${
                    isDispensing
                      ? 'bg-gradient-to-br from-yellow-400 to-amber-600 hover:from-yellow-500 hover:to-amber-700 hover:scale-105 active:scale-95 text-white shadow-yellow-500/50'
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  } border-2 ${isDispensing ? 'border-yellow-400' : 'border-slate-600'}`}
                >
                  <div className="flex flex-col items-center justify-center">
                    <Square className="w-8 h-8 mb-1" fill="currentColor" />
                    <span className="text-xs">STOP</span>
                  </div>
                </button>

                <button
                  onClick={() => sendAction('RESET')}
                  className="relative group w-24 h-24 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 hover:from-cyan-500 hover:to-blue-700 text-white font-bold text-sm shadow-2xl hover:scale-105 active:scale-95 transform transition-all duration-200 border-2 border-cyan-400 shadow-cyan-500/50"
                >
                  <div className="flex flex-col items-center justify-center">
                    <RotateCcw className="w-8 h-8 mb-1" />
                    <span className="text-xs">RESET</span>
                  </div>
                </button>

                <button
                  onClick={() => sendAction('EMGSTOP')}
                  className="relative group w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white font-bold text-sm shadow-2xl hover:scale-105 active:scale-95 transform transition-all duration-200 border-2 border-red-400 animate-pulse shadow-red-500/50"
                >
                  <div className="flex flex-col items-center justify-center">
                    <AlertOctagon className="w-8 h-8 mb-1" />
                    <span className="text-xs">EMERGENCY</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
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
  valueClass = 'text-4xl text-indigo-100',
}: {
  icon: string;
  label: string;
  value: string;
  unit: string;
  valueClass?: string;
}) {
  return (
    <div className="bg-slate-900 p-6 rounded-2xl shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-violet-500/20 border border-slate-700 hover:border-violet-500">
      <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-700 rounded-xl flex items-center justify-center text-2xl mb-4 shadow-lg shadow-violet-500/30">
        {icon}
      </div>
      <div className="text-sm text-slate-400 font-semibold mb-2 uppercase tracking-wide">{label}</div>
      <div className={`font-bold ${valueClass}`}>
        {value}
        <span className="text-lg text-slate-500 font-medium ml-2">{unit}</span>
      </div>
    </div>
  );
}
