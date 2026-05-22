import { useMemo, useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { Receipt, ShiftInventoryLine, DayRecord } from '../../types';
import { TrendingUp, Banknote, CreditCard, ShoppingBag, Calendar, AlertTriangle, X, Check, Play, Printer } from 'lucide-react';

type Period = 'danas' | 'nedelja' | 'mesec' | 'godina' | 'oddo';

function localDateId(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function monthStartId(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('sr-RS', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatDateOnlyId(dateId: string) {
  const [y, m, d] = dateId.split('-');
  return `${d}.${m}.${y}.`;
}

function formatPeriodLabel(from: string, to: string) {
  return `${formatDateOnlyId(from)} - ${formatDateOnlyId(to)}`;
}

function fmtNum(value: number) {
  return value.toLocaleString('sr-RS', { maximumFractionDigits: 4 });
}

function fmtTime(iso?: string) {
  return iso ? new Date(iso).toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' }) : '--:--';
}

function fmtMoney(value: number) {
  return `${value.toLocaleString('sr-RS')} RSD`;
}

function fmtQty(value: number, unit: string) {
  return `${value.toLocaleString('sr-RS', { maximumFractionDigits: 4 })} ${unit}`;
}

function relevantInventoryRows(rows?: ShiftInventoryLine[]) {
  return (rows || []).filter(row => row.hasActivity);
}

function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function printHtml(title: string, body: string) {
  const win = window.open('', '_blank', 'width=1000,height=800');
  if (!win) return;
  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; color: #111827; margin: 0; background: white; font-size: 12px; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    h2 { font-size: 15px; margin: 18px 0 8px; }
    h3 { font-size: 13px; margin: 12px 0 6px; }
    p { margin: 0; }
    .page { page-break-after: always; padding: 0; }
    .page:last-child { page-break-after: auto; }
    .muted { color: #6b7280; font-size: 11px; line-height: 1.4; }
    .note { margin: 8px 0 12px; padding: 8px 10px; border: 1px solid #dbeafe; background: #eff6ff; border-radius: 8px; color: #1e40af; font-size: 11px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 14px 0; }
    .card { border: 1px solid #e5e7eb; border-radius: 10px; padding: 10px; min-height: 54px; }
    .label { color: #6b7280; font-size: 11px; }
    .value { font-size: 16px; font-weight: 700; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 10.5px; page-break-inside: auto; }
    thead { display: table-header-group; }
    tfoot { display: table-footer-group; }
    tr { page-break-inside: avoid; page-break-after: auto; }
    th, td { border-bottom: 1px solid #e5e7eb; padding: 6px 5px; text-align: left; vertical-align: top; }
    th { background: #f9fafb; color: #374151; font-weight: 700; }
    .right { text-align: right; }
    .strong { font-weight: 700; }
    .small { font-size: 10px; }
    .section-break { page-break-before: always; }
    @media print { body { padding: 0; } button { display: none; } }
  </style>
</head>
<body>
  ${body}
  <script>window.onload = () => setTimeout(() => window.print(), 300);</script>
</body>
</html>`);
  win.document.close();
}

function aggregateInventory(days: DayRecord[]): ShiftInventoryLine[] {
  const sorted = [...days].sort((a, b) => a.openedAt.localeCompare(b.openedAt));
  const map: Record<string, ShiftInventoryLine> = {};

  sorted.forEach(day => {
    (day.inventorySummary || []).forEach(row => {
      const current = map[row.inventoryItemId];
      if (!current) {
        map[row.inventoryItemId] = {
          ...row,
          expectedQty: row.openingQty,
          currentQty: row.currentQty,
          difference: 0,
          hasActivity: true,
        };
      } else {
        current.incomingQty += row.incomingQty;
        current.soldQty += row.soldQty;
        current.wasteQty += row.wasteQty;
        current.correctionDelta += row.correctionDelta;
        current.currentQty = row.currentQty;
      }
    });
  });

  return Object.values(map).map(row => {
    const expectedQty = row.openingQty + row.incomingQty - row.soldQty - row.wasteQty + row.correctionDelta;
    const rounded = (n: number) => Math.round(n * 10000) / 10000;
    return {
      ...row,
      openingQty: rounded(row.openingQty),
      incomingQty: rounded(row.incomingQty),
      soldQty: rounded(row.soldQty),
      wasteQty: rounded(row.wasteQty),
      correctionDelta: rounded(row.correctionDelta),
      expectedQty: rounded(expectedQty),
      currentQty: rounded(row.currentQty),
      difference: rounded(row.currentQty - expectedQty),
      hasActivity: true,
    };
  }).sort((a, b) => `${a.group}${a.name}`.localeCompare(`${b.group}${b.name}`, 'sr'));
}

export default function ReportsView() {
  const { receipts, days, closeDay, orders, currentShiftOpenedAt, openShift, getCurrentShiftInventorySummary } = useStore();
  const [period, setPeriod] = useState<Period>('danas');
  const [dateFrom, setDateFrom] = useState(monthStartId());
  const [dateTo, setDateTo] = useState(localDateId());
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [showCloseDay, setShowCloseDay] = useState(false);
  const [closeResult, setCloseResult] = useState<{ success: boolean; reason?: string } | null>(null);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const now = new Date();
  const todayId = localDateId(now);

  const filterReceipts = (r: Receipt) => {
    const d = new Date(r.paidAt);
    const id = localDateId(d);
    if (period === 'danas') return id === todayId;
    if (period === 'nedelja') {
      const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
      return d >= weekAgo;
    }
    if (period === 'mesec') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    if (period === 'godina') return d.getFullYear() === now.getFullYear();
    if (period === 'oddo') return id >= dateFrom && id <= dateTo;
    return true;
  };

  const filtered = receipts.filter(filterReceipts).sort((a, b) => b.paidAt.localeCompare(a.paidAt));
  const total = filtered.reduce((s, r) => s + r.total, 0);
  const cash = filtered.filter(r => r.paymentMethod === 'gotovina').reduce((s, r) => s + r.total, 0);
  const card = filtered.filter(r => r.paymentMethod === 'kartica').reduce((s, r) => s + r.total, 0);

  const todayClosings = [...days].filter(day => day.date === todayId).sort((a, b) => b.closedAt.localeCompare(a.closedAt));
  const latestTodayClosing = todayClosings[0];
  const receiptsForNextClosing = currentShiftOpenedAt
    ? receipts.filter(receipt => receipt.paidAt >= currentShiftOpenedAt)
    : [];
  const nextClosingTotal = receiptsForNextClosing.reduce((s, r) => s + r.total, 0);
  const currentInventoryRows = currentShiftOpenedAt ? relevantInventoryRows(getCurrentShiftInventorySummary()) : [];

  const closedShiftsInRange = useMemo(() => {
    return days
      .filter(day => {
        const id = localDateId(new Date(day.closedAt || day.date));
        return id >= dateFrom && id <= dateTo;
      })
      .sort((a, b) => a.openedAt.localeCompare(b.openedAt));
  }, [days, dateFrom, dateTo]);

  const periodInventoryRows = useMemo(() => aggregateInventory(closedShiftsInRange), [closedShiftsInRange]);
  const periodShiftTotal = closedShiftsInRange.reduce((s, d) => s + d.totalRevenue, 0);
  const periodShiftCash = closedShiftsInRange.reduce((s, d) => s + d.cash, 0);
  const periodShiftCard = closedShiftsInRange.reduce((s, d) => s + d.card, 0);
  const periodShiftReceipts = closedShiftsInRange.reduce((s, d) => s + d.receiptCount, 0);

  const receiptsInClosedShifts = useMemo(() => {
    if (period !== 'oddo') return filtered;
    return receipts
      .filter(receipt => closedShiftsInRange.some(day => receipt.paidAt >= day.openedAt && receipt.paidAt <= day.closedAt))
      .sort((a, b) => b.paidAt.localeCompare(a.paidAt));
  }, [period, receipts, closedShiftsInRange, filtered]);

  const reportReceipts = period === 'oddo' ? receiptsInClosedShifts : filtered;
  const reportTotal = period === 'oddo' ? periodShiftTotal : total;
  const reportCash = period === 'oddo' ? periodShiftCash : cash;
  const reportCard = period === 'oddo' ? periodShiftCard : card;
  const reportReceiptCount = period === 'oddo' ? periodShiftReceipts : reportReceipts.length;
  const reportCashCount = reportReceipts.filter(r => r.paymentMethod === 'gotovina').length;
  const reportCardCount = reportReceipts.filter(r => r.paymentMethod === 'kartica').length;
  const reportAverage = reportReceiptCount > 0 ? Math.round(reportTotal / reportReceiptCount) : 0;

  const itemCounts: Record<string, { name: string; qty: number; revenue: number }> = {};
  reportReceipts.forEach(r => r.items.forEach(i => {
    if (!itemCounts[i.menuItemId]) itemCounts[i.menuItemId] = { name: i.name, qty: 0, revenue: 0 };
    itemCounts[i.menuItemId].qty += i.quantity;
    itemCounts[i.menuItemId].revenue += i.price * i.quantity;
  }));
  const topItems = Object.values(itemCounts).sort((a, b) => b.qty - a.qty).slice(0, 8);

  const handleCloseDay = () => {
    const result = closeDay();
    setCloseResult(result);
    if (result.success) setShowCloseDay(false);
  };

  const periodLabel = period === 'oddo' ? formatPeriodLabel(dateFrom, dateTo) : ({ danas: 'Danas', nedelja: 'Nedelja', mesec: 'Mesec', godina: 'Godina' } as Record<string, string>)[period];

  const printPeriodReport = () => {
    const inventoryRowsHtml = periodInventoryRows.map(row => `
      <tr>
        <td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.group)}</td><td>${escapeHtml(row.unit)}</td>
        <td class="right">${escapeHtml(fmtNum(row.openingQty))}</td>
        <td class="right">${escapeHtml(fmtNum(row.incomingQty))}</td>
        <td class="right">${escapeHtml(fmtNum(row.soldQty))}</td>
        <td class="right">${escapeHtml(fmtNum(row.wasteQty))}</td>
        <td class="right">${escapeHtml(fmtNum(row.correctionDelta))}</td>
        <td class="right strong">${escapeHtml(fmtNum(row.expectedQty))}</td>
      </tr>`).join('') || '<tr><td colspan="9">Nema robe za prikaz u izabranom periodu.</td></tr>';

    const shiftsHtml = closedShiftsInRange.map(d => `
      <tr>
        <td>${escapeHtml(formatDateOnlyId(d.date))}</td><td>${escapeHtml(fmtTime(d.openedAt))} - ${escapeHtml(fmtTime(d.closedAt))}</td>
        <td class="right">${d.receiptCount}</td><td class="right">${escapeHtml(fmtMoney(d.cash))}</td><td class="right">${escapeHtml(fmtMoney(d.card))}</td><td class="right strong">${escapeHtml(fmtMoney(d.totalRevenue))}</td>
      </tr>`).join('') || '<tr><td colspan="6">Nema zatvorenih preseka u periodu.</td></tr>';

    printHtml('RestoPOS - Izveštaj od-do', `
      <div class="page">
        <h1>RestoPOS - Izveštaj od-do</h1>
        <div class="muted">Period: ${escapeHtml(formatPeriodLabel(dateFrom, dateTo))} · Generisano: ${escapeHtml(formatDate(new Date().toISOString()))}</div>
        <div class="grid">
          <div class="card"><div class="label">Promet</div><div class="value">${escapeHtml(fmtMoney(periodShiftTotal))}</div></div>
          <div class="card"><div class="label">Računa</div><div class="value">${periodShiftReceipts}</div></div>
          <div class="card"><div class="label">Gotovina</div><div class="value">${escapeHtml(fmtMoney(periodShiftCash))}</div></div>
          <div class="card"><div class="label">Kartica</div><div class="value">${escapeHtml(fmtMoney(periodShiftCard))}</div></div>
        </div>
        <h2>Rezime perioda</h2>
        <table><tbody>
          <tr><td>Broj zatvorenih preseka u periodu</td><td class="right strong">${closedShiftsInRange.length}</td></tr>
          <tr><td>Broj roba u automatskom popisu</td><td class="right strong">${periodInventoryRows.length}</td></tr>
          <tr><td>Napomena</td><td class="right">Detalji preseka i robni popis su na sledećim stranama/prilogu.</td></tr>
        </tbody></table>
      </div>

      <div class="page">
        <h1>RestoPOS - Automatski robni popis</h1>
        <div class="muted">Period: ${escapeHtml(formatPeriodLabel(dateFrom, dateTo))}</div>
        <div class="note">Ulaz/Dopuna 0 znači da u tom periodu nije bilo dopune/nabavke za tu robu. Očekivano stanje = početno stanje na početku perioda + ulaz/dopuna - prodaja po normativima - otpis +/- korekcija.</div>
        <table><thead><tr><th>Roba</th><th>Grupa</th><th>JM</th><th class="right">Početno stanje na početku perioda</th><th class="right">Ulaz / Dopuna</th><th class="right">Prodaja po normativima</th><th class="right">Otpis</th><th class="right">Korekcija</th><th class="right">Očekivano stanje</th></tr></thead><tbody>${inventoryRowsHtml}</tbody></table>
      </div>

      <div class="page">
        <h1>RestoPOS - Detalji preseka</h1>
        <div class="muted">Period: ${escapeHtml(formatPeriodLabel(dateFrom, dateTo))}</div>
        <table><thead><tr><th>Datum</th><th>Period smene/preseka</th><th class="right">Računa</th><th class="right">Gotovina</th><th class="right">Kartica</th><th class="right">Ukupno</th></tr></thead><tbody>${shiftsHtml}</tbody></table>
      </div>
    `);
  };

  const printInventoryReport = () => {
    const rowsHtml = periodInventoryRows.map(row => `
      <tr>
        <td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.group)}</td><td>${escapeHtml(row.unit)}</td>
        <td class="right">${escapeHtml(fmtNum(row.openingQty))}</td>
        <td class="right">${escapeHtml(fmtNum(row.incomingQty))}</td>
        <td class="right">${escapeHtml(fmtNum(row.soldQty))}</td>
        <td class="right">${escapeHtml(fmtNum(row.wasteQty))}</td>
        <td class="right">${escapeHtml(fmtNum(row.correctionDelta))}</td>
        <td class="right"><b>${escapeHtml(fmtNum(row.expectedQty))}</b></td>
      </tr>`).join('') || '<tr><td colspan="9">Nema robe za prikaz u izabranom periodu.</td></tr>';

    printHtml('RestoPOS - Automatski popis robe', `
      <div class="page">
        <h1>RestoPOS - Automatski popis robe</h1>
        <div class="muted">Period: ${escapeHtml(formatPeriodLabel(dateFrom, dateTo))} · Generisano: ${escapeHtml(formatDate(new Date().toISOString()))}</div>
        <h2>Formula</h2>
        <div class="note">Početno stanje na početku perioda + ulaz/dopuna - prodaja po normativima - otpis +/- korekcija = očekivano stanje na kraju perioda. Ulaz/Dopuna 0 znači da u periodu nije bilo dopune/nabavke.</div>
        <table><thead><tr><th>Roba</th><th>Grupa</th><th>JM</th><th class="right">Početno stanje na početku perioda</th><th class="right">Ulaz / Dopuna</th><th class="right">Prodaja po normativima</th><th class="right">Otpis</th><th class="right">Korekcija</th><th class="right">Očekivano stanje</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      </div>
    `);
  };

  const periods: { value: Period; label: string }[] = [
    { value: 'danas', label: 'Danas' },
    { value: 'nedelja', label: 'Nedelja' },
    { value: 'mesec', label: 'Mesec' },
    { value: 'godina', label: 'Godina' },
    { value: 'oddo', label: 'Od-Do' },
  ];

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Izveštaj</h2>
        <button
          onClick={() => {
            if (currentShiftOpenedAt) { setShowCloseDay(true); setCloseResult(null); }
            else { openShift(); setCloseResult(null); }
          }}
          className={`flex items-center gap-1.5 ${currentShiftOpenedAt ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors`}
        >
          {currentShiftOpenedAt ? <Calendar size={14} /> : <Play size={14} />}
          {currentShiftOpenedAt ? 'Zatvori presek' : 'Otvori presek'}
        </button>
      </div>

      {currentShiftOpenedAt ? (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <p className="text-sm font-semibold text-blue-800">Aktivan presek otvoren u {fmtTime(currentShiftOpenedAt)}</p>
            <p className="text-xs text-blue-700">Promet se prati od otvaranja preseka do zatvaranja.</p>
          </div>
          <p className="text-xs text-blue-700">Za zatvaranje: {receiptsForNextClosing.length} računa · {nextClosingTotal.toLocaleString('sr-RS')} RSD</p>
        </div>
      ) : latestTodayClosing ? (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <p className="text-sm font-semibold text-emerald-800">Poslednji presek zatvoren: {fmtTime(latestTodayClosing.openedAt)} – {fmtTime(latestTodayClosing.closedAt)}</p>
            <p className="text-xs text-emerald-700">{latestTodayClosing.receiptCount} računa · {latestTodayClosing.totalRevenue.toLocaleString('sr-RS')} RSD</p>
          </div>
          <p className="text-xs text-emerald-700">Novi presek otvori zelenim dugmetom gore desno.</p>
        </div>
      ) : (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <p className="text-sm font-semibold text-amber-800">Nema aktivnog preseka</p>
            <p className="text-xs text-amber-700">Presek se otvara ručno na početku smene/rada.</p>
          </div>
          <p className="text-xs text-amber-700">Klikni zeleno dugme gore desno za početak rada.</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2 items-center mb-4">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
          {periods.map(p => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${period === p.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {period === 'oddo' && (
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            <span className="text-sm text-gray-400">do</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            <button onClick={printPeriodReport} className="flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-white px-3 py-2 rounded-lg text-sm font-medium">
              <Printer size={14} /> PDF izveštaj
            </button>
            <button onClick={printInventoryReport} className="flex items-center gap-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium">
              <Printer size={14} /> PDF popis
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1"><TrendingUp size={16} className="text-gray-500" /><span className="text-xs text-gray-500">Promet</span></div>
          <p className="text-xl font-bold text-gray-900">{reportTotal.toLocaleString('sr-RS')} RSD</p>
          <p className="text-xs text-gray-400">{reportReceiptCount} računa</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1"><Banknote size={16} className="text-green-500" /><span className="text-xs text-gray-500">Gotovina</span></div>
          <p className="text-xl font-bold text-gray-900">{reportCash.toLocaleString('sr-RS')} RSD</p>
          <p className="text-xs text-gray-400">{reportCashCount} računa</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1"><CreditCard size={16} className="text-blue-500" /><span className="text-xs text-gray-500">Kartica</span></div>
          <p className="text-xl font-bold text-gray-900">{reportCard.toLocaleString('sr-RS')} RSD</p>
          <p className="text-xs text-gray-400">{reportCardCount} računa</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1"><ShoppingBag size={16} className="text-orange-500" /><span className="text-xs text-gray-500">Prosečan račun</span></div>
          <p className="text-xl font-bold text-gray-900">{reportAverage.toLocaleString('sr-RS')} RSD</p>
        </div>
      </div>

      {period === 'oddo' && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="font-semibold text-sm text-gray-800">Zbirni preseci i automatski popis</h3>
              <p className="text-xs text-gray-500">Period {periodLabel} · sabira zatvorene preseke u tom rasponu.</p><p className="text-xs text-blue-700 mt-1">Ulaz/Dopuna 0 znači da u periodu nije bilo dopune/nabavke.</p>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p>{closedShiftsInRange.length} preseka</p>
              <p className="font-semibold text-gray-900">{fmtMoney(periodShiftTotal)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500">Računa</p><p className="font-bold">{periodShiftReceipts}</p></div>
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500">Gotovina</p><p className="font-bold">{fmtMoney(periodShiftCash)}</p></div>
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500">Kartica</p><p className="font-bold">{fmtMoney(periodShiftCard)}</p></div>
            <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500">Stavki u popisu</p><p className="font-bold">{periodInventoryRows.length}</p></div>
          </div>
          {periodInventoryRows.length === 0 ? (
            <p className="text-xs text-gray-400 py-3">Nema zatvorenih preseka sa robnim kretanjem u izabranom periodu.</p>
          ) : (
            <div className="max-h-72 overflow-y-auto border rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="text-left p-2">Roba</th><th className="text-left p-2">JM</th><th className="text-right p-2">Početno stanje</th><th className="text-right p-2">Ulaz/Dopuna</th><th className="text-right p-2">Prodaja po norm.</th><th className="text-right p-2">Otpis</th><th className="text-right p-2">Korekcija</th><th className="text-right p-2">Očekivano stanje</th>
                  </tr>
                </thead>
                <tbody>
                  {periodInventoryRows.map(row => (
                    <tr key={row.inventoryItemId} className="border-t">
                      <td className="p-2 font-medium text-gray-800">{row.name}</td><td className="p-2 text-gray-500">{row.unit}</td><td className="p-2 text-right">{row.openingQty.toLocaleString('sr-RS', { maximumFractionDigits: 4 })}</td><td className="p-2 text-right">+{row.incomingQty.toLocaleString('sr-RS', { maximumFractionDigits: 4 })}</td><td className="p-2 text-right">-{row.soldQty.toLocaleString('sr-RS', { maximumFractionDigits: 4 })}</td><td className="p-2 text-right">-{row.wasteQty.toLocaleString('sr-RS', { maximumFractionDigits: 4 })}</td><td className="p-2 text-right">{row.correctionDelta.toLocaleString('sr-RS', { maximumFractionDigits: 4 })}</td><td className="p-2 text-right font-semibold">{row.expectedQty.toLocaleString('sr-RS', { maximumFractionDigits: 4 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50"><h3 className="font-semibold text-sm text-gray-800">Najprodavaniji artikli</h3></div>
          <div className="p-3">
            {topItems.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Nema podataka</p>}
            {topItems.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between py-1.5 border-b last:border-0">
                <div className="flex items-center gap-2"><span className="text-xs text-gray-400 w-5">{i + 1}.</span><span className="text-sm text-gray-800">{item.name}</span></div>
                <div className="flex items-center gap-3"><span className="text-xs text-gray-500">{item.qty} kom</span><span className="text-sm font-medium text-gray-700">{item.revenue.toLocaleString('sr-RS')} RSD</span></div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50"><h3 className="font-semibold text-sm text-gray-800">Računi ({reportReceipts.length})</h3></div>
          <div className="max-h-72 overflow-y-auto">
            {reportReceipts.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Nema računa</p>}
            {reportReceipts.map(r => (
              <button key={r.id} onClick={() => setSelectedReceipt(r)} className="w-full flex items-center justify-between px-4 py-2.5 border-b last:border-0 hover:bg-gray-50 transition-colors text-left">
                <div><span className="text-sm font-medium text-gray-800">{r.tableName}</span><span className="text-xs text-gray-400 ml-2">{formatDate(r.paidAt)}</span></div>
                <div className="flex items-center gap-2"><span className={`text-xs px-1.5 py-0.5 rounded ${r.paymentMethod === 'gotovina' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{r.paymentMethod === 'gotovina' ? 'Got.' : 'Kart.'}</span><span className="text-sm font-semibold text-gray-900">{r.total.toLocaleString('sr-RS')}</span></div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {days.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50"><h3 className="font-semibold text-sm text-gray-800">Istorija preseka</h3></div>
          <div className="divide-y">
            {[...days].reverse().map(day => (
              <div key={day.id}>
                <button onClick={() => setExpandedDay(expandedDay === day.id ? null : day.id)} className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors">
                  <div><span className="text-sm font-medium text-gray-800">{formatDateOnlyId(day.date)}</span><span className="text-xs text-gray-400 ml-2">{fmtTime(day.openedAt)} – {fmtTime(day.closedAt)}</span></div>
                  <div className="flex items-center gap-3"><span className="text-xs text-gray-500">{day.receiptCount} računa</span><span className="text-sm font-bold text-gray-900">{day.totalRevenue.toLocaleString('sr-RS')} RSD</span></div>
                </button>
                {expandedDay === day.id && (
                  <div className="px-4 pb-3 bg-gray-50">
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <div className="text-center"><p className="text-xs text-gray-500">Gotovina</p><p className="font-semibold text-gray-900">{day.cash.toLocaleString('sr-RS')} RSD</p></div>
                      <div className="text-center"><p className="text-xs text-gray-500">Kartica</p><p className="font-semibold text-gray-900">{day.card.toLocaleString('sr-RS')} RSD</p></div>
                      <div className="text-center"><p className="text-xs text-gray-500">Ukupno</p><p className="font-semibold text-gray-900">{day.totalRevenue.toLocaleString('sr-RS')} RSD</p></div>
                    </div>
                    <div className="border-t border-gray-200 pt-3">
                      <p className="text-xs font-semibold text-gray-700 mb-2">Roba u preseku</p>
                      {relevantInventoryRows(day.inventorySummary).length === 0 ? <p className="text-xs text-gray-400">Nije bilo ulaza, prodaje, otpisa ili korekcija robe.</p> : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {relevantInventoryRows(day.inventorySummary).map(row => (
                            <div key={row.inventoryItemId} className="bg-white rounded-lg border border-gray-200 px-3 py-2">
                              <div className="flex items-center justify-between gap-2 mb-1"><p className="text-sm font-medium text-gray-800">{row.name}</p><p className="text-xs text-gray-500">Očekivano: {fmtQty(row.expectedQty, row.unit)}</p></div>
                              <p className="text-xs text-gray-500">Poč. {fmtQty(row.openingQty, row.unit)} · Ulaz +{fmtQty(row.incomingQty, row.unit)} · Prodaja -{fmtQty(row.soldQty, row.unit)} · Otpis -{fmtQty(row.wasteQty, row.unit)}{row.correctionDelta !== 0 ? ` · Korekcija ${row.correctionDelta > 0 ? '+' : ''}${fmtQty(row.correctionDelta, row.unit)}` : ''}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedReceipt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b">
              <div><h3 className="font-semibold text-gray-900">{selectedReceipt.tableName}</h3><p className="text-xs text-gray-500 mt-0.5">{formatDate(selectedReceipt.paidAt)}</p></div>
              <button onClick={() => setSelectedReceipt(null)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="p-5">
              <div className="space-y-1 mb-4 max-h-60 overflow-y-auto">
                {selectedReceipt.items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm"><span className="text-gray-700">{item.quantity}× {item.name}{item.note && <span className="text-gray-400 text-xs ml-1">({item.note})</span>}</span><span className="font-medium text-gray-900 ml-2">{(item.price * item.quantity).toLocaleString('sr-RS')}</span></div>
                ))}
              </div>
              <div className="border-t pt-3 flex justify-between font-bold"><span>Ukupno</span><span>{selectedReceipt.total.toLocaleString('sr-RS')} RSD</span></div>
              <p className="text-xs text-gray-500 mt-1">{selectedReceipt.paymentMethod === 'gotovina' ? 'Plaćeno gotovinom' : 'Plaćeno karticom'}</p>
            </div>
          </div>
        </div>
      )}

      {showCloseDay && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center"><Calendar size={20} className="text-red-600" /></div><div><h3 className="font-bold text-gray-900">Zatvori presek</h3><p className="text-xs text-gray-500">Čuva promet od otvaranja preseka do sada</p></div></div>
              {closeResult && !closeResult.success && <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-4 mb-4"><AlertTriangle size={16} className="text-red-500 shrink-0 mt-0.5" /><div><p className="text-sm font-semibold text-red-700">Nije moguće zatvoriti presek</p><p className="text-sm text-red-600 mt-0.5">{closeResult.reason}</p></div></div>}
              <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-1">
                <div className="flex justify-between text-sm"><span className="text-gray-600">Otvoren presek</span><span className="font-semibold">{fmtTime(currentShiftOpenedAt || undefined)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-600">Zatvara se</span><span className="font-semibold">sada</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-600">Promet za ovaj presek</span><span className="font-semibold">{nextClosingTotal.toLocaleString('sr-RS')} RSD</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-600">Računa za ovaj presek</span><span className="font-semibold">{receiptsForNextClosing.length}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-600">Aktivnih stolova</span><span className={`font-semibold ${Object.keys(orders).length > 0 ? 'text-red-600' : 'text-green-600'}`}>{Object.keys(orders).length}</span></div>
              </div>
              <div className="border border-gray-200 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between mb-2"><p className="text-sm font-semibold text-gray-800">Roba u ovom preseku</p><span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">automatski</span></div>
                {currentInventoryRows.length === 0 ? <p className="text-xs text-gray-500">Nema ulaza, prodaje, otpisa ili korekcija robe u ovom preseku.</p> : (
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {currentInventoryRows.slice(0, 6).map(row => (
                      <div key={row.inventoryItemId} className="bg-gray-50 rounded-lg px-3 py-2"><div className="flex justify-between gap-2 mb-1"><span className="text-sm font-medium text-gray-800">{row.name}</span><span className="text-xs text-gray-600">Očekivano: {fmtQty(row.expectedQty, row.unit)}</span></div><p className="text-xs text-gray-500">Poč. {fmtQty(row.openingQty, row.unit)} · Ulaz +{fmtQty(row.incomingQty, row.unit)} · Prodaja -{fmtQty(row.soldQty, row.unit)} · Otpis -{fmtQty(row.wasteQty, row.unit)}{row.correctionDelta !== 0 ? ` · Korekcija ${row.correctionDelta > 0 ? '+' : ''}${fmtQty(row.correctionDelta, row.unit)}` : ''}</p></div>
                    ))}
                    {currentInventoryRows.length > 6 && <p className="text-xs text-gray-400 text-center">+ još {currentInventoryRows.length - 6} stavki u izveštaju preseka</p>}
                  </div>
                )}
              </div>
              <div className="flex gap-2"><button onClick={handleCloseDay} className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold text-sm transition-colors"><Check size={15} />Potvrdi presek</button><button onClick={() => { setShowCloseDay(false); setCloseResult(null); }} className="px-4 py-3 border border-gray-200 hover:bg-gray-50 rounded-xl text-sm text-gray-600 transition-colors">Otkaži</button></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
