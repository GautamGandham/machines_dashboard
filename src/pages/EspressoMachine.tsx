import { useEffect, useState } from 'react';
import { Coffee, Droplets } from 'lucide-react';

const API_BASE_URL = 'http://192.168.29.7:1880';

interface CoffeeCount {
  blackCoffee: number;
  espresso: number;
  cappuccino: number;
  latte: number;
  americano: number;
  mocha: number;
}

export default function EspressoMachine() {
  const [beansQuantity, setBeansQuantity] = useState<number>(0);
  const [waterLevel, setWaterLevel] = useState<number>(0);
  const [coffeeCount, setCoffeeCount] = useState<CoffeeCount>({
    blackCoffee: 0,
    espresso: 0,
    cappuccino: 0,
    latte: 0,
    americano: 0,
    mocha: 0,
  });

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/esp32statusEspresso`);
        const data = await res.json();

        if (data && data.status) {
          try {
            const inner = JSON.parse(data.status);
            setBeansQuantity(inner.beansQuantity ?? 0);
            setWaterLevel(inner.waterLevel ?? 0);
            setCoffeeCount(
              inner.coffeeCount ?? {
                blackCoffee: 0,
                espresso: 0,
                cappuccino: 0,
                latte: 0,
                americano: 0,
                mocha: 0,
              }
            );
          } catch {
            setBeansQuantity(0);
            setWaterLevel(0);
          }
        }
      } catch (err) {
        console.error('Failed to fetch Espresso status:', err);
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

  const getLevelStatus = (level: number) => {
    if (level < 30) return { text: 'Low', color: 'text-red-400' };
    if (level < 60) return { text: 'Medium', color: 'text-orange-400' };
    return { text: 'Enough', color: 'text-green-400' };
  };

  const beansStatus = getLevelStatus(beansQuantity);
  const waterStatus = getLevelStatus(waterLevel);

  return (
    <div className="h-full flex flex-col">
      <div className="bg-slate-900 px-10 py-8 border-b-2 border-slate-700 flex justify-between items-center">
        <h1 className="text-4xl text-indigo-100 font-semibold flex items-center gap-4">
          ☕ Espresso Machine System
        </h1>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-full text-sm font-medium shadow-lg shadow-green-500/50">
          <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
          <span>Operational</span>
        </div>
      </div>

      <div className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-900 rounded-2xl p-10 shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-violet-500/20 border border-slate-700 hover:border-violet-500 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-600"></div>
              <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-700 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-violet-500/30">
                <span className="text-4xl">🫘</span>
              </div>
              <div className="text-base text-slate-400 font-semibold mb-4 uppercase tracking-wide">
                Beans Quantity
              </div>
              <div className="text-5xl font-bold text-indigo-100 mb-2">{beansQuantity}%</div>
              <div className={`text-xl font-medium mb-4 ${beansStatus.color}`}>
                {beansStatus.text}
              </div>
              <div className="w-full bg-slate-800 rounded-full h-8 overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all duration-500 ${getLevelClass(beansQuantity)} flex items-center justify-center text-white font-semibold text-sm`}
                  style={{ width: `${beansQuantity}%` }}
                >
                  {beansQuantity}%
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-10 shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-violet-500/20 border border-slate-700 hover:border-violet-500 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-600"></div>
              <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-700 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-violet-500/30">
                <Droplets className="w-10 h-10" />
              </div>
              <div className="text-base text-slate-400 font-semibold mb-4 uppercase tracking-wide">
                Water Level
              </div>
              <div className="text-5xl font-bold text-indigo-100 mb-2">{waterLevel}%</div>
              <div className={`text-xl font-medium mb-4 ${waterStatus.color}`}>
                {waterStatus.text}
              </div>
              <div className="w-full bg-slate-800 rounded-full h-8 overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all duration-500 ${getLevelClass(waterLevel)} flex items-center justify-center text-white font-semibold text-sm`}
                  style={{ width: `${waterLevel}%` }}
                >
                  {waterLevel}%
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-indigo-100 text-3xl font-semibold mb-6 text-center">
              ☕ Today's Coffee Count
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              <CoffeeCounter type="Black Coffee" count={coffeeCount.blackCoffee} />
              <CoffeeCounter type="Espresso" count={coffeeCount.espresso} />
              <CoffeeCounter type="Cappuccino" count={coffeeCount.cappuccino} />
              <CoffeeCounter type="Latte" count={coffeeCount.latte} />
              <CoffeeCounter type="Americano" count={coffeeCount.americano} />
              <CoffeeCounter type="Mocha" count={coffeeCount.mocha} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CoffeeCounter({ type, count }: { type: string; count: number }) {
  return (
    <div className="bg-slate-900 rounded-2xl p-8 shadow-xl border border-slate-700 hover:border-violet-500 transition-all duration-300 hover:-translate-y-1 text-center">
      <div className="text-base text-slate-400 font-semibold mb-4 uppercase tracking-wide">
        {type}
      </div>
      <div className="text-4xl font-bold text-indigo-100">{count}</div>
    </div>
  );
}
