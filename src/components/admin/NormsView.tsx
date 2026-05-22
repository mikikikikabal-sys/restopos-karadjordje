import { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { Unit } from '../../types';
import { Plus, Pencil, Trash2, Check, ChevronRight } from 'lucide-react';

const UNITS: Unit[] = ['kom', 'kg', 'g', 'l', 'ml'];

export default function NormsView() {
  const { menuItems, inventoryItems, norms, addNorm, updateNorm, deleteNorm, addInventoryItem } = useStore();
  const [selectedMenuId, setSelectedMenuId] = useState('');
  const [selectedInvId, setSelectedInvId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [editNormId, setEditNormId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState('');
  const [showAddInv, setShowAddInv] = useState(false);
  const [newInvName, setNewInvName] = useState('');
  const [newInvUnit, setNewInvUnit] = useState<Unit>('kom');
  const [newInvQty, setNewInvQty] = useState('0');
  const [newInvMin, setNewInvMin] = useState('0');

  const activeMenu = menuItems.filter(m => !m.archived);
  const activeInv = inventoryItems.filter(i => !i.archived);

  const selectedMenu = activeMenu.find(m => m.id === selectedMenuId);
  const selectedInv = activeInv.find(i => i.id === selectedInvId);
  const menuNorms = selectedMenuId ? norms.filter(n => n.menuItemId === selectedMenuId) : [];

  const handleSaveNorm = () => {
    if (!selectedMenuId || !selectedInvId || !quantity) return;
    addNorm({ menuItemId: selectedMenuId, inventoryItemId: selectedInvId, quantity: parseFloat(quantity) });
    setSelectedInvId('');
    setQuantity('');
  };

  const handleAddNewInv = () => {
    if (!newInvName.trim()) return;
    const id = addInventoryItem({
      name: newInvName.trim(),
      group: 'Namirnice',
      unit: newInvUnit,
      quantity: parseFloat(newInvQty) || 0,
      minQuantity: parseFloat(newInvMin) || 0,
    });
    setSelectedInvId(id);
    setShowAddInv(false);
    setNewInvName('');
    setNewInvUnit('kom');
    setNewInvQty('0');
    setNewInvMin('0');
  };

  const saveEdit = () => {
    if (!editNormId || !editQty) return;
    updateNorm(editNormId, { quantity: parseFloat(editQty) });
    setEditNormId(null);
    setEditQty('');
  };

  const getInvItem = (id: string) => inventoryItems.find(i => i.id === id);

  const formatUnit = (unit: Unit) => unit;

  const menuCategories = [...new Set(activeMenu.map(m => m.category))];

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Normativi</h2>

      <div className="grid grid-cols-1 md:grid-cols-[minmax(260px,320px)_minmax(0,1fr)] gap-4 items-start">
        {/* Left: select menu item */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden md:sticky md:top-4">
          <div className="px-4 py-3 border-b bg-gray-50">
            <h3 className="font-semibold text-sm text-gray-800">Artikal iz menija</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Izaberi artikal, pa desno uređuj njegove normative.</p>
          </div>
          <div className="p-2.5 max-h-[32rem] overflow-y-auto">
            {menuCategories.map(cat => (
              <div key={cat} className="mb-2">
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1 px-1">{cat}</p>
                {activeMenu.filter(m => m.category === cat).map(item => (
                  <button
                    key={item.id}
                    onClick={() => { setSelectedMenuId(item.id); setSelectedInvId(''); setQuantity(''); setEditNormId(null); }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-all flex items-center justify-between ${
                      selectedMenuId === item.id
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span>{item.name}</span>
                    {norms.filter(n => n.menuItemId === item.id).length > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${selectedMenuId === item.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        {norms.filter(n => n.menuItemId === item.id).length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Right: norm editor */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50">
            <h3 className="font-semibold text-sm text-gray-800">
              {selectedMenu ? <>Normativi: <span className="text-gray-600">{selectedMenu.name}</span></> : 'Izaberi artikal'}
            </h3>
          </div>

          {!selectedMenuId ? (
            <div className="flex items-center justify-center h-40 text-sm text-gray-400">
              <ChevronRight size={16} className="mr-1" />
              Izaberi artikal iz menija
            </div>
          ) : (
            <div className="p-4">
              {/* Existing norms */}
              {menuNorms.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 font-medium mb-2">Trenutni normativi</p>
                  <div className="space-y-1">
                    {menuNorms.map(norm => {
                      const inv = getInvItem(norm.inventoryItemId);
                      if (!inv) return null;
                      if (editNormId === norm.id) {
                        return (
                          <div key={norm.id} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <p className="text-xs font-semibold text-blue-700 mb-2">
                              Menjaš normativ: {selectedMenu?.name} → {inv.name}
                            </p>
                            <div className="flex gap-2">
                              <input
                                autoComplete="off"
                                type="number"
                                value={editQty}
                                onChange={e => setEditQty(e.target.value)}
                                className="flex-1 border border-blue-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-blue-500"
                                placeholder={`Količina (${inv.unit})`}
                              />
                              <button onClick={saveEdit} className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium">
                                <Check size={12} />Sačuvaj izmenu
                              </button>
                              <button onClick={() => setEditNormId(null)} className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600">
                                Otkaži
                              </button>
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div key={norm.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                          <span className="text-sm text-gray-800">{inv.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-700">{norm.quantity} {formatUnit(inv.unit)}</span>
                            <button
                              onClick={() => { setEditNormId(norm.id); setEditQty(norm.quantity.toString()); }}
                              className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded"
                            >
                              <Pencil size={12} />
                            </button>
                            <button
                              onClick={() => deleteNorm(norm.id)}
                              className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add norm form */}
              {!editNormId && (
                <div className="border border-dashed border-gray-300 rounded-lg p-3">
                  <p className="text-xs text-gray-500 font-medium mb-2">Dodaj robu iz zaliha</p>
                  <div className="space-y-2">
                    <select
                      value={selectedInvId}
                      onChange={e => setSelectedInvId(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                    >
                      <option value="">Izaberi robu iz zaliha...</option>
                      {activeInv.map(i => <option key={i.id} value={i.id}>{i.name} ({formatUnit(i.unit)})</option>)}
                    </select>

                    {selectedInv && (
                      <div className="flex gap-2">
                        <input
                          autoComplete="off"
                          type="number"
                          value={quantity}
                          onChange={e => setQuantity(e.target.value)}
                          className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                          placeholder={`Količina (${selectedInv.unit})`}
                        />
                        <button
                          onClick={handleSaveNorm}
                          disabled={!quantity}
                          className="flex items-center gap-1 bg-gray-900 text-white px-3 py-2 rounded-lg text-xs font-medium disabled:opacity-40"
                        >
                          <Check size={12} />Sačuvaj
                        </button>
                      </div>
                    )}

                    <button
                      onClick={() => setShowAddInv(!showAddInv)}
                      className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline"
                    >
                      <Plus size={12} />
                      Dodaj novu robu ovde
                    </button>

                    {showAddInv && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2">
                        <p className="text-xs font-semibold text-blue-700">Nova roba</p>
                        <input autoComplete="off" value={newInvName} onChange={e => setNewInvName(e.target.value)}
                          className="w-full border border-blue-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-400"
                          placeholder="Naziv robe" />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <label className="space-y-1">
                            <span className="block text-[11px] font-medium text-blue-700">Jedinica mere</span>
                            <select value={newInvUnit} onChange={e => setNewInvUnit(e.target.value as Unit)}
                              className="w-full border border-blue-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-400">
                              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                          </label>
                          <label className="space-y-1">
                            <span className="block text-[11px] font-medium text-blue-700">Početno stanje ({newInvUnit})</span>
                            <input autoComplete="off" type="number" value={newInvQty} onChange={e => setNewInvQty(e.target.value)}
                              className="w-full border border-blue-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-400"
                              placeholder="0" />
                          </label>
                          <label className="space-y-1">
                            <span className="block text-[11px] font-medium text-blue-700">Minimalna zaliha ({newInvUnit})</span>
                            <input autoComplete="off" type="number" value={newInvMin} onChange={e => setNewInvMin(e.target.value)}
                              className="w-full border border-blue-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-400"
                              placeholder="0" />
                          </label>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={handleAddNewInv} className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-medium">
                            <Check size={12} />Dodaj i poveži
                          </button>
                          <button onClick={() => setShowAddInv(false)} className="px-2 py-1.5 text-xs text-gray-600">Otkaži</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-3 pt-3 border-t">
                <button
                  onClick={() => { setSelectedMenuId(''); setSelectedInvId(''); setQuantity(''); setEditNormId(null); }}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  Gotovo sa ovim artiklom / Izaberi novi artikal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
