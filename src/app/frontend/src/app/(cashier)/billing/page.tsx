'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Toast } from 'primereact/toast';
import { AutoComplete } from 'primereact/autocomplete';
import api from '@/lib/api';
import { Product, Customer, CartItem, SuspendedBill, Category } from '@/types';
import InvoicePrint from '@/components/invoice/InvoicePrint';
import { getProductImage } from '@/lib/productImages';

// Thermal Receipt Styles
const thermalStyles = `
  @media print {
    * { margin: 0; padding: 0; }
    body { font-family: 'Courier New', monospace; }
    .no-print { display: none !important; }
    .receipt-container {
      width: 100%;
      max-width: 80mm;
      margin: 0 auto;
    }
    .receipt-58mm { max-width: 58mm; }
    .receipt-80mm { max-width: 80mm; }
  }
`;

const money = (value: unknown) => Number(value || 0).toFixed(2);

export default function BillingPage() {
  const toast = useRef<Toast>(null);
  const barcodeRef = useRef<HTMLInputElement>(null);
  const customerSearchRef = useRef<HTMLInputElement>(null);
  const productSearchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const customerSearchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const productSearchAbort = useRef<AbortController | null>(null);
  const customerSearchAbort = useRef<AbortController | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerResults, setCustomerResults] = useState<Customer[]>([]);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed' | null>(null);
  const [discountValue, setDiscountValue] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'udhaar'>('cash');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'partial'>('paid');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [suspendedBills, setSuspendedBills] = useState<SuspendedBill[]>([]);
  const [showSuspended, setShowSuspended] = useState(false);
  const [completedSale, setCompletedSale] = useState<any>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    barcodeRef.current?.focus();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!activeCategory) {
      setProducts([]);
      return;
    }
    fetchProducts();
  }, [activeCategory]);

  useEffect(() => () => {
    if (productSearchTimer.current) clearTimeout(productSearchTimer.current);
    if (customerSearchTimer.current) clearTimeout(customerSearchTimer.current);
    productSearchAbort.current?.abort();
    customerSearchAbort.current?.abort();
  }, []);

  const fetchProducts = useCallback(async (search = '', signal?: AbortSignal) => {
    try {
      const params: Record<string, string> = { limit: '50', includeTotal: 'false' };
      const trimmedSearch = search.trim();
      if (trimmedSearch) params.search = trimmedSearch;
      if (activeCategory && !trimmedSearch) params.categoryId = activeCategory;
      const { data } = await api.get('/products', { params, signal });
      setProducts(data);
    } catch (error: any) {
      if (error.code === 'ERR_CANCELED') return;
      setProducts([]);
    }
  }, [activeCategory]);

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch {
      setCategories([]);
    }
  };

  const fetchSuspended = () => {
    api.get('/suspended-bills').then((r) => setSuspendedBills(r.data)).catch(() => {});
  };

  const openSuspendedBills = () => {
    setShowSuspended(true);
    fetchSuspended();
  };

  const handleSearchInput = useCallback(async (q: string) => {
    setSearchQuery(q);
    if (productSearchTimer.current) clearTimeout(productSearchTimer.current);
    productSearchAbort.current?.abort();

    // Quick barcode match
    if (q.trim().length > 3) {
      try {
        const { data } = await api.get('/products', {
          params: { search: q.trim(), limit: 5, includeTotal: false },
        });
        const match = data.find((p: Product) => p.barcode === q.trim() || p.sku === q.trim());
        if (match) {
          addToCart(match);
          setSearchQuery('');
          barcodeRef.current?.focus();
          return;
        }
      } catch { }
    }

    // Regular search with debounce
    productSearchTimer.current = setTimeout(() => {
      const controller = new AbortController();
      productSearchAbort.current = controller;
      fetchProducts(q.trim(), controller.signal);
    }, 300);
  }, [fetchProducts]);

  const searchCustomers = async (q: string) => {
    if (customerSearchTimer.current) clearTimeout(customerSearchTimer.current);
    customerSearchAbort.current?.abort();

    if (q.trim().length < 2) {
      setCustomerResults([]);
      return;
    }

    customerSearchTimer.current = setTimeout(async () => {
      try {
        const controller = new AbortController();
        customerSearchAbort.current = controller;
        const { data } = await api.get('/customers', {
          params: { search: q.trim(), limit: 8, includeTotal: false },
          signal: controller.signal,
        });
        setCustomerResults(data);
      } catch (error: any) {
        if (error.code !== 'ERR_CANCELED') setCustomerResults([]);
      }
    }, 300);
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) => i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, {
        productId: product.id,
        productName: product.productName,
        unitType: product.unitType,
        quantity: 1,
        sellingPrice: Number(product.retailPrice),
        purchasePrice: Number(product.purchasePrice),
        gstPercentage: Number(product.gstPercentage),
        barcode: product.barcode,
      }];
    });
  };

  const removeFromCart = (productId: string) => setCart((prev) => prev.filter((i) => i.productId !== productId));
  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) return removeFromCart(productId);
    setCart((prev) => prev.map((i) => i.productId === productId ? { ...i, quantity: qty } : i));
  };

  const subtotal = cart.reduce((s, i) => s + i.sellingPrice * i.quantity, 0);
  const totalGst = cart.reduce((s, i) => s + (i.sellingPrice * i.quantity * i.gstPercentage) / 100, 0);
  const discountAmount = discountType === 'percentage' ? (subtotal * discountValue) / 100 : (discountType === 'fixed' ? discountValue : 0);
  const grandTotal = subtotal + totalGst - discountAmount;
  const changeAmount = paymentStatus === 'paid' ? Math.max(0, amountPaid - grandTotal) : 0;

  const completeSale = async () => {
    if (cart.length === 0) return toast.current?.show({ severity: 'warn', summary: 'Empty Cart' });
    if (paymentMethod === 'udhaar' && !customer) return toast.current?.show({ severity: 'warn', summary: 'Select Customer', detail: 'Udhaar sales require a customer' });

    setLoading(true);
    try {
      const backendPaymentMethod = paymentMethod === 'udhaar' ? 'cash' : paymentMethod;
      const paymentStatusToSend = paymentMethod === 'udhaar' ? 'partial' : paymentStatus;
      const { data } = await api.post('/sales', {
        customerId: customer?.id,
        items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity, sellingPrice: i.sellingPrice })),
        discountType,
        discountValue,
        paymentMethod: backendPaymentMethod,
        paymentStatus: paymentStatusToSend,
        amountPaid: paymentStatusToSend === 'partial' ? amountPaid : grandTotal,
      });
      setCompletedSale(data);
      setShowInvoice(true);
      setCart([]);
      setCustomer(null);
      setPaymentMethod('cash');
      setPaymentStatus('paid');
      setAmountPaid(0);
      setDiscountType(null);
      setDiscountValue(0);
      setSearchQuery('');
      toast.current?.show({ severity: 'success', summary: 'Sale Complete', detail: data.invoiceNumber });
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message || 'Sale failed' });
    } finally {
      setLoading(false);
    }
  };

  const holdBill = async () => {
    if (cart.length === 0) return;
    await api.post('/suspended-bills', { customerId: customer?.id, cartData: cart, subtotal });
    toast.current?.show({ severity: 'info', summary: 'Bill Held', detail: 'Bill suspended for 24 hours' });
    setCart([]);
    setCustomer(null);
    setPaymentMethod('cash');
    setPaymentStatus('paid');
    setAmountPaid(0);
    setDiscountType(null);
    setDiscountValue(0);
    fetchSuspended();
  };

  const resumeBill = async (id: string) => {
    const { data } = await api.post(`/suspended-bills/${id}/resume`);
    setCart(data.cartData);
    if (data.customerId) {
      try {
        const customerResp = await api.get(`/customers/${data.customerId}`);
        setCustomer(customerResp.data);
      } catch {
        setCustomer(null);
      }
    } else {
      setCustomer(null);
    }
    setShowSuspended(false);
    fetchSuspended();
  };

  return (
    <AppShell>
      <Toast ref={toast} />
      <div className="flex gap-3 h-[calc(100vh-112px)] min-h-0 overflow-hidden">
        {/* Left: Search & Categories */}
        <div className="w-64 flex min-h-0 flex-col gap-2">
          <div className="bg-slate-900 rounded-lg p-3 shadow-lg text-white">
            <div className="flex flex-col gap-2">
              <div className="text-sm font-semibold tracking-wide">Search Product</div>
              <InputText
                ref={barcodeRef}
                value={searchQuery}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Type product name or scan barcode..."
                className="w-full rounded-lg bg-white text-slate-900 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm flex-1 overflow-hidden flex flex-col">
            <div className="p-3 border-b border-slate-200 flex-shrink-0">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Categories</div>
            </div>
            <div className="p-2 overflow-y-auto flex-1">
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className={`rounded-lg px-2 py-1 text-xs font-medium transition ${!activeCategory ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  All
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    className={`rounded-lg px-2 py-1 text-xs font-medium transition ${activeCategory === category.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Center: Product Results */}
        <div className="flex-1 min-h-0 flex flex-col gap-2">
          <div className="bg-white rounded-lg shadow-sm flex-1 min-h-0 overflow-hidden flex flex-col">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Available Products</div>
                <h2 className="text-sm font-semibold text-slate-900">{products.length} items</h2>
              </div>
            </div>
            <div className="p-3 overflow-y-auto flex-1">
              {products.length === 0 ? (
                <div className="flex h-full items-center justify-center text-slate-400 text-xs">
                  {searchQuery || activeCategory ? 'No products found.' : 'Search or select a category'}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2 text-left transition hover:shadow-md hover:border-blue-300"
                    >
                      {Number(product.currentStock) <= Number(product.reorderLevel) && (
                        <span className="absolute right-2 top-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">Low</span>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <button type="button" onClick={() => addToCart(product)} className="min-w-0 flex-1 text-left">
                          <div className="truncate text-xs font-semibold text-slate-900">{product.productName}</div>
                          <div className="text-xs text-slate-500 mt-0.5">Stock: {product.currentStock}</div>
                        </button>
                        <div className="text-right flex-shrink-0">
                          <div className="text-xs font-bold text-slate-900">₹{money(product.retailPrice)}</div>
                          <div className="text-xs text-slate-400">{product.unitType}</div>
                        </div>
                        <Button
                          icon="pi pi-plus"
                          size="small"
                          rounded
                          outlined
                          className="h-8 w-8 flex-shrink-0 p-0"
                          aria-label={`Add ${product.productName}`}
                          tooltip="Add item"
                          onClick={() => addToCart(product)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm h-[500px] overflow-hidden flex flex-col flex-shrink-0">
            <div className="p-3 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Added Items</div>
                <h2 className="text-sm font-semibold text-slate-900">{cart.length} products in bill</h2>
              </div>
              {cart.length > 0 && (
                <Button
                  icon="pi pi-trash"
                  label="Clear"
                  size="small"
                  outlined
                  severity="danger"
                  className="p-2 text-xs"
                  onClick={() => setCart([])}
                />
              )}
            </div>
            <div className="flex-1 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex h-full items-center justify-center text-slate-400 text-xs">
                  Add products to see them here
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {cart.map((item) => (
                    <div key={item.productId} className="grid grid-cols-[minmax(0,1fr)_136px_96px_40px] items-center gap-3 px-3 py-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900">{item.productName}</div>
                        <div className="text-xs text-slate-500">
                          Rs {money(item.sellingPrice)} / {item.unitType}
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-1 rounded-md bg-slate-50 p-1">
                        <Button
                          icon="pi pi-minus"
                          size="small"
                          outlined
                          rounded
                          onClick={() => updateQty(item.productId, item.quantity - 1)}
                          className="h-8 w-8 p-0"
                          aria-label={`Remove one ${item.productName}`}
                          tooltip="Remove one"
                        />
                        <InputNumber
                          value={item.quantity}
                          onValueChange={(e) => updateQty(item.productId, Number(e.value ?? 1))}
                          min={1}
                          inputClassName="w-10 text-center text-sm font-semibold p-1"
                          className="w-10"
                          showButtons={false}
                        />
                        <Button
                          icon="pi pi-plus"
                          size="small"
                          outlined
                          rounded
                          onClick={() => updateQty(item.productId, item.quantity + 1)}
                          className="h-8 w-8 p-0"
                          aria-label={`Add one ${item.productName}`}
                          tooltip="Add one"
                        />
                      </div>
                      <div className="text-right text-sm font-bold text-slate-900">
                        Rs {(item.sellingPrice * item.quantity).toFixed(2)}
                      </div>
                      <Button
                        icon="pi pi-times"
                        size="small"
                        text
                        rounded
                        severity="danger"
                        onClick={() => removeFromCart(item.productId)}
                        className="h-8 w-8 p-0"
                        title="Remove product"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Cart & Payment */}
        <div className="w-96 flex flex-col gap-2 overflow-hidden">
          {/* Bill Header */}
          <div className="bg-white rounded-lg p-3 shadow-sm flex-shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Current Bill</div>
                <div className="text-xs font-semibold text-slate-900 mt-1">INV-{new Date().toLocaleDateString('en-CA').replace(/-/g, '')}-001</div>
              </div>
              <div className="flex gap-1">
                <Button icon="pi pi-play" size="small" outlined className="p-2" onClick={completeSale} />
                <Button icon="pi pi-users" size="small" outlined className="p-2" onClick={openSuspendedBills} />
                <Button icon="pi pi-trash" size="small" outlined severity="danger" className="p-2" onClick={() => setCart([])} />
              </div>
            </div>
          </div>

          {/* Customer */}
          <div className="bg-white rounded-lg p-3 shadow-sm flex-shrink-0">
            <label className="block text-xs font-medium text-gray-700 mb-1">Customer (Udhaar)</label>
            {customer ? (
              <div className="flex items-center justify-between p-2 bg-indigo-50 rounded-lg">
                <div>
                  <div className="font-medium text-xs">{customer.customerName}</div>
                  <div className="text-xs text-gray-500">{customer.phone}</div>
                </div>
                <Button icon="pi pi-times" size="small" text rounded onClick={() => setCustomer(null)} />
              </div>
            ) : (
              <AutoComplete
                value={customerSearch}
                suggestions={customerResults}
                completeMethod={(e) => { setCustomerSearch(e.query); searchCustomers(e.query); }}
                field="customerName"
                itemTemplate={(c: Customer) => (
                  <div className="text-xs">
                    <div>{c.customerName}</div>
                    <div className="text-xs text-gray-400">{c.phone}</div>
                  </div>
                )}
                onSelect={(e) => { setCustomer(e.value); setCustomerSearch(''); }}
                placeholder="Search customer..."
                className="w-full"
                inputClassName="w-full text-xs"
                inputRef={customerSearchRef}
              />
            )}
          </div>

          {/* Discount */}
          <div className="bg-white rounded-lg p-3 shadow-sm flex-shrink-0">
            <label className="block text-xs font-medium text-gray-700 mb-1">Discount</label>
            <div className="flex gap-1 mb-2">
              <Button label="%" size="small" outlined={discountType !== 'percentage'} onClick={() => setDiscountType('percentage')} className="flex-1 p-2 text-xs" />
              <Button label="₹ Fixed" size="small" outlined={discountType !== 'fixed'} onClick={() => setDiscountType('fixed')} className="flex-1 p-2 text-xs" />
              {discountType && <Button icon="pi pi-times" size="small" text onClick={() => { setDiscountType(null); setDiscountValue(0); }} className="p-2" />}
            </div>
            {discountType && (
              <InputNumber value={discountValue} onValueChange={(e) => setDiscountValue(e.value ?? 0)} suffix={discountType === 'percentage' ? '%' : undefined} prefix={discountType === 'fixed' ? '₹' : undefined} className="w-full text-xs" min={0} />
            )}
          </div>

          {/* Totals */}
          <div className="bg-white rounded-lg p-3 shadow-sm flex-shrink-0">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-gray-600"><span>GST</span><span>₹{totalGst.toFixed(2)}</span></div>
              {discountAmount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{discountAmount.toFixed(2)}</span></div>}
              <div className="flex justify-between font-bold text-sm border-t pt-1 text-slate-900"><span>Total</span><span>₹{grandTotal.toFixed(2)}</span></div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-lg p-3 shadow-sm flex-shrink-0">
            <label className="block text-xs font-medium text-gray-700 mb-1">Payment</label>
            <div className="flex gap-1 mb-2">
              <Button label="Cash" size="small" outlined={paymentMethod !== 'cash'} onClick={() => setPaymentMethod('cash')} className="flex-1 p-2 text-xs" />
              <Button label="UPI" size="small" outlined={paymentMethod !== 'upi'} onClick={() => setPaymentMethod('upi')} className="flex-1 p-2 text-xs" />
              <Button label="Udhaar" size="small" outlined={paymentMethod !== 'udhaar'} onClick={() => { setPaymentMethod('udhaar'); setPaymentStatus('partial'); }} className="flex-1 p-2 text-xs" />
            </div>

            {customer && paymentMethod !== 'udhaar' && (
              <div className="flex gap-1 mb-2">
                <Button label="Full" size="small" outlined={paymentStatus !== 'paid'} onClick={() => setPaymentStatus('paid')} className="flex-1 p-2 text-xs" />
                <Button label="Partial" size="small" outlined={paymentStatus !== 'partial'} onClick={() => setPaymentStatus('partial')} className="flex-1 p-2 text-xs" severity="warning" />
              </div>
            )}

            {paymentStatus === 'partial' && (
              <div className="mb-2">
                <label className="block text-xs text-gray-500 mb-1">Amount Paid</label>
                <InputNumber value={amountPaid} onValueChange={(e) => setAmountPaid(e.value ?? 0)} prefix="₹" className="w-full text-xs" max={grandTotal} />
                <div className="text-xs text-orange-600 mt-1">Pending: ₹{Math.max(0, grandTotal - amountPaid).toFixed(2)}</div>
              </div>
            )}

            {paymentStatus === 'paid' && paymentMethod === 'cash' && (
              <div className="mb-2">
                <label className="block text-xs text-gray-500 mb-1">Amount Received</label>
                <InputNumber value={amountPaid || grandTotal} onValueChange={(e) => setAmountPaid(e.value ?? grandTotal)} prefix="₹" className="w-full text-xs" min={grandTotal} />
                {changeAmount > 0 && <div className="text-xs text-green-600 mt-1 font-semibold">Change: ₹{changeAmount.toFixed(2)}</div>}
              </div>
            )}
          </div>

          <Button
            label="Complete Sale"
            icon="pi pi-check"
            size="small"
            loading={loading}
            disabled={cart.length === 0}
            onClick={completeSale}
            className="w-full p-3 text-sm"
          />
        </div>
      </div>

      {/* Suspended Bills Dialog */}
      <Dialog header="Held Bills" visible={showSuspended} onHide={() => setShowSuspended(false)} style={{ width: '500px' }}>
        <DataTable value={suspendedBills} size="small">
          <Column field="createdAt" header="Time" body={(r) => new Date(r.createdAt).toLocaleTimeString('en-IN')} />
          <Column field="customer.customerName" header="Customer" body={(r) => r.customer?.customerName || 'Walk-in'} />
          <Column field="subtotal" header="Amount" body={(r) => `₹${r.subtotal || 0}`} />
          <Column header="Expires" body={(r) => new Date(r.expiresAt).toLocaleTimeString('en-IN')} />
          <Column header="" body={(r) => (
            <Button label="Resume" size="small" onClick={() => resumeBill(r.id)} />
          )} />
        </DataTable>
      </Dialog>

      {/* Invoice Dialog */}
      {completedSale && (
        <Dialog header="Invoice" visible={showInvoice} onHide={() => setShowInvoice(false)} style={{ width: '700px' }}>
          <InvoicePrint sale={completedSale} />
          <div className="flex justify-end gap-2 mt-4 no-print">
            <Button label="Print" icon="pi pi-print" onClick={() => window.print()} />
            <Button label="Close" text onClick={() => setShowInvoice(false)} />
          </div>
        </Dialog>
      )}
    </AppShell>
  );
}
