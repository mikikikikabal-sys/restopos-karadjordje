import { useState } from 'react';
import TablesView from '../waiter/TablesView';
import TableDetail from '../waiter/TableDetail';

export default function AdminTablesView() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  if (selectedTable) {
    return <TableDetail tableId={selectedTable} onBack={() => setSelectedTable(null)} />;
  }

  return <TablesView onSelectTable={setSelectedTable} />;
}
