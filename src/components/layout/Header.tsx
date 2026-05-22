import { useStore } from '../../store/StoreContext';
import RoleSwitcher from './RoleSwitcher';
import { Utensils, Bell } from 'lucide-react';

export default function Header() {
  const { rounds, role } = useStore();
  const readyCount = rounds.filter(r => r.status === 'spremno').length;

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-50 shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
          <Utensils size={16} className="text-white" />
        </div>
        <div>
          <span className="font-semibold text-gray-900 text-sm">RestoPOS</span>
          <span className="ml-2 text-xs text-green-600 font-medium">● Sistem radi</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {role === 'konobar' && readyCount > 0 && (
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-lg text-xs font-semibold animate-pulse">
            <Bell size={13} />
            Spremno za preuzimanje: {readyCount}
          </div>
        )}
        <RoleSwitcher />
      </div>
    </header>
  );
}
