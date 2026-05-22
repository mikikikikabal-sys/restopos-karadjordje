import { useStore } from '../../store/StoreContext';
import { Clock, CheckCircle, ChefHat } from 'lucide-react';

export default function KitchenView() {
  const { rounds, updateRoundStatus, settings } = useStore();

  if (!settings.sankEnabled) {
    return (
      <div className="flex-1 flex items-center justify-center text-center p-8">
        <div>
          <ChefHat size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">Šank / Kuhinja je isključena u podešavanjima</p>
        </div>
      </div>
    );
  }

  const activeRounds = rounds.filter(r => r.status === 'ceka' || r.status === 'spremno');
  const waiting = activeRounds.filter(r => r.status === 'ceka');
  const ready = activeRounds.filter(r => r.status === 'spremno');

  if (activeRounds.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-center p-8">
        <div>
          <ChefHat size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">Nema aktivnih tura</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      {waiting.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Clock size={16} className="text-orange-500" />
            <h2 className="font-semibold text-gray-900">Čeka pripremu ({waiting.length})</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {waiting.map(round => (
              <RoundCard key={round.id} round={round} onMarkReady={() => updateRoundStatus(round.id, 'spremno')} />
            ))}
          </div>
        </section>
      )}

      {ready.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={16} className="text-green-500" />
            <h2 className="font-semibold text-gray-900">Spremno ({ready.length})</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {ready.map(round => (
              <RoundCard key={round.id} round={round} isReady />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

interface RoundCardProps {
  round: ReturnType<typeof useStore>['rounds'][0];
  onMarkReady?: () => void;
  isReady?: boolean;
}

function RoundCard({ round, onMarkReady, isReady }: RoundCardProps) {
  const sentAt = new Date(round.sentAt);
  const now = new Date();
  const diffMin = Math.floor((now.getTime() - sentAt.getTime()) / 60000);

  return (
    <div className={`rounded-xl border-2 p-4 ${isReady ? 'border-green-400 bg-green-50' : 'border-orange-300 bg-orange-50'}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="font-bold text-gray-900">{round.tableName}</span>
        <span className={`text-xs font-medium ${diffMin > 10 ? 'text-red-500' : 'text-gray-500'}`}>
          {diffMin === 0 ? 'sad' : `${diffMin} min`}
        </span>
      </div>

      <div className="space-y-1.5 mb-3">
        {round.items.filter(i => i.quantity > 0).map(item => (
          <div key={item.id}>
            <div className="flex gap-2 text-sm">
              <span className="font-bold text-gray-900 shrink-0">{item.quantity}×</span>
              <span className="font-medium text-gray-800">{item.name}</span>
            </div>
            {item.note && (
              <div className="ml-6 text-xs text-orange-700 bg-orange-100 rounded px-1.5 py-0.5 mt-0.5 inline-block">
                {item.note}
              </div>
            )}
          </div>
        ))}
      </div>

      {!isReady && onMarkReady && (
        <button
          onClick={onMarkReady}
          className="w-full py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          Označi kao Spremno
        </button>
      )}
      {isReady && (
        <div className="flex items-center justify-center gap-1.5 text-green-700 text-sm font-medium">
          <CheckCircle size={14} />
          Spremno
        </div>
      )}
    </div>
  );
}
