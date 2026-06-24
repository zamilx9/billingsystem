'use client';
import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import api from '@/lib/api';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  const fmt = (n: number) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <AppShell>
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-800">Dashboard</h2>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Today's Revenue", value: fmt(data?.today?.revenue || 0), icon: 'pi-indian-rupee', color: 'bg-green-50 text-green-600' },
            { label: 'Invoices Today', value: data?.today?.invoiceCount || 0, icon: 'pi-receipt', color: 'bg-blue-50 text-blue-600' },
            { label: 'Cash Sales', value: fmt(data?.today?.cashRevenue || 0), icon: 'pi-money-bill', color: 'bg-yellow-50 text-yellow-600' },
            { label: 'UPI Sales', value: fmt(data?.today?.upiRevenue || 0), icon: 'pi-credit-card', color: 'bg-purple-50 text-purple-600' },
          ].map((s) => (
            <Card key={s.label} className="shadow-sm">
              <div className={`flex items-center gap-4 p-2`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${s.color}`}>
                  <i className={`pi ${s.icon} text-xl`} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-800">{loading ? '...' : s.value}</div>
                  <div className="text-sm text-gray-500">{s.label}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Cashier Stats */}
          <Card title="Cashier Performance Today" className="shadow-sm">
            <DataTable value={data?.cashierStats || []} loading={loading} size="small" emptyMessage="No cashier data">
              <Column field="name" header="Cashier" />
              <Column field="invoiceCount" header="Invoices" />
              <Column field="total" header="Total" body={(r) => fmt(r.total)} />
            </DataTable>
          </Card>

          {/* Low Stock */}
          <Card title="Low Stock Alert" className="shadow-sm">
            <DataTable value={data?.lowStock || []} loading={loading} size="small" emptyMessage="All stock levels OK">
              <Column field="productName" header="Product" />
              <Column field="currentStock" header="Stock" body={(r) => `${r.currentStock} ${r.unitType}`} />
              <Column field="reorderLevel" header="Reorder" body={(r) => `${r.reorderLevel} ${r.unitType}`} />
              <Column header="Status" body={() => <Tag severity="danger" value="Low Stock" />} />
            </DataTable>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
