import { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { X, Banknote, CreditCard, Printer } from 'lucide-react';
import { Order } from '../../types';

interface Props {
  tableId: string;
  order: Order;
  tableName: string;
  onClose: () => void;
  onPaid: () => void;
}

export default function PaymentModal({ tableId, order, tableName, onClose, onPaid }: Props) {
  const { payTable } = useStore();
  const [method, setMethod] = useState<'gotovina' | 'kartica'>('gotovina');
  const [printDone, setPrintDone] = useState(false);

  const total = order.items.reduce((s, i) => s + i.price * i.quantity, 0);

  const handlePay = () => {
    payTable(tableId, method);
    onPaid();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h3 className="font-semibold text-gray-900">Naplata — {tableName}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{order.items.length} stavki</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          <div className="space-y-1 max-h-48 overflow-y-auto mb-4">
            {order.items.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-700">{item.quantity}× {item.name}{item.note && <span className="text-gray-400 text-xs ml-1">({item.note})</span>}</span>
                <span className="font-medium text-gray-900 shrink-0 ml-2">{(item.price * item.quantity).toLocaleString('sr-RS')}</span>
              </div>
            ))}
          </div>

          <div className="border-t pt-3 mb-4">
            <div className="flex justify-between font-bold text-lg">
              <span>Ukupno</span>
              <span>{total.toLocaleString('sr-RS')} RSD</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            <button
              onClick={() => setMethod('gotovina')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                method === 'gotovina'
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 text-gray-600 hover:border-gray-400'
              }`}
            >
              <Banknote size={16} />
              Gotovina
            </button>
            <button
              onClick={() => setMethod('kartica')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                method === 'kartica'
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 text-gray-600 hover:border-gray-400'
              }`}
            >
              <CreditCard size={16} />
              Kartica
            </button>
          </div>

          <button
            onClick={() => { setPrintDone(true); }}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm transition-all mb-3 ${
              printDone ? 'border-green-500 text-green-600 bg-green-50' : 'border-gray-300 text-gray-600 hover:border-gray-400'
            }`}
          >
            <Printer size={15} />
            {printDone ? 'Štampano' : 'Štampaj račun'}
          </button>

          <button
            onClick={handlePay}
            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors"
          >
            Naplati {total.toLocaleString('sr-RS')} RSD
          </button>
        </div>
      </div>
    </div>
  );
}
