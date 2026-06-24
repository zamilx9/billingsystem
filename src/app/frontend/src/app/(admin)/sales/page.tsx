'use client';
import { useEffect, useState, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { Calendar } from 'primereact/calendar';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import { Sale } from '@/types';
import InvoicePrint from '@/components/invoice/InvoicePrint';

export default function SalesPage() {
  const toast = useRef<Toast>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const isAdmin = getUser()?.role === 'admin';
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [viewSale, setViewSale] = useState<Sale | null>(null);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Sale | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const fetchSales = (pg = 1) => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(pg), limit: '30' });
    if (from) params.set('from', from.toISOString());
    if (to) params.set('to', to.toISOString());
    // Cashiers only see their own sales
    if (!isAdmin) params.set('cashierId', getUser()?.id);
    api.get(`/sales?${params}`).then((r) => { setSales(r.data.sales); setTotal(r.data.total); }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchSales(); }, []);

  const loadDetail = async (id: string) => {
    const { data } = await api.get(`/sales/${id}`);
    setViewSale(data);
  };

  const cancelSale = async () => {
    if (!cancelTarget) return;
    try {
      await api.post(`/sales/${cancelTarget.id}/cancel`, { cancellationReason: cancelReason });
      toast.current?.show({ severity: 'success', summary: 'Invoice Cancelled' });
      setCancelDialog(false);
      fetchSales();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  const fmt = (n: number) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <AppShell>
      <Toast ref={toast} />
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-xl font-semibold text-gray-800">
            {isAdmin ? `Sales History (${total} records)` : 'My Sales'}
          </h2>
          {isAdmin && (
            <div className="flex gap-2 items-center flex-wrap">
              <Calendar value={from} onChange={(e) => setFrom(e.value as Date)} placeholder="From" dateFormat="dd/mm/yy" showButtonBar />
              <Calendar value={to} onChange={(e) => setTo(e.value as Date)} placeholder="To" dateFormat="dd/mm/yy" showButtonBar />
              <Button label="Filter" icon="pi pi-search" size="small" onClick={() => fetchSales(1)} />
              <Button label="Clear" icon="pi pi-times" size="small" text onClick={() => { setFrom(null); setTo(null); fetchSales(1); }} />
            </div>
          )}
        </div>

        <DataTable value={sales} loading={loading} size="small" className="shadow-sm" paginator
          rows={30} totalRecords={total} lazy first={(page - 1) * 30}
          onPage={(e) => { setPage(Math.floor(e.first / 30) + 1); fetchSales(Math.floor(e.first / 30) + 1); }}>
          <Column field="invoiceNumber" header="Invoice #" />
          <Column field="createdAt" header="Date" body={(r) => new Date(r.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })} sortable />
          {isAdmin && <Column field="cashier.fullName" header="Cashier" />}
          <Column field="customer.customerName" header="Customer" body={(r) => r.customer?.customerName || 'Walk-in'} />
          <Column field="grandTotal" header="Total" body={(r) => fmt(r.grandTotal)} />
          <Column field="paymentMethod" header="Method" body={(r) => <Tag severity={r.paymentMethod === 'cash' ? 'success' : 'info'} value={r.paymentMethod || '-'} />} />
          <Column field="paymentStatus" header="Status" body={(r) => <Tag severity={r.paymentStatus === 'paid' ? 'success' : r.paymentStatus === 'partial' ? 'warning' : 'danger'} value={r.paymentStatus} />} />
          <Column header="Actions" body={(r) => (
            <div className="flex gap-2">
              <Button icon="pi pi-eye" size="small" text onClick={() => loadDetail(r.id)} />
              {isAdmin && !r.cancellationStatus && (
                <Button icon="pi pi-times-circle" size="small" text severity="danger" tooltip="Cancel Invoice"
                  onClick={() => { setCancelTarget(r); setCancelReason(''); setCancelDialog(true); }} />
              )}
              {r.cancellationStatus && <Tag severity="secondary" value="Cancelled" />}
            </div>
          )} />
        </DataTable>
      </div>

      {/* Invoice View */}
      <Dialog header={`Invoice ${viewSale?.invoiceNumber}`} visible={!!viewSale} onHide={() => setViewSale(null)} style={{ width: '680px' }}>
        {viewSale && (
          <>
            <InvoicePrint sale={viewSale} />
            <div className="flex justify-end gap-2 mt-4 no-print">
              <Button label="Print" icon="pi pi-print" onClick={() => window.print()} />
              <Button label="Close" text onClick={() => setViewSale(null)} />
            </div>
          </>
        )}
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog header="Cancel Invoice" visible={cancelDialog} onHide={() => setCancelDialog(false)} style={{ width: '380px' }}>
        <div className="p-2">
          <p className="text-sm text-gray-600 mb-3">Invoice: <strong>{cancelTarget?.invoiceNumber}</strong></p>
          <label className="block text-sm font-medium mb-1">Cancellation Reason *</label>
          <InputText value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="w-full" placeholder="Enter reason..." />
          <p className="text-xs text-orange-600 mt-2">Stock will be restored automatically.</p>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setCancelDialog(false)} />
          <Button label="Confirm Cancel" icon="pi pi-times" severity="danger" onClick={cancelSale} disabled={!cancelReason} />
        </div>
      </Dialog>
    </AppShell>
  );
}
