interface SidebarProps {
  activePage: string;
  onPageChange: (page: string) => void;
}

export default function Sidebar({ activePage, onPageChange }: SidebarProps) {
  const menuItems = [
    { id: 'vada', icon: '🥯', name: 'Vada Dispensing' },
    { id: 'idly', icon: '🍚', name: 'Idly Machine' },
    { id: 'dosamatic', icon: '🥞', name: 'Dosamatic' },
    { id: 'espresso', icon: '☕', name: 'Espresso Machine' },
  ];

  return (
    <div className="w-72 bg-slate-800 flex flex-col shadow-2xl border-r border-slate-700">
      <div className="p-6 pb-5 bg-gradient-to-br from-violet-600 to-purple-700">
        <div className="text-xl font-bold tracking-wider mb-2 text-white">
          SNFIFTEEN MACHINES
        </div>
        <h2 className="text-base font-medium flex items-center gap-2 text-white/90 tracking-widest">
          📊 DASHBOARD
        </h2>
      </div>

      <nav className="flex-1 py-5 overflow-y-auto">
        {menuItems.map((item) => (
          <div
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`px-6 py-4 cursor-pointer transition-all duration-200 flex items-center gap-4 text-base font-medium border-l-4 my-1 ${
              activePage === item.id
                ? 'bg-slate-700 border-violet-500 text-indigo-200'
                : 'border-transparent text-slate-400 hover:bg-slate-700/50 hover:text-indigo-200'
            }`}
          >
            <span className="text-3xl">{item.icon}</span>
            <span>{item.name}</span>
          </div>
        ))}
      </nav>
    </div>
  );
}
