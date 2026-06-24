'use client';
import { useState, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { TabView, TabPanel } from 'primereact/tabview';
import { Toast } from 'primereact/toast';
import api from '@/lib/api';

export default function ReportsPage() {
  const toast = useRef<Toast>(null);
  const [dailyDate, setDailyDate] = useState<Date>(new Date());
  const [profitFrom, setProfitFrom] = useState<Date | null>(null);
  const [profitTo, setProfitTo] = useState<Date | null>(null);
  const [dailyData, setDailyData] = useState<any>(null);
  const [profitData, setProfitData] = useState<any>(null);
  const [inventoryData, setInventoryData] = useState<any>(null);
  const [cashierData, setCashierData] = useState<any>(null);
  const [expiryData, setExpiryData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fmt = (n: number) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const fetchDaily = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/reports/daily?date=${dailyDate.toISOString().split('T')[0]}`);
      setDailyData(data);
    } catch (err: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'Failed to generate daily report' });
    } finally {
      setLoading(false);
    }
  };

  const fetchProfit = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (profitFrom) params.set('from', profitFrom.toISOString());
      if (profitTo) params.set('to', profitTo.toISOString());
      const { data } = await api.get(`/reports/profit?${params}`);
      setProfitData(data);
    } catch (err: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'Failed to generate profit report' });
    } finally {
      setLoading(false);
    }
  };

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/reports/inventory');
      setInventoryData(data);
    } catch (err: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'Failed to load inventory report' });
    } finally {
      setLoading(false);
    }
  };

  const fetchCashier = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/reports/cashier');
      setCashierData(data);
    } catch (err: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'Failed to load cashier report' });
    } finally {
      setLoading(false);
    }
  };

  const fetchExpiry = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/reports/expiry?days=30');
      setExpiryData(data);
    } catch (err: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'Failed to load expiry report' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <Toast ref={toast} />
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Reports & Analytics</h2>

      <TabView>
        <TabPanel header="Daily Sales">
          <div className="flex items-center gap-3 mb-4">
            <Calendar value={dailyDate} onChange={(e) => setDailyDate(e.value as Date)} dateFormat="dd/mm/yy" />
            <Button label="Generate" icon="pi pi-refresh" onClick={fetchDaily} loading={loading} />
          </div>
          {dailyData && (
            <>
              <div className="grid grid-cols-3 gap-4 mb-4">
                {[
                  { label: 'Total Revenue', value: fmt(dailyData.total) },
                  { label: 'Cash Sales', value: fmt(dailyData.cashTotal) },
                  { label: 'UPI Sales', value: fmt(dailyData.upiTotal) },
                ].map((s) => (
                  <Card key={s.label} className="text-center">
                    <div className="text-2xl font-bold text-indigo-600">{s.value}</div>
                    <div className="text-sm text-gray-500">{s.label}</div>
                  </Card>
                ))}
              </div>
              <DataTable value={dailyData.sales} size="small" paginator rows={15} scrollable>
                <Column field="invoiceNumber" header="Invoice #" />
                <Column field="cashier.fullName" header="Cashier" />
                <Column field="customer.customerName" header="Customer" body={(r) => r.customer?.customerName || 'Walk-in'} />
                <Column field="paymentMethod" header="Method" body={(r) => <span className="capitalize">{r.paymentMethod || 'Not set'}</span>} />
                <Column field="paymentStatus" header="Status" body={(r) => (
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    r.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                    r.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {r.paymentStatus}
                  </span>
                )} />
                <Column field="grandTotal" header="Total" body={(r) => fmt(r.grandTotal)} />
              </DataTable>
            </>
          )}
        </TabPanel>

        <TabPanel header="Profit Report">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <Calendar value={profitFrom} onChange={(e) => setProfitFrom(e.value as Date)} placeholder="From date" dateFormat="dd/mm/yy" />
            <Calendar value={profitTo} onChange={(e) => setProfitTo(e.value as Date)} placeholder="To date" dateFormat="dd/mm/yy" />
            <Button label="Generate" icon="pi pi-refresh" onClick={fetchProfit} loading={loading} />
          </div>
          {profitData && (
            <>
              <div className="grid grid-cols-4 gap-4 mb-4">
                {[
                  { label: 'Total Profit', value: fmt(profitData.totalProfit) },
                  { label: 'Total Items Sold', value: profitData.itemCount },
                  { label: 'Avg Profit/Item', value: fmt(Number(profitData.totalProfit) / profitData.itemCount) },
                ].map((s) => (
                  <Card key={s.label} className="text-center">
                    <div className="text-2xl font-bold text-green-600">{s.value}</div>
                    <div className="text-sm text-gray-500">{s.label}</div>
                  </Card>
                ))}
              </div>
              <DataTable
                value={Object.entries(profitData.byProduct).map(([name, v]: any) => ({ name, ...v }))}
                size="small"
                paginator
                rows={15}
                scrollable
              >
                <Column field="name" header="Product" sortable />
                <Column field="sku" header="SKU" />
                <Column field="category" header="Category" />
                <Column field="quantity" header="Qty Sold" sortable />
                <Column field="totalCost" header="Total Cost" body={(r) => fmt(r.totalCost)} sortable />
                <Column field="totalSales" header="Total Sales" body={(r) => fmt(r.totalSales)} sortable />
                <Column field="profit" header="Profit" body={(r) => fmt(r.profit)} sortable />
                <Column field="currentStock" header="Current Stock" />
              </DataTable>
            </>
          )}
        </TabPanel>

        <TabPanel header="Inventory">
          <Button label="Load Inventory" icon="pi pi-refresh" onClick={fetchInventory} loading={loading} className="mb-4" />
          {inventoryData && (
            <>
              <div className="grid grid-cols-3 gap-4 mb-4">
                {[
                  { label: 'Total Products', value: inventoryData.total },
                  { label: 'Low Stock Items', value: inventoryData.lowStockCount },
                  { label: 'Total Stock Value', value: fmt(inventoryData.totalStockValue || 0) },
                ].map((s) => (
                  <Card key={s.label} className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{s.value}</div>
                    <div className="text-sm text-gray-500">{s.label}</div>
                  </Card>
                ))}
              </div>
              <DataTable value={inventoryData.products} size="small" paginator rows={20} filterDisplay="row" scrollable>
                <Column field="productName" header="Product" filter sortable />
                <Column field="sku" header="SKU" />
                <Column field="category.name" header="Category" />
                <Column field="unitType" header="Unit" />
                <Column field="currentStock" header="Stock" sortable />
                <Column field="reorderLevel" header="Reorder Level" />
                <Column field="purchasePrice" header="Purchase Price" body={(r) => fmt(r.purchasePrice)} />
                <Column field="retailPrice" header="Retail Price" body={(r) => fmt(r.retailPrice)} />
                <Column field="stockValue" header="Stock Value" body={(r) => fmt(r.stockValue)} />
                <Column header="Status" body={(r) => (
                  <span className={Number(r.currentStock) <= Number(r.reorderLevel)
                    ? 'text-red-600 font-semibold'
                    : 'text-green-600'
                  }>
                    {r.status}
                  </span>
                )} />
                {inventoryData.products[0]?.expiryDate && (
                  <Column field="expiryDate" header="Expiry" body={(r) => r.expiryDate ? new Date(r.expiryDate).toLocaleDateString('en-IN') : 'N/A'} />
                )}
              </DataTable>
            </>
          )}
        </TabPanel>

        <TabPanel header="Cashier Sales">
          <Button label="Load Report" icon="pi pi-refresh" onClick={fetchCashier} loading={loading} className="mb-4" />
          {cashierData && (
            <DataTable value={cashierData} size="small" paginator rows={15} scrollable>
              <Column field="cashier" header="Cashier" />
              <Column field="invoiceCount" header="Invoices" />
              <Column field="total" header="Total Sales" body={(r) => fmt(r.total)} />
              <Column field="cashTotal" header="Cash Sales" body={(r) => fmt(r.cashTotal || 0)} />
              <Column field="upiTotal" header="UPI Sales" body={(r) => fmt(r.upiTotal || 0)} />
              <Column field="paidCount" header="Paid" />
              <Column field="partialCount" header="Partial" />
              <Column field="unpaidCount" header="Unpaid" />
            </DataTable>
          )}
        </TabPanel>

        <TabPanel header="Expiry Alert">
          <Button label="Check Expiry (Next 30 days)" icon="pi pi-refresh" onClick={fetchExpiry} loading={loading} className="mb-4" />
          {expiryData && (
            <>
              <div className="mb-3 text-sm text-orange-600 font-semibold">{expiryData.count} products expiring within 30 days</div>
              <DataTable value={expiryData.products} size="small">
                <Column field="productName" header="Product" />
                <Column field="category.name" header="Category" />
                <Column field="currentStock" header="Stock" />
                <Column field="expiryDate" header="Expiry Date" body={(r) => new Date(r.expiryDate).toLocaleDateString('en-IN')} sortable />
              </DataTable>
            </>
          )}
        </TabPanel>
      </TabView>
    </AppShell>
  );
}
