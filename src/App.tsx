import { useState } from 'react';
import { StoreProvider, useStore } from './store/StoreContext';
import Header from './components/layout/Header';
import Sidebar, { AdminTab } from './components/layout/Sidebar';
import TablesView from './components/waiter/TablesView';
import TableDetail from './components/waiter/TableDetail';
import KitchenView from './components/kitchen/KitchenView';
import AdminTablesView from './components/admin/AdminTablesView';
import MenuView from './components/admin/MenuView';
import InventoryView from './components/admin/InventoryView';
import NormsView from './components/admin/NormsView';
import ReportsView from './components/admin/ReportsView';
import TableSettingsView from './components/admin/TableSettingsView';
import SettingsView from './components/admin/SettingsView';

function AppContent() {
  const { role } = useStore();
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<AdminTab>('stolovi');

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {role === 'admin' && (
          <Sidebar activeTab={adminTab} setActiveTab={tab => { setAdminTab(tab); }} />
        )}
        <main className="flex-1 overflow-y-auto">
          {role === 'konobar' && (
            selectedTable
              ? <TableDetail tableId={selectedTable} onBack={() => setSelectedTable(null)} />
              : <TablesView onSelectTable={setSelectedTable} />
          )}
          {role === 'sank' && <KitchenView />}
          {role === 'admin' && (
            <>
              {adminTab === 'stolovi' && <AdminTablesView />}
              {adminTab === 'meni' && <MenuView />}
              {adminTab === 'zalihe' && <InventoryView />}
              {adminTab === 'normativi' && <NormsView />}
              {adminTab === 'izvestaj' && <ReportsView />}
              {adminTab === 'podesavanje-stolova' && <TableSettingsView />}
              {adminTab === 'podesavanja' && <SettingsView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
