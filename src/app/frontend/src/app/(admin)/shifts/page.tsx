'use client';
import { useEffect, useState, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { Card } from 'primereact/card';
import api from '@/lib/api';
import { CashierShift } from '@/types';

export default function ShiftsPage() {
  const toast = useRef<Toast>(null);
  const [shifts, setShifts] = useState<CashierShift[]>([]);
  const [loading, setLoading] = useState(true);
  const [zDialog, setZDialog] = useState(false);
  const [zData, setZData] = useState<any>(null);
  const [closeDialog, setCloseDialog] = useState(false);
  const [closeTarget, setCloseTarget] = useState<CashierShift | null>(null);
  const [endingCash, setEndingCash] = useState(0);

  const fetchAll = () => {
    setLoading(true);
    api.get('/shifts').then((r) => setShifts(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const fetchZReport = async (shiftId: string) => {
    const { data } = await api.get(`/reports/z-report/${shiftId}`);
    setZData(data);
    setZDialog(true);
  };

  const closeShift = async () => {
    if (!closeTarget) return;
    try {
      await api.post(`/shifts/${closeTarget.id}/close`, { endingCash });
      toast.current?.show({ severity: 'success', summary: 'Shift Closed' });
      setCloseDialog(false);
      fetchAll();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  const fmt = (n: number) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <AppShell>
      <Toast ref={toast} />
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Shift Management (Z-Report)</h2>

        <DataTable value={shifts} loading={loading} size="small" className="shadow-sm" paginator rows={20}>
          <Column field="cashier.fullName" header="Cashier" />
          <Column field="startTime" header="Start" body={(r) => new Date(r.startTime).toLocaleString('en-IN')} sortable />
          <Column field="endTime" header="End" body={(r) => r.endTime ? new Date(r.endTime).toLocaleString('en-IN') : '—'} />
          <Column field="startingCash" header="Starting Cash" body={(r) => fmt(r.startingCash)} />
          <Column field="totalSales" header="Total Sales" body={(r) => fmt(r.totalSales)} />
          <Column field="cashSales" header="Cash" body={(r) => fmt(r.cashSales)} />
          <Column field="upiSales" header="UPI" body={(r) => fmt(r.upiSales)} />
          <Column header="Status" body={(r) => <Tag severity={r.shiftClosed ? 'secondary' : 'success'} value={r.shiftClosed ? 'Closed' : 'Open'} />} />
          <Column header="Actions" body={(r) => (
            <div className="flex gap-2">
              {!r.shiftClosed && (
                <Button label="Close Shift" size="small" severity="warning" onClick={() => { setCloseTarget(r); setEndingCash(0); setCloseDialog(true); }} />
              )}
              <Button label="Z-Report" size="small" text onClick={() => fetchZReport(r.id)} />
            </div>
          )} />
        </DataTable>
      </div>

      {/* Close Shift Dialog */}
      <Dialog header="Close Shift" visible={closeDialog} onHide={() => setCloseDialog(false)} style={{ width: '360px' }}>
        <div className="p-2">
          <p className="text-sm text-gray-600 mb-4">Enter the ending cash amount to close the shift.</p>
          <label className="block text-sm font-medium mb-1">Ending Cash ₹</label>
          <InputNumber value={endingCash} onValueChange={(e) => setEndingCash(e.value ?? 0)} prefix="₹" className="w-full" />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setCloseDialog(false)} />
          <Button label="Close Shift" icon="pi pi-check" severity="warning" onClick={closeShift} />
        </div>
      </Dialog>

      {/* Z-Report Dialog */}
      <Dialog header="Z-Report" visible={zDialog} onHide={() => setZDialog(false)} style={{ width: '480px' }}>
        {zData && (
          <div className="space-y-4 p-2">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Cashier:</span> <span className="font-semibold">{zData.shift.cashier}</span></div>
              <div><span className="text-gray-500">Start:</span> <span>{new Date(zData.shift.startTime).toLocaleString('en-IN')}</span></div>
              {zData.shift.endTime && <div><span className="text-gray-500">End:</span> <span>{new Date(zData.shift.endTime).toLocaleString('en-IN')}</span></div>}
              <div><span className="text-gray-500">Starting Cash:</span> <span>₹{zData.shift.startingCash}</span></div>
              {zData.shift.endingCash != null && <div><span className="text-gray-500">Ending Cash:</span> <span>₹{zData.shift.endingCash}</span></div>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Sales', value: fmt(zData.summary.totalSales), color: 'text-green-600' },
                { label: 'Cash Sales', value: fmt(zData.summary.cashSales), color: 'text-blue-600' },
                { label: 'UPI Sales', value: fmt(zData.summary.upiSales), color: 'text-purple-600' },
                { label: 'Invoices', value: zData.summary.invoiceCount, color: 'text-gray-700' },
                { label: 'Refunds', value: zData.summary.refundCount, color: 'text-red-600' },
                { label: 'Suspended', value: zData.summary.suspendedCount, color: 'text-orange-600' },
              ].map((s) => (
                <Card key={s.label} className="text-center p-2">
                  <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-gray-500">{s.label}</div>
                </Card>
              ))}
            </div>
            <div className="flex justify-end no-print">
              <Button label="Print Z-Report" icon="pi pi-print" onClick={() => window.print()} />
            </div>
          </div>
        )}
      </Dialog>
    </AppShell>
  );
}
