import { useState } from 'react';
import Sidebar from './components/Sidebar';
import VadaDispensing from './pages/VadaDispensing';
import IdlyMachine from './pages/IdlyMachine';
import Dosamatic from './pages/Dosamatic';
import EspressoMachine from './pages/EspressoMachine';

function App() {
  const [activePage, setActivePage] = useState<string>('vada');

  const renderPage = () => {
    switch (activePage) {
      case 'vada':
        return <VadaDispensing />;
      case 'idly':
        return <IdlyMachine />;
      case 'dosamatic':
        return <Dosamatic />;
      case 'espresso':
        return <EspressoMachine />;
      default:
        return <VadaDispensing />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-800 overflow-hidden">
      <Sidebar activePage={activePage} onPageChange={setActivePage} />
      <main className="flex-1 overflow-hidden bg-slate-800 m-5 rounded-3xl shadow-2xl border border-slate-700">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
