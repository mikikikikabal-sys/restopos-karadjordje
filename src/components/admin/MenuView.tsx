import { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { MenuItem } from '../../types';
import { Plus, Pencil, Archive, ChevronDown, ChevronUp, X, Check } from 'lucide-react';

const CATEGORIES = ['Kafa', 'Pića', 'Hrana', 'Alkohol', 'Deserti', 'Ostalo'];

interface FormState {
  name: string;
  category: string;
  customCategory: string;
  price: string;
  tracksInventory: boolean;
}

const emptyForm: FormState = {
  name: '', category: 'Kafa', customCategory: '', price: '', tracksInventory: true,
};

export default function MenuView() {
  const { menuItems, addMenuItem, updateMenuItem, archiveMenuItem } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [showArchive, setShowArchive] = useState(false);

  const active = menuItems.filter(m => !m.archived);
  const archived = menuItems.filter(m => m.archived);
  const categories = [...new Set(active.map(m => m.category))];

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditId(item.id);
    setForm({
      name: item.name,
      category: CATEGORIES.includes(item.category) ? item.category : 'Ostalo',
      customCategory: CATEGORIES.includes(item.category) ? '' : item.category,
      price: item.price.toString(),
      tracksInventory: item.tracksInventory,
    });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.price) return;
    const category = form.category === 'Ostalo' && form.customCategory.trim()
      ? form.customCategory.trim()
      : form.category;
    const data = {
      name: form.name.trim(),
      category,
      price: parseFloat(form.price),
      tracksInventory: form.tracksInventory,
    };
    if (editId) {
      updateMenuItem(editId, data);
    } else {
      addMenuItem(data);
    }
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Meni</h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={15} />
          Dodaj artikal
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900 text-sm">{editId ? 'Izmeni artikal' : 'Novi artikal'}</h3>
            <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Naziv *</label>
              <input
                autoComplete="off"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                placeholder="Naziv artikla"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Cena (RSD) *</label>
              <input
                autoComplete="off"
                type="number"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                placeholder="0"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Kategorija</label>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {form.category === 'Ostalo' && (
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Naziv kategorije</label>
                <input
                  autoComplete="off"
                  value={form.customCategory}
                  onChange={e => setForm(f => ({ ...f, customCategory: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                  placeholder="Unesi kategoriju"
                />
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 mb-3">
            <input
              type="checkbox"
              id="tracks"
              checked={form.tracksInventory}
              onChange={e => setForm(f => ({ ...f, tracksInventory: e.target.checked }))}
              className="rounded"
            />
            <label htmlFor="tracks" className="text-sm text-gray-700">Prati kroz zalihe</label>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Check size={14} />
              Sačuvaj
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm text-gray-600 transition-colors"
            >
              Otkaži
            </button>
          </div>
        </div>
      )}

      {categories.map(cat => (
        <div key={cat} className="mb-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{cat}</h3>
          <div className="space-y-1">
            {active.filter(m => m.category === cat).map(item => (
              <div key={item.id} className="flex items-center justify-between bg-white border border-gray-100 rounded-lg px-3 py-2.5 hover:border-gray-200 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-sm font-medium text-gray-900 truncate">{item.name}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-gray-700">{item.price.toLocaleString('sr-RS')} RSD</span>
                  <button
                    onClick={() => openEdit(item)}
                    className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => archiveMenuItem(item.id)}
                    className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <Archive size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {archived.length > 0 && (
        <div className="mt-4 border border-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setShowArchive(!showArchive)}
            className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-sm"
          >
            <span className="font-medium text-gray-600">Arhiva artikala ({archived.length})</span>
            {showArchive ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
          </button>
          {showArchive && (
            <div className="divide-y divide-gray-100">
              {archived.map(item => (
                <div key={item.id} className="flex items-center justify-between px-4 py-2.5 bg-white">
                  <span className="text-sm text-gray-500 line-through">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400">{item.price.toLocaleString('sr-RS')} RSD</span>
                    <button
                      onClick={() => updateMenuItem(item.id, { archived: false })}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Vrati
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
