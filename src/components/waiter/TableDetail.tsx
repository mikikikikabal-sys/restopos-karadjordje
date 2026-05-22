import { useState, useMemo } from 'react';
import { useStore } from '../../store/StoreContext';
import { OrderItem } from '../../types';
import { ArrowLeft, Plus, Minus, Trash2, Send, Bell, CreditCard, ChevronDown, ChevronUp } from 'lucide-react';
import PaymentModal from './PaymentModal';

interface Props {
  tableId: string;
  onBack: () => void;
}

function uid() {
  return `oi${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export default function TableDetail({ tableId, onBack }: Props) {
  const { tables, menuItems, getOrder, addRoundToTable, rounds } = useStore();
  const table = tables.find(t => t.id === tableId);
  const order = getOrder(tableId);

  const [activeCategory, setActiveCategory] = useState<string>('');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const readyRounds = rounds.filter(r => r.tableId === tableId && r.status === 'spremno');
  const activeMenuItems = menuItems.filter(m => !m.archived);
  const categories = useMemo(() => [...new Set(activeMenuItems.map(m => m.category))], [activeMenuItems]);

  const currentCategory = activeCategory || categories[0] || '';
  const categoryItems = activeMenuItems.filter(m => m.category === currentCategory);

  const addToCart = (menuItemId: string) => {
    const mi = menuItems.find(m => m.id === menuItemId);
    if (!mi) return;
    setCart(prev => [...prev, {
      id: uid(),
      menuItemId: mi.id,
      name: mi.name,
      price: mi.price,
      quantity: 1,
      note: '',
    }]);
  };

  const updateCart = (id: string, changes: Partial<OrderItem>) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, ...changes } : i));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const sendRound = () => {
    if (cart.length === 0) return;
    addRoundToTable(tableId, cart);
    setCart([]);
  };

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const orderTotal = order ? order.items.reduce((s, i) => s + i.price * i.quantity, 0) : 0;

  const toggleCategoryExpand = (cat: string) => {
    setExpandedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b bg-white shrink-0">
        <button onClick={onBack} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h2 className="font-semibold text-gray-900">{table?.name}</h2>
          {order && <p className="text-xs text-gray-500">Otvoreni račun: {orderTotal.toLocaleString('sr-RS')} RSD</p>}
        </div>
        {readyRounds.length > 0 && (
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold">
            <Bell size={12} />
            Spremno: {readyRounds.length}
          </div>
        )}
        {order && (
          <button
            onClick={() => setShowPayment(true)}
            className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
          >
            <CreditCard size={13} />
            Naplata
          </button>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Menu panel */}
        <div className="flex-1 flex flex-col overflow-hidden border-r">
          {/* Category tabs */}
          <div className="flex gap-1 p-3 overflow-x-auto shrink-0 border-b bg-gray-50">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  currentCategory === cat
                    ? 'bg-gray-900 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          {/* Menu items */}
          <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
            {categoryItems.map(item => (
              <button
                key={item.id}
                onClick={() => addToCart(item.id)}
                className="flex flex-col items-start p-3 bg-white border border-gray-200 rounded-xl hover:border-gray-400 hover:shadow-sm transition-all text-left"
              >
                <span className="text-sm font-medium text-gray-900 leading-tight">{item.name}</span>
                <span className="text-sm font-bold text-gray-700 mt-1">{item.price.toLocaleString('sr-RS')} RSD</span>
              </button>
            ))}
          </div>
        </div>

        {/* Cart / order panel */}
        <div className="w-72 flex flex-col bg-white overflow-hidden">
          {/* Cart header */}
          <div className="px-3 pt-3 pb-2 border-b shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">Nova tura</span>
              {cart.length > 0 && (
                <span className="text-xs text-gray-500">{cartTotal.toLocaleString('sr-RS')} RSD</span>
              )}
            </div>
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {cart.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4">Izaberi stavke iz menija</p>
            )}
            {cart.map(item => (
              <div key={item.id} className="bg-gray-50 rounded-lg p-2.5 space-y-2">
                <div className="flex items-start justify-between gap-1">
                  <span className="text-xs font-medium text-gray-900 leading-tight flex-1">{item.name}</span>
                  <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 shrink-0">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => item.quantity > 1 ? updateCart(item.id, { quantity: item.quantity - 1 }) : removeFromCart(item.id)}
                      className="w-6 h-6 bg-white border border-gray-200 rounded-md flex items-center justify-center hover:bg-gray-100"
                    >
                      <Minus size={10} />
                    </button>
                    <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateCart(item.id, { quantity: item.quantity + 1 })}
                      className="w-6 h-6 bg-white border border-gray-200 rounded-md flex items-center justify-center hover:bg-gray-100"
                    >
                      <Plus size={10} />
                    </button>
                  </div>
                  <span className="text-xs font-semibold text-gray-700">{(item.price * item.quantity).toLocaleString('sr-RS')}</span>
                </div>
                <input
                  type="text"
                  autoComplete="off"
                  value={item.note}
                  onChange={e => updateCart(item.id, { note: e.target.value })}
                  placeholder="Upiši napomenu za ovu stavku"
                  className="w-full text-xs border border-gray-200 rounded-md px-2 py-1 placeholder-gray-300 focus:outline-none focus:border-gray-400"
                />
              </div>
            ))}
          </div>

          {/* Send button */}
          {cart.length > 0 && (
            <div className="p-3 border-t shrink-0">
              <button
                onClick={sendRound}
                className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                <Send size={14} />
                Pošalji turu
              </button>
            </div>
          )}

          {/* Existing order */}
          {order && order.items.length > 0 && (
            <div className="border-t p-3 shrink-0">
              {order.rounds.map(round => {
                const isExpanded = expandedCategories[round.id] !== false;
                return (
                  <div key={round.id} className="mb-2">
                    <button
                      onClick={() => toggleCategoryExpand(round.id)}
                      className="w-full flex items-center justify-between text-xs text-gray-500 font-medium mb-1"
                    >
                      <span>Tura · {new Date(round.sentAt).toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' })} {round.status === 'spremno' ? '✓' : ''}</span>
                      {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                    {isExpanded && round.items.map(item => (
                      <div key={item.id} className="flex justify-between items-start text-xs py-0.5 pl-2">
                        <span className="text-gray-700">{item.quantity}× {item.name}{item.note && <span className="text-gray-400 ml-1">({item.note})</span>}</span>
                        <span className="text-gray-600 shrink-0 ml-2">{(item.price * item.quantity).toLocaleString('sr-RS')}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
              <div className="border-t pt-2 flex justify-between text-sm font-semibold">
                <span>Ukupno</span>
                <span>{orderTotal.toLocaleString('sr-RS')} RSD</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {showPayment && order && (
        <PaymentModal
          tableId={tableId}
          order={order}
          tableName={table?.name || tableId}
          onClose={() => setShowPayment(false)}
          onPaid={() => { setShowPayment(false); onBack(); }}
        />
      )}
    </div>
  );
}
