export type UserRole = 'konobar' | 'sank' | 'admin';
export type TableStatus = 'slobodan' | 'aktivan';
export type OrderItemStatus = 'ceka' | 'spremno';
export type RoundStatus = 'ceka' | 'spremno';
export type PaymentMethod = 'gotovina' | 'kartica';
export type Unit = 'kom' | 'kg' | 'g' | 'l' | 'ml';
export type MovementType = 'dopuna' | 'otpis' | 'korekcija' | 'prodaja' | 'pocetno';

export interface Table {
  id: string;
  name: string;
  status: TableStatus;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  tracksInventory: boolean;
  archived: boolean;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  note: string;
}

export interface Round {
  id: string;
  tableId: string;
  tableName: string;
  items: OrderItem[];
  status: RoundStatus;
  sentAt: string;
}

export interface Order {
  id: string;
  tableId: string;
  items: OrderItem[];
  rounds: Round[];
  createdAt: string;
}

export interface Receipt {
  id: string;
  tableId: string;
  tableName: string;
  items: OrderItem[];
  total: number;
  paymentMethod: PaymentMethod;
  paidAt: string;
  dayId: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  group: string;
  unit: Unit;
  quantity: number;
  minQuantity: number;
  archived: boolean;
}

export interface NormItem {
  id: string;
  menuItemId: string;
  inventoryItemId: string;
  quantity: number;
}

export interface InventoryMovementDetail {
  inventoryItemId?: string;
  name: string;
  quantity: number;
  unit: Unit;
}

export interface InventoryMovement {
  id: string;
  inventoryItemId: string;
  type: MovementType;
  quantity: number;
  reason?: string;
  note?: string;
  receiptId?: string;
  tableId?: string;
  tableName?: string;
  date: string;
  details?: InventoryMovementDetail[];
  previousQuantity?: number;
  newQuantity?: number;
}

export interface ShiftInventoryLine {
  inventoryItemId: string;
  name: string;
  group: string;
  unit: Unit;
  openingQty: number;
  incomingQty: number;
  soldQty: number;
  wasteQty: number;
  correctionDelta: number;
  expectedQty: number;
  currentQty: number;
  difference: number;
  hasActivity: boolean;
}

export interface DayRecord {
  id: string;
  date: string;
  openedAt: string;
  closedAt: string;
  totalRevenue: number;
  receiptCount: number;
  cash: number;
  card: number;
  inventorySummary?: ShiftInventoryLine[];
}

export interface AppSettings {
  sankEnabled: boolean;
}
