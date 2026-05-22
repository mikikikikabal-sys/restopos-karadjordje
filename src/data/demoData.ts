import { Table, MenuItem, InventoryItem, NormItem } from '../types';

export const demoTables: Table[] = [
  { id: 't1', name: 'Sto 1', status: 'slobodan' },
  { id: 't2', name: 'Sto 2', status: 'slobodan' },
  { id: 't3', name: 'Sto 3', status: 'slobodan' },
  { id: 't4', name: 'Sto 4', status: 'slobodan' },
  { id: 't5', name: 'Sto 5', status: 'slobodan' },
  { id: 't6', name: 'Bašta 1', status: 'slobodan' },
  { id: 't7', name: 'Bašta 2', status: 'slobodan' },
  { id: 't8', name: 'Šank', status: 'slobodan' },
];

export const demoMenuItems: MenuItem[] = [
  // Kafa
  { id: 'm1', name: 'Espreso', category: 'Kafa', price: 150, tracksInventory: true, archived: false },
  { id: 'm2', name: 'Kapućino', category: 'Kafa', price: 200, tracksInventory: true, archived: false },
  { id: 'm3', name: 'Latte', category: 'Kafa', price: 220, tracksInventory: true, archived: false },
  { id: 'm4', name: 'Turska kafa', category: 'Kafa', price: 130, tracksInventory: true, archived: false },
  // Pića
  { id: 'm5', name: 'Coca-Cola 0.33', category: 'Pića', price: 180, tracksInventory: true, archived: false },
  { id: 'm6', name: 'Sok od narandže', category: 'Pića', price: 200, tracksInventory: true, archived: false },
  { id: 'm7', name: 'Voda 0.5l', category: 'Pića', price: 100, tracksInventory: true, archived: false },
  { id: 'm8', name: 'Pivo 0.5l', category: 'Pića', price: 250, tracksInventory: true, archived: false },
  // Hrana
  { id: 'm9', name: 'Pljeskavica', category: 'Hrana', price: 550, tracksInventory: true, archived: false },
  { id: 'm10', name: 'Ćevapi (10 kom)', category: 'Hrana', price: 600, tracksInventory: true, archived: false },
  { id: 'm11', name: 'Šopska salata', category: 'Hrana', price: 350, tracksInventory: true, archived: false },
  { id: 'm12', name: 'Pomfrit', category: 'Hrana', price: 250, tracksInventory: true, archived: false },
  { id: 'm13', name: 'Mešano meso', category: 'Hrana', price: 900, tracksInventory: true, archived: false },
  // Alkohol
  { id: 'm14', name: 'Rakija šljiva', category: 'Alkohol', price: 200, tracksInventory: false, archived: false },
  { id: 'm15', name: 'Vino belo 2dl', category: 'Alkohol', price: 300, tracksInventory: false, archived: false },
  { id: 'm16', name: 'Vino crno 2dl', category: 'Alkohol', price: 300, tracksInventory: false, archived: false },
  // Deserti
  { id: 'm17', name: 'Palačinke', category: 'Deserti', price: 300, tracksInventory: true, archived: false },
  { id: 'm18', name: 'Sladoled', category: 'Deserti', price: 250, tracksInventory: true, archived: false },
];

export const demoInventoryItems: InventoryItem[] = [
  { id: 'i1', name: 'Kafa', group: 'Namirnice', unit: 'kg', quantity: 5.0, minQuantity: 1.0, archived: false },
  { id: 'i2', name: 'Mleko', group: 'Namirnice', unit: 'l', quantity: 10.0, minQuantity: 2.0, archived: false },
  { id: 'i3', name: 'Šećer', group: 'Namirnice', unit: 'kg', quantity: 3.0, minQuantity: 0.5, archived: false },
  { id: 'i4', name: 'Coca-Cola 0.33', group: 'Pića', unit: 'kom', quantity: 48, minQuantity: 12, archived: false },
  { id: 'i5', name: 'Sok od narandže', group: 'Pića', unit: 'l', quantity: 8.0, minQuantity: 2.0, archived: false },
  { id: 'i6', name: 'Voda 0.5l', group: 'Pića', unit: 'kom', quantity: 60, minQuantity: 24, archived: false },
  { id: 'i7', name: 'Pivo 0.5l', group: 'Pića', unit: 'kom', quantity: 36, minQuantity: 12, archived: false },
  { id: 'i8', name: 'Mleveno meso', group: 'Meso', unit: 'kg', quantity: 15.0, minQuantity: 3.0, archived: false },
  { id: 'i9', name: 'Brašno', group: 'Namirnice', unit: 'kg', quantity: 8.0, minQuantity: 2.0, archived: false },
  { id: 'i10', name: 'Jaja', group: 'Namirnice', unit: 'kom', quantity: 60, minQuantity: 10, archived: false },
  { id: 'i11', name: 'Paradajz', group: 'Povrće', unit: 'kg', quantity: 5.0, minQuantity: 1.0, archived: false },
  { id: 'i12', name: 'Krastavac', group: 'Povrće', unit: 'kg', quantity: 3.0, minQuantity: 0.5, archived: false },
  { id: 'i13', name: 'Krompir', group: 'Povrće', unit: 'kg', quantity: 10.0, minQuantity: 3.0, archived: false },
];

export const demoNorms: NormItem[] = [
  // Espreso -> kafa 7g
  { id: 'n1', menuItemId: 'm1', inventoryItemId: 'i1', quantity: 0.007 },
  // Kapucino -> kafa 8g, mleko 100ml
  { id: 'n2', menuItemId: 'm2', inventoryItemId: 'i1', quantity: 0.008 },
  { id: 'n3', menuItemId: 'm2', inventoryItemId: 'i2', quantity: 0.1 },
  // Latte -> kafa 8g, mleko 200ml
  { id: 'n4', menuItemId: 'm3', inventoryItemId: 'i1', quantity: 0.008 },
  { id: 'n5', menuItemId: 'm3', inventoryItemId: 'i2', quantity: 0.2 },
  // Turska kafa -> kafa 8g
  { id: 'n6', menuItemId: 'm4', inventoryItemId: 'i1', quantity: 0.008 },
  // Coca-Cola
  { id: 'n7', menuItemId: 'm5', inventoryItemId: 'i4', quantity: 1 },
  // Sok
  { id: 'n8', menuItemId: 'm6', inventoryItemId: 'i5', quantity: 0.2 },
  // Voda
  { id: 'n9', menuItemId: 'm7', inventoryItemId: 'i6', quantity: 1 },
  // Pivo
  { id: 'n10', menuItemId: 'm8', inventoryItemId: 'i7', quantity: 1 },
  // Pljeskavica
  { id: 'n11', menuItemId: 'm9', inventoryItemId: 'i8', quantity: 0.2 },
  // Cevapi
  { id: 'n12', menuItemId: 'm10', inventoryItemId: 'i8', quantity: 0.3 },
  // Pomfrit -> krompir
  { id: 'n13', menuItemId: 'm12', inventoryItemId: 'i13', quantity: 0.2 },
  // Mesano meso
  { id: 'n14', menuItemId: 'm13', inventoryItemId: 'i8', quantity: 0.4 },
];
