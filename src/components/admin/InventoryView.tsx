import { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { InventoryItem, Unit } from '../../types';
import { Pencil, Archive, ChevronDown, ChevronUp, X, Check, AlertTriangle, History } from 'lucide-react';

const UNITS: Unit[] = ['kom', 'kg', 'g', 'l', 'ml'];
const INVENTORY_GROUPS = ['Namirnice', 'Pića', 'Meso', 'Povrće', 'Voće', 'Mlečni proizvodi', 'Začini', 'Ostalo'];

const OTPIS_REASONS = ['Razbijena / pukla ambalaža', 'Pokvareno', 'Istekao rok trajanja', 'Prosuto', 'Gratis / počast', 'Drugo'];
const KOREKCIJA_REASONS = ['Razlika na popisu', 'Greška u prethodnom unosu', 'Usklađivanje početnog stanja', 'Drugo'];

type ActiveAction = 'nova' | 'dopuni' | 'otpis' | 'korekcija' | 'izmeni' | null;

interface FormState {
  name: string;
  group: string;
  customGroup: string;
  unit: Unit;
  quantity: string;
  minQuantity: string;
}

const emptyForm: FormState = {
  name: '', group: 'Namirnice', customGroup: '', unit: 'kom', quantity: '0', minQuantity: '0',
};

export default function InventoryView() {
  const { inventoryItems, addInventoryItem, updateInventoryItem, archiveInventoryItem, addInventoryMovement, movements } = useStore();
  const [activeAction, setActiveAction] = useState<ActiveAction>(null);
  const [selectedItem, setSelectedItem] = useState<string>('');
  const [form, setForm] = useState<FormState>(emptyForm);
  const [actionQty, setActionQty] = useState('');
  const [actionReason, setActionReason] = useState('');
  const [actionCustomReason, setActionCustomReason] = useState('');
  const [showArchive, setShowArchive] = useState(false);
  const [showMovements, setShowMovements] = useState(false);
  const [expandedMovement, setExpandedMovement] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormState>(emptyForm);

  const active = inventoryItems.filter(i => !i.archived);
  const archived = inventoryItems.filter(i => i.archived);
  const groups = [...new Set(active.map(i => i.group))];

  const getItem = (id: string) => inventoryItems.find(i => i.id === id);

  const handleAddNew = () => {
    if (!form.name.trim()) return;
    const group = form.group === 'Ostalo' && form.customGroup.trim() ? form.customGroup.trim() : form.group;
    addInventoryItem({
      name: form.name.trim(),
      group,
      unit: form.unit,
      quantity: parseFloat(form.quantity) || 0,
      minQuantity: parseFloat(form.minQuantity) || 0,
    });
    setForm(emptyForm);
    setActiveAction(null);
  };

  const handleDopuna = () => {
    if (!selectedItem || !actionQty) return;
    addInventoryMovement(selectedItem, 'dopuna', parseFloat(actionQty), undefined, undefined);
    setSelectedItem('');
    setActionQty('');
    setActiveAction(null);
  };

  const handleOtpis = () => {
    if (!selectedItem || !actionQty || !actionReason) return;
    const reason = actionReason === 'Drugo' ? actionCustomReason : actionReason;
    addInventoryMovement(selectedItem, 'otpis', parseFloat(actionQty), reason, undefined);
    setSelectedItem('');
    setActionQty('');
    setActionReason('');
    setActionCustomReason('');
    setActiveAction(null);
  };

  const handleKorekcija = () => {
    if (!selectedItem || !actionQty || !actionReason) return;
    const reason = actionReason === 'Drugo' ? actionCustomReason : actionReason;
    addInventoryMovement(selectedItem, 'korekcija', parseFloat(actionQty), reason, undefined);
    setSelectedItem('');
    setActionQty('');
    setActionReason('');
    setActionCustomReason('');
    setActiveAction(null);
  };

  const openEdit = (item: InventoryItem) => {
    setEditId(item.id);
    setEditForm({
      name: item.name,
      group: INVENTORY_GROUPS.includes(item.group) ? item.group : 'Ostalo',
      customGroup: INVENTORY_GROUPS.includes(item.group) ? '' : item.group,
      unit: item.unit,
      quantity: item.quantity.toString(),
      minQuantity: item.minQuantity.toString(),
    });
    setActiveAction('izmeni');
  };

  const saveEdit = () => {
    if (!editId || !editForm.name.trim()) return;
    const group = editForm.group === 'Ostalo' && editForm.customGroup.trim() ? editForm.customGroup.trim() : editForm.group;
    updateInventoryItem(editId, {
      name: editForm.name.trim(),
      group,
      unit: editForm.unit,
      minQuantity: parseFloat(editForm.minQuantity) || 0,
    });
    setEditId(null);
    setActiveAction(null);
  };

  const actionItem = selectedItem ? getItem(selectedItem) : null;

  const movToShow = movements.filter(m => m.type !== 'prodaja' || m.inventoryItemId === 'sale')
    .slice()
    .reverse()
    .slice(0, 100);

  const formatQty = (qty: number, unit: Unit) => {
    if (qty < 0.001) return `${(qty * 1000).toFixed(1)} ${unit === 'kg' ? 'g' : unit === 'l' ? 'ml' : unit}`;
    return `${qty % 1 === 0 ? qty : qty.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')} ${unit}`;
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Zalihe</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowMovements(!showMovements)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${showMovements ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}
          >
            <History size={14} />
            Kretanja
          </button>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(['nova', 'dopuni', 'otpis', 'korekcija'] as const).map(action => (
          <button
            key={action}
            onClick={() => { setActiveAction(activeAction === action ? null : action); setSelectedItem(''); setActionQty(''); setActionReason(''); }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
              activeAction === action
                ? 'border-gray-900 bg-gray-900 text-white'
                : 'border-gray-200 text-gray-600 hover:border-gray-400 bg-white'
            }`}
          >
            {action === 'nova' ? '+ Nova roba' : action === 'dopuni' ? 'Dopuni' : action === 'otpis' ? 'Otpis' : 'Korekcija'}
          </button>
        ))}
      </div>

      {/* Action panels */}
      {activeAction === 'nova' && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900 text-sm">Nova roba</h3>
            <button onClick={() => setActiveAction(null)}><X size={16} className="text-gray-400" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="text-xs text-gray-500 mb-1 block">Naziv *</label>
              <input autoComplete="off" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400" placeholder="Naziv robe" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Grupa</label>
              <select value={form.group} onChange={e => setForm(f => ({...f, group: e.target.value}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400">
                {INVENTORY_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            {form.group === 'Ostalo' && (
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Naziv grupe</label>
                <input autoComplete="off" value={form.customGroup} onChange={e => setForm(f => ({...f, customGroup: e.target.value}))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400" placeholder="Unesi grupu" />
              </div>
            )}
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Jedinica mere</label>
              <select value={form.unit} onChange={e => setForm(f => ({...f, unit: e.target.value as Unit}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400">
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Početno stanje ({form.unit})</label>
              <input autoComplete="off" type="number" value={form.quantity} onChange={e => setForm(f => ({...f, quantity: e.target.value}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Minimalna zaliha ({form.unit})</label>
              <input autoComplete="off" type="number" value={form.minQuantity} onChange={e => setForm(f => ({...f, minQuantity: e.target.value}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleAddNew} className="flex items-center gap-1.5 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium"><Check size={14} />Dodaj robu</button>
            <button onClick={() => setActiveAction(null)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Otkaži</button>
          </div>
        </div>
      )}

      {(activeAction === 'dopuni' || activeAction === 'otpis' || activeAction === 'korekcija') && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900 text-sm">
              {activeAction === 'dopuni' ? 'Dopuna robe' : activeAction === 'otpis' ? 'Otpis robe' : 'Korekcija stanja'}
            </h3>
            <button onClick={() => setActiveAction(null)}><X size={16} className="text-gray-400" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="text-xs text-gray-500 mb-1 block">Roba</label>
              <select value={selectedItem} onChange={e => setSelectedItem(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400">
                <option value="">Izaberi robu...</option>
                {active.map(i => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">
                {activeAction === 'korekcija'
                  ? `Tačno stanje (${actionItem?.unit || 'jed. mere'})`
                  : `Količina za ${activeAction === 'dopuni' ? 'dopunu' : 'otpis'} (${actionItem?.unit || 'jed. mere'})`}
              </label>
              <input autoComplete="off" type="number" value={actionQty} onChange={e => setActionQty(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                placeholder="0" />
            </div>
            {(activeAction === 'otpis' || activeAction === 'korekcija') && (
              <>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs text-gray-500 mb-1 block">Razlog</label>
                  <select value={actionReason} onChange={e => setActionReason(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400">
                    <option value="">Izaberi razlog...</option>
                    {(activeAction === 'otpis' ? OTPIS_REASONS : KOREKCIJA_REASONS).map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                {actionReason === 'Drugo' && (
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs text-gray-500 mb-1 block">Opišite razlog</label>
                    <input autoComplete="off" value={actionCustomReason} onChange={e => setActionCustomReason(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400" placeholder="Upiši razlog..." />
                  </div>
                )}
              </>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={activeAction === 'dopuni' ? handleDopuna : activeAction === 'otpis' ? handleOtpis : handleKorekcija}
              className="flex items-center gap-1.5 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              <Check size={14} />Sačuvaj
            </button>
            <button onClick={() => setActiveAction(null)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Otkaži</button>
          </div>
        </div>
      )}

      {activeAction === 'izmeni' && editId && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900 text-sm">Izmeni robu</h3>
            <button onClick={() => { setActiveAction(null); setEditId(null); }}><X size={16} className="text-gray-400" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Naziv</label>
              <input autoComplete="off" value={editForm.name} onChange={e => setEditForm(f => ({...f, name: e.target.value}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Jedinica mere</label>
              <select value={editForm.unit} onChange={e => setEditForm(f => ({...f, unit: e.target.value as Unit}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400">
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Minimalna zaliha ({editForm.unit})</label>
              <input autoComplete="off" type="number" value={editForm.minQuantity} onChange={e => setEditForm(f => ({...f, minQuantity: e.target.value}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Grupa</label>
              <select value={editForm.group} onChange={e => setEditForm(f => ({...f, group: e.target.value}))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400">
                {INVENTORY_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={saveEdit} className="flex items-center gap-1.5 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium"><Check size={14} />Sačuvaj izmenu</button>
            <button onClick={() => { setActiveAction(null); setEditId(null); }} className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Otkaži</button>
          </div>
        </div>
      )}

      {/* Movements panel */}
      {showMovements && (
        <div className="bg-white border border-gray-200 rounded-xl mb-4 overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-sm">Kretanja robe</h3>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {movToShow.length === 0 && <p className="text-xs text-gray-400 text-center py-6">Nema kretanja</p>}
            {movToShow.map(mov => {
              const item = mov.inventoryItemId === 'sale' ? null : getItem(mov.inventoryItemId);
              const isSale = mov.type === 'prodaja';
              return (
                <div key={mov.id} className="border-b last:border-0">
                  <div
                    className={`flex items-center justify-between px-4 py-2.5 ${isSale ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                    onClick={() => isSale && setExpandedMovement(expandedMovement === mov.id ? null : mov.id)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
                        mov.type === 'dopuna' ? 'bg-green-100 text-green-700' :
                        mov.type === 'otpis' ? 'bg-red-100 text-red-700' :
                        mov.type === 'korekcija' ? 'bg-blue-100 text-blue-700' :
                        mov.type === 'prodaja' ? 'bg-gray-100 text-gray-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {mov.type === 'prodaja' ? 'Prodaja' : mov.type === 'pocetno' ? 'Poč.' : mov.type === 'dopuna' ? 'Dop.' : mov.type === 'otpis' ? 'Otpis' : 'Kor.'}
                      </span>
                      <span className="text-sm text-gray-800 truncate">
                        {isSale ? (mov.reason || 'Prodaja') : item?.name}
                      </span>
                      {mov.reason && !isSale && <span className="text-xs text-gray-400 truncate">· {mov.reason}</span>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!isSale && item && (
                        <span className={`text-sm font-medium ${mov.type === 'otpis' ? 'text-red-600' : mov.type === 'dopuna' ? 'text-green-600' : 'text-blue-600'}`}>
                          {mov.type === 'otpis' ? '-' : mov.type === 'dopuna' ? '+' : '='}{formatQty(mov.quantity, item.unit)}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">{new Date(mov.date).toLocaleString('sr-RS', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                      {isSale && (expandedMovement === mov.id ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />)}
                    </div>
                  </div>
                  {isSale && expandedMovement === mov.id && mov.details && (
                    <div className="px-8 pb-2 space-y-0.5">
                      {mov.details.map((d, i) => (
                        <div key={i} className="flex justify-between text-xs text-gray-600">
                          <span>{d.name}</span>
                          <span className="text-red-500">−{formatQty(d.quantity, d.unit)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active inventory */}
      <div className="space-y-4">
        {groups.map(group => (
          <div key={group}>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{group}</h3>
            <div className="space-y-1">
              {active.filter(i => i.group === group).map(item => {
                const isLow = item.quantity <= item.minQuantity;
                return (
                  <div key={item.id} className={`flex items-center justify-between bg-white border rounded-lg px-3 py-2.5 transition-colors ${isLow ? 'border-amber-200 bg-amber-50' : 'border-gray-100 hover:border-gray-200'}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {isLow && <AlertTriangle size={13} className="text-amber-500 shrink-0" />}
                      <span className="text-sm font-medium text-gray-900 truncate">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <span className={`text-sm font-bold ${isLow ? 'text-amber-600' : 'text-gray-900'}`}>
                          {formatQty(item.quantity, item.unit)}
                        </span>
                        <span className="text-xs text-gray-400 ml-1">/ min {formatQty(item.minQuantity, item.unit)}</span>
                      </div>
                      <button onClick={() => openEdit(item)} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => archiveInventoryItem(item.id)} className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                        <Archive size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {archived.length > 0 && (
        <div className="mt-4 border border-gray-200 rounded-xl overflow-hidden">
          <button onClick={() => setShowArchive(!showArchive)}
            className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-sm">
            <span className="font-medium text-gray-600">Arhiva robe ({archived.length})</span>
            {showArchive ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
          </button>
          {showArchive && archived.map(item => (
            <div key={item.id} className="flex items-center justify-between px-4 py-2.5 border-t">
              <span className="text-sm text-gray-500 line-through">{item.name}</span>
              <button onClick={() => updateInventoryItem(item.id, { archived: false })} className="text-xs text-blue-600 hover:underline">Vrati</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
