import { useStore } from '../../store/StoreContext';
import { UserRole } from '../../types';
import { User, ChefHat, LayoutDashboard } from 'lucide-react';

const roles: { value: UserRole; label: string; icon: React.ReactNode }[] = [
  { value: 'konobar', label: 'Konobar', icon: <User size={14} /> },
  { value: 'sank', label: 'Šank / Kuhinja', icon: <ChefHat size={14} /> },
  { value: 'admin', label: 'Gazda / Admin', icon: <LayoutDashboard size={14} /> },
];

export default function RoleSwitcher() {
  const { role, setRole } = useStore();

  return (
    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
      {roles.map(r => (
        <button
          key={r.value}
          onClick={() => setRole(r.value)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            role === r.value
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {r.icon}
          {r.label}
        </button>
      ))}
    </div>
  );
}
