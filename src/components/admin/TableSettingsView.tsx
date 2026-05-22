import { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';

export default function TableSettingsView() {
  const { tables, addTable, updateTableName, deleteTable, orders } = useStore();
  const [newName, setNewName] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = () => {
    if (!newName.trim()) return;
    addTable(newName.trim());
    setNewName('');
  };

  const handleSaveEdit = () => {
    if (!editId || !editName.trim()) return;
    updateTableName(editId, editName.trim());
    setEditId(null);
    setEditName('');
  };

  const handleDelete = (id: string) => {
    if (orders[id]) {
      alert('Nije moguće obrisati sto sa otvorenom narudžbinom.');
      return;
    }
    deleteTable(id);
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Podešavanje stolova</h2>

      {/* Add new table */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Dodaj novi sto</h3>
        <div className="flex gap-2">
          <input
            autoComplete="off"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
            placeholder="Npr. Sto 6, Bašta 3, VIP 1..."
          />
          <button
            onClick={handleAdd}
            disabled={!newName.trim()}
            className="flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={14} />
            Dodaj
          </button>
        </div>
      </div>

      {/* Tables list */}
      <div className="space-y-1">
        {tables.map(table => {
          const isActive = !!orders[table.id];
          return (
            <div key={table.id} className="bg-white border border-gray-100 rounded-lg px-3 py-2.5 flex items-center justify-between hover:border-gray-200 transition-colors">
              {editId === table.id ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    autoComplete="off"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleSaveEdit(); if (e.key === 'Escape') { setEditId(null); setEditName(''); } }}
                    className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-gray-500"
                    autoFocus
                  />
                  <button onClick={handleSaveEdit} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg">
                    <Check size={14} />
                  </button>
                  <button onClick={() => { setEditId(null); setEditName(''); }} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">{table.name}</span>
                    {isActive && (
                      <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-medium">Aktivan</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setEditId(table.id); setEditName(table.name); }}
                      className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(table.id)}
                      disabled={isActive}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
