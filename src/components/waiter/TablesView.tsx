import { useStore } from '../../store/StoreContext';
import { Bell } from 'lucide-react';

interface Props {
  onSelectTable: (id: string) => void;
}

export default function TablesView({ onSelectTable }: Props) {
  const { tables, orders, rounds } = useStore();

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Stolovi</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {tables.map(table => {
          const order = orders[table.id];
          const total = order ? order.items.reduce((s, i) => s + i.price * i.quantity, 0) : 0;
          const hasReady = rounds.some(r => r.tableId === table.id && r.status === 'spremno');
          const isActive = table.status === 'aktivan';

          return (
            <button
              key={table.id}
              onClick={() => onSelectTable(table.id)}
              className={`relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all min-h-[100px] ${
                isActive
                  ? 'bg-gray-900 border-gray-900 text-white shadow-lg'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400 hover:shadow-sm'
              }`}
            >
              {hasReady && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center shadow">
                  <Bell size={10} className="text-white" />
                </div>
              )}
              <span className="text-sm font-semibold">{table.name}</span>
              {isActive && (
                <span className="text-lg font-bold mt-1">
                  {total.toLocaleString('sr-RS')} RSD
                </span>
              )}
              {!isActive && (
                <span className="text-xs mt-1 text-gray-400">Slobodan</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
