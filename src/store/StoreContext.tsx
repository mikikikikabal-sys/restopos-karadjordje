import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  UserRole, Table, MenuItem, Order, OrderItem, Round, Receipt,
  InventoryItem, NormItem, InventoryMovement, DayRecord, AppSettings,
  Unit, MovementType, ShiftInventoryLine
} from '../types';
import {
  demoTables, demoMenuItems, demoInventoryItems, demoNorms
} from '../data/demoData';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {}
  return fallback;
}

function save(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

function todayId(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function roundQty(value: number) {
  return Math.round(value * 10000) / 10000;
}

function initialShiftOpenedAt(): string | null {
  // Presek se NE otvara automatski pri pokretanju aplikacije.
  // Gazda/konobar ga otvara ručno na početku smene/rada.
  return load<string | null>('pos_current_shift_opened_at', null);
}

interface StoreContextType {
  role: UserRole;
  setRole: (r: UserRole) => void;

  tables: Table[];
  setTables: (t: Table[]) => void;
  addTable: (name: string) => void;
  updateTableName: (id: string, name: string) => void;
  deleteTable: (id: string) => void;

  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id' | 'archived'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  archiveMenuItem: (id: string) => void;

  orders: Record<string, Order>;
  getOrder: (tableId: string) => Order | null;
  addRoundToTable: (tableId: string, items: OrderItem[]) => void;
  removeItemFromOrder: (tableId: string, itemId: string) => void;
  updateItemInOrder: (tableId: string, itemId: string, changes: Partial<OrderItem>) => void;
  clearTable: (tableId: string) => void;

  rounds: Round[];
  updateRoundStatus: (roundId: string, status: 'ceka' | 'spremno') => void;
  readyRoundsForTable: (tableId: string) => Round[];

  receipts: Receipt[];
  payTable: (tableId: string, method: 'gotovina' | 'kartica') => void;
  currentDayId: string;

  inventoryItems: InventoryItem[];
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'archived'>) => string;
  updateInventoryItem: (id: string, changes: Partial<InventoryItem>) => void;
  archiveInventoryItem: (id: string) => void;
  addInventoryMovement: (
    inventoryItemId: string,
    type: MovementType,
    quantity: number,
    reason?: string,
    note?: string
  ) => void;

  movements: InventoryMovement[];

  norms: NormItem[];
  addNorm: (norm: Omit<NormItem, 'id'>) => void;
  updateNorm: (id: string, changes: Partial<NormItem>) => void;
  deleteNorm: (id: string) => void;

  days: DayRecord[];
  currentShiftOpenedAt: string | null;
  currentShiftInventoryStart: Record<string, number> | null;
  openShift: () => void;
  closeDay: () => { success: boolean; reason?: string };
  getCurrentShiftInventorySummary: () => ShiftInventoryLine[];

  settings: AppSettings;
  updateSettings: (changes: Partial<AppSettings>) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>(() => load('pos_role', 'konobar'));
  const [tables, setTablesState] = useState<Table[]>(() => load('pos_tables', demoTables));
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => load('pos_menu', demoMenuItems));
  const [orders, setOrders] = useState<Record<string, Order>>(() => load('pos_orders', {}));
  const [rounds, setRounds] = useState<Round[]>(() => load('pos_rounds', []));
  const [receipts, setReceipts] = useState<Receipt[]>(() => load('pos_receipts', []));
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(() => load('pos_inventory', demoInventoryItems));
  const [movements, setMovements] = useState<InventoryMovement[]>(() => load('pos_movements', []));
  const [norms, setNorms] = useState<NormItem[]>(() => load('pos_norms', demoNorms));
  const [days, setDays] = useState<DayRecord[]>(() => load('pos_days', []));
  const [currentShiftOpenedAt, setCurrentShiftOpenedAt] = useState<string | null>(() => initialShiftOpenedAt());
  const [currentShiftInventoryStart, setCurrentShiftInventoryStart] = useState<Record<string, number> | null>(() => load('pos_current_shift_inventory_start', null));
  const [settings, setSettings] = useState<AppSettings>(() => load('pos_settings', { sankEnabled: true }));
  const [currentDayId] = useState<string>(() => {
    return todayId();
  });

  useEffect(() => { save('pos_role', role); }, [role]);
  useEffect(() => { save('pos_tables', tables); }, [tables]);
  useEffect(() => { save('pos_menu', menuItems); }, [menuItems]);
  useEffect(() => { save('pos_orders', orders); }, [orders]);
  useEffect(() => { save('pos_rounds', rounds); }, [rounds]);
  useEffect(() => { save('pos_receipts', receipts); }, [receipts]);
  useEffect(() => { save('pos_inventory', inventoryItems); }, [inventoryItems]);
  useEffect(() => { save('pos_movements', movements); }, [movements]);
  useEffect(() => { save('pos_norms', norms); }, [norms]);
  useEffect(() => { save('pos_days', days); }, [days]);
  useEffect(() => { save('pos_current_shift_opened_at', currentShiftOpenedAt); }, [currentShiftOpenedAt]);
  useEffect(() => { save('pos_current_shift_inventory_start', currentShiftInventoryStart); }, [currentShiftInventoryStart]);
  useEffect(() => { save('pos_settings', settings); }, [settings]);

  const setTables = useCallback((t: Table[]) => setTablesState(t), []);

  const addTable = useCallback((name: string) => {
    const newTable: Table = { id: `t${Date.now()}`, name, status: 'slobodan' };
    setTablesState(prev => [...prev, newTable]);
  }, []);

  const updateTableName = useCallback((id: string, name: string) => {
    setTablesState(prev => prev.map(t => t.id === id ? { ...t, name } : t));
  }, []);

  const deleteTable = useCallback((id: string) => {
    setTablesState(prev => prev.filter(t => t.id !== id));
  }, []);

  const addMenuItem = useCallback((item: Omit<MenuItem, 'id' | 'archived'>) => {
    const newItem: MenuItem = { ...item, id: `m${Date.now()}`, archived: false };
    setMenuItems(prev => [...prev, newItem]);
  }, []);

  const updateMenuItem = useCallback((id: string, changes: Partial<MenuItem>) => {
    setMenuItems(prev => prev.map(m => m.id === id ? { ...m, ...changes } : m));
  }, []);

  const archiveMenuItem = useCallback((id: string) => {
    setMenuItems(prev => prev.map(m => m.id === id ? { ...m, archived: true } : m));
  }, []);

  const getOrder = useCallback((tableId: string): Order | null => {
    return orders[tableId] || null;
  }, [orders]);

  const addRoundToTable = useCallback((tableId: string, items: OrderItem[]) => {
    const table = tables.find(t => t.id === tableId);
    const now = new Date().toISOString();
    const round: Round = {
      id: `r${Date.now()}`,
      tableId,
      tableName: table?.name || tableId,
      items: items.map(i => ({ ...i, id: `oi${Date.now()}_${Math.random().toString(36).slice(2)}` })),
      status: 'ceka',
      sentAt: now,
    };

    setOrders(prev => {
      const existing = prev[tableId];
      if (existing) {
        return {
          ...prev,
          [tableId]: {
            ...existing,
            items: [...existing.items, ...round.items],
            rounds: [...existing.rounds, round],
          },
        };
      }
      return {
        ...prev,
        [tableId]: {
          id: `ord${Date.now()}`,
          tableId,
          items: [...round.items],
          rounds: [round],
          createdAt: now,
        },
      };
    });

    setTablesState(prev => prev.map(t => t.id === tableId ? { ...t, status: 'aktivan' } : t));
    setRounds(prev => [...prev, round]);
  }, [tables]);

  const removeItemFromOrder = useCallback((tableId: string, itemId: string) => {
    setOrders(prev => {
      const order = prev[tableId];
      if (!order) return prev;
      const updatedItems = order.items.filter(i => i.id !== itemId);
      return {
        ...prev,
        [tableId]: {
          ...order,
          items: updatedItems,
          rounds: order.rounds.map(r => ({
            ...r,
            items: r.items.filter(i => i.id !== itemId),
          })),
        },
      };
    });
    setRounds(prev => prev.map(r =>
      r.tableId === tableId
        ? { ...r, items: r.items.filter(i => i.id !== itemId) }
        : r
    ));
  }, []);

  const updateItemInOrder = useCallback((tableId: string, itemId: string, changes: Partial<OrderItem>) => {
    setOrders(prev => {
      const order = prev[tableId];
      if (!order) return prev;
      return {
        ...prev,
        [tableId]: {
          ...order,
          items: order.items.map(i => i.id === itemId ? { ...i, ...changes } : i),
          rounds: order.rounds.map(r => ({
            ...r,
            items: r.items.map(i => i.id === itemId ? { ...i, ...changes } : i),
          })),
        },
      };
    });
    setRounds(prev => prev.map(r =>
      r.tableId === tableId
        ? { ...r, items: r.items.map(i => i.id === itemId ? { ...i, ...changes } : i) }
        : r
    ));
  }, []);

  const clearTable = useCallback((tableId: string) => {
    setOrders(prev => {
      const updated = { ...prev };
      delete updated[tableId];
      return updated;
    });
    setTablesState(prev => prev.map(t => t.id === tableId ? { ...t, status: 'slobodan' } : t));
    setRounds(prev => prev.filter(r => r.tableId !== tableId));
  }, []);

  const updateRoundStatus = useCallback((roundId: string, status: 'ceka' | 'spremno') => {
    setRounds(prev => prev.map(r => r.id === roundId ? { ...r, status } : r));
    setOrders(prev => {
      const updated = { ...prev };
      for (const tableId in updated) {
        updated[tableId] = {
          ...updated[tableId],
          rounds: updated[tableId].rounds.map(r => r.id === roundId ? { ...r, status } : r),
        };
      }
      return updated;
    });
  }, []);

  const readyRoundsForTable = useCallback((tableId: string) => {
    return rounds.filter(r => r.tableId === tableId && r.status === 'spremno');
  }, [rounds]);

  const addInventoryItem = useCallback((item: Omit<InventoryItem, 'id' | 'archived'>): string => {
    const id = `i${Date.now()}`;
    const newItem: InventoryItem = { ...item, id, archived: false };
    setInventoryItems(prev => [...prev, newItem]);
    const now = new Date().toISOString();
    const movement: InventoryMovement = {
      id: `mov${Date.now()}`,
      inventoryItemId: id,
      type: 'pocetno',
      quantity: item.quantity,
      reason: 'Početno stanje',
      date: now,
    };
    setMovements(prev => [...prev, movement]);
    return id;
  }, []);

  const updateInventoryItem = useCallback((id: string, changes: Partial<InventoryItem>) => {
    setInventoryItems(prev => prev.map(i => i.id === id ? { ...i, ...changes } : i));
  }, []);

  const archiveInventoryItem = useCallback((id: string) => {
    setInventoryItems(prev => prev.map(i => i.id === id ? { ...i, archived: true } : i));
  }, []);

  const addInventoryMovement = useCallback((
    inventoryItemId: string,
    type: MovementType,
    quantity: number,
    reason?: string,
    note?: string
  ) => {
    const now = new Date().toISOString();
    const currentItem = inventoryItems.find(item => item.id === inventoryItemId);
    const previousQuantity = currentItem?.quantity ?? 0;
    let nextQuantity = previousQuantity;
    if (type === 'dopuna') nextQuantity += quantity;
    else if (type === 'otpis') nextQuantity = Math.max(0, nextQuantity - quantity);
    else if (type === 'korekcija') nextQuantity = quantity;
    nextQuantity = roundQty(nextQuantity);

    const movement: InventoryMovement = {
      id: `mov${Date.now()}_${Math.random().toString(36).slice(2)}`,
      inventoryItemId,
      type,
      quantity,
      reason,
      note,
      date: now,
      previousQuantity,
      newQuantity: nextQuantity,
    };
    setMovements(prev => [...prev, movement]);
    setInventoryItems(prev => prev.map(item => (
      item.id === inventoryItemId ? { ...item, quantity: nextQuantity } : item
    )));
  }, [inventoryItems]);

  const payTable = useCallback((tableId: string, method: 'gotovina' | 'kartica') => {
    const order = orders[tableId];
    if (!order) return;
    const table = tables.find(t => t.id === tableId);
    const total = order.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const now = new Date().toISOString();

    const receipt: Receipt = {
      id: `rec${Date.now()}`,
      tableId,
      tableName: table?.name || tableId,
      items: order.items,
      total,
      paymentMethod: method,
      paidAt: now,
      dayId: currentDayId,
    };

    setReceipts(prev => [...prev, receipt]);

    // deduct inventory based on norms
    const soldItems: { inventoryItemId: string; name: string; quantity: number; unit: Unit }[] = [];
    const deductMap: Record<string, number> = {};

    order.items.forEach(oi => {
      const menuItem = menuItems.find(m => m.id === oi.menuItemId);
      if (!menuItem || !menuItem.tracksInventory) return;

      const itemNorms = norms.filter(n => n.menuItemId === oi.menuItemId);
      itemNorms.forEach(norm => {
        const invItem = inventoryItems.find(i => i.id === norm.inventoryItemId);
        if (!invItem) return;
        const totalDeduct = norm.quantity * oi.quantity;
        deductMap[norm.inventoryItemId] = (deductMap[norm.inventoryItemId] || 0) + totalDeduct;
      });
    });

    Object.entries(deductMap).forEach(([invId, qty]) => {
      const invItem = inventoryItems.find(i => i.id === invId);
      if (!invItem) return;
      soldItems.push({ inventoryItemId: invItem.id, name: invItem.name, quantity: qty, unit: invItem.unit });
    });

    if (soldItems.length > 0) {
      const saleMovement: InventoryMovement = {
        id: `mov_sale_${Date.now()}`,
        inventoryItemId: 'sale',
        type: 'prodaja',
        quantity: 0,
        reason: `Prodaja · ${table?.name || tableId}`,
        receiptId: receipt.id,
        tableId,
        tableName: table?.name || tableId,
        date: now,
        details: soldItems,
      };
      setMovements(prev => [...prev, saleMovement]);

      setInventoryItems(prev => prev.map(item => {
        const deduct = deductMap[item.id];
        if (!deduct) return item;
        return { ...item, quantity: Math.max(0, roundQty(item.quantity - deduct)) };
      }));
    }

    clearTable(tableId);
  }, [orders, tables, menuItems, norms, inventoryItems, clearTable, currentDayId]);

  const addNorm = useCallback((norm: Omit<NormItem, 'id'>) => {
    setNorms(prev => [...prev, { ...norm, id: `n${Date.now()}` }]);
  }, []);

  const updateNorm = useCallback((id: string, changes: Partial<NormItem>) => {
    setNorms(prev => prev.map(n => n.id === id ? { ...n, ...changes } : n));
  }, []);

  const deleteNorm = useCallback((id: string) => {
    setNorms(prev => prev.filter(n => n.id !== id));
  }, []);

  const buildShiftInventorySummary = useCallback((openedAt: string, closedAt: string): ShiftInventoryLine[] => {
    const startSnapshot = currentShiftInventoryStart || inventoryItems.reduce<Record<string, number>>((acc, item) => {
      acc[item.id] = item.quantity;
      return acc;
    }, {});

    const periodMovements = movements.filter(movement => movement.date >= openedAt && movement.date <= closedAt);

    return inventoryItems
      .filter(item => !item.archived)
      .map(item => {
        let incomingQty = 0;
        let soldQty = 0;
        let wasteQty = 0;
        let correctionDelta = 0;

        periodMovements.forEach(movement => {
          if (movement.type === 'dopuna' && movement.inventoryItemId === item.id) incomingQty += movement.quantity;
          if (movement.type === 'otpis' && movement.inventoryItemId === item.id) wasteQty += movement.quantity;
          if (movement.type === 'korekcija' && movement.inventoryItemId === item.id) {
            const previous = movement.previousQuantity ?? startSnapshot[item.id] ?? item.quantity;
            const next = movement.newQuantity ?? movement.quantity;
            correctionDelta += next - previous;
          }
          if (movement.type === 'prodaja') {
            movement.details?.forEach(detail => {
              const matchesById = detail.inventoryItemId === item.id;
              const matchesOldData = !detail.inventoryItemId && detail.name === item.name && detail.unit === item.unit;
              if (matchesById || matchesOldData) soldQty += detail.quantity;
            });
          }
        });

        const openingQty = startSnapshot[item.id] ?? item.quantity;
        const expectedQty = roundQty(openingQty + incomingQty - soldQty - wasteQty + correctionDelta);
        const currentQty = roundQty(item.quantity);
        const difference = roundQty(currentQty - expectedQty);

        return {
          inventoryItemId: item.id,
          name: item.name,
          group: item.group,
          unit: item.unit,
          openingQty: roundQty(openingQty),
          incomingQty: roundQty(incomingQty),
          soldQty: roundQty(soldQty),
          wasteQty: roundQty(wasteQty),
          correctionDelta: roundQty(correctionDelta),
          expectedQty,
          currentQty,
          difference,
          hasActivity: incomingQty > 0 || soldQty > 0 || wasteQty > 0 || correctionDelta !== 0 || difference !== 0,
        };
      });
  }, [currentShiftInventoryStart, inventoryItems, movements]);

  const getCurrentShiftInventorySummary = useCallback((): ShiftInventoryLine[] => {
    if (!currentShiftOpenedAt) return [];
    return buildShiftInventorySummary(currentShiftOpenedAt, new Date().toISOString());
  }, [buildShiftInventorySummary, currentShiftOpenedAt]);

  const openShift = useCallback(() => {
    const snapshot = inventoryItems.reduce<Record<string, number>>((acc, item) => {
      acc[item.id] = item.quantity;
      return acc;
    }, {});
    setCurrentShiftInventoryStart(snapshot);
    setCurrentShiftOpenedAt(new Date().toISOString());
  }, [inventoryItems]);

  const closeDay = useCallback((): { success: boolean; reason?: string } => {
    if (!currentShiftOpenedAt) {
      return { success: false, reason: 'Nema aktivnog preseka. Prvo otvori novi presek.' };
    }

    const activeOrders = Object.keys(orders).filter(tableId => orders[tableId]);
    if (activeOrders.length > 0) {
      return { success: false, reason: `Postoje aktivni stolovi sa otvorenim narudžbinama (${activeOrders.length})` };
    }
    const activeRounds = rounds.filter(r => r.status === 'ceka');
    if (activeRounds.length > 0) {
      return { success: false, reason: `Postoje aktivne ture u Šank/Kuhinji koje čekaju pripremu (${activeRounds.length})` };
    }

    const today = todayId();
    const now = new Date().toISOString();
    const receiptsForClosing = receipts.filter(receipt =>
      receipt.dayId === today && receipt.paidAt >= currentShiftOpenedAt && receipt.paidAt <= now
    );

    const totalRevenue = receiptsForClosing.reduce((s, r) => s + r.total, 0);
    const cash = receiptsForClosing.filter(r => r.paymentMethod === 'gotovina').reduce((s, r) => s + r.total, 0);
    const card = receiptsForClosing.filter(r => r.paymentMethod === 'kartica').reduce((s, r) => s + r.total, 0);

    const inventorySummary = buildShiftInventorySummary(currentShiftOpenedAt, now);

    const dayRecord: DayRecord = {
      id: `day_${Date.now()}`,
      date: today,
      openedAt: currentShiftOpenedAt,
      closedAt: now,
      totalRevenue,
      receiptCount: receiptsForClosing.length,
      cash,
      card,
      inventorySummary,
    };

    setDays(prev => [...prev, dayRecord]);
    setCurrentShiftOpenedAt(null);
    setCurrentShiftInventoryStart(null);
    return { success: true };
  }, [orders, rounds, receipts, currentShiftOpenedAt, buildShiftInventorySummary]);

  const updateSettings = useCallback((changes: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...changes }));
  }, []);

  return (
    <StoreContext.Provider value={{
      role, setRole,
      tables, setTables, addTable, updateTableName, deleteTable,
      menuItems, addMenuItem, updateMenuItem, archiveMenuItem,
      orders, getOrder, addRoundToTable, removeItemFromOrder, updateItemInOrder, clearTable,
      rounds, updateRoundStatus, readyRoundsForTable,
      receipts, payTable, currentDayId,
      inventoryItems, addInventoryItem, updateInventoryItem, archiveInventoryItem, addInventoryMovement,
      movements,
      norms, addNorm, updateNorm, deleteNorm,
      days, currentShiftOpenedAt, currentShiftInventoryStart, openShift, closeDay, getCurrentShiftInventorySummary,
      settings, updateSettings,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
