import { UtensilsCrossed, BookOpen, Package, Link, BarChart2, Settings, Layout } from 'lucide-react';
import { useStore } from '../../store/StoreContext';

export type AdminTab = 'stolovi' | 'meni' | 'zalihe' | 'normativi' | 'izvestaj' | 'podesavanje-stolova' | 'podesavanja';

interface Props {
  activeTab: AdminTab;
  setActiveTab: (t: AdminTab) => void;
}

const adminTabs: { value: AdminTab; label: string; icon: React.ReactNode }[] = [
  { value: 'stolovi', label: 'Stolovi', icon: <UtensilsCrossed size={18} /> },
  { value: 'meni', label: 'Meni', icon: <BookOpen size={18} /> },
  { value: 'zalihe', label: 'Zalihe', icon: <Package size={18} /> },
  { value: 'normativi', label: 'Normativi', icon: <Link size={18} /> },
  { value: 'izvestaj', label: 'Izveštaj', icon: <BarChart2 size={18} /> },
  { value: 'podesavanje-stolova', label: 'Podešavanje stolova', icon: <Layout size={18} /> },
  { value: 'podesavanja', label: 'Podešavanja', icon: <Settings size={18} /> },
];

export default function Sidebar({ activeTab, setActiveTab }: Props) {
  const { role } = useStore();
  if (role !== 'admin') return null;

  return (
    <aside className="w-52 bg-gray-950 text-white flex flex-col shrink-0">
      <nav className="flex-1 py-4 overflow-y-auto">
        {adminTabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all ${
              activeTab === tab.value
                ? 'bg-gray-800 text-white font-medium'
                : 'text-gray-400 hover:text-white hover:bg-gray-900'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
