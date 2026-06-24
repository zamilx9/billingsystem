'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { getUser, removeToken } from '@/lib/auth';
import { User } from '@/types';

const adminNav = [
  { label: 'Dashboard', icon: 'pi pi-home', href: '/dashboard' },
  { label: 'Products', icon: 'pi pi-box', href: '/products' },
  { label: 'Categories', icon: 'pi pi-tags', href: '/categories' },
  { label: 'Inventory', icon: 'pi pi-list', href: '/inventory' },
  { label: 'Customers', icon: 'pi pi-users', href: '/customers' },
  { label: 'Suppliers', icon: 'pi pi-truck', href: '/suppliers' },
  { label: 'Purchases', icon: 'pi pi-shopping-cart', href: '/purchases' },
  { label: 'Sales', icon: 'pi pi-receipt', href: '/sales' },
  { label: 'Reports', icon: 'pi pi-chart-bar', href: '/reports' },
  { label: 'Shifts', icon: 'pi pi-clock', href: '/shifts' },
  { label: 'Users', icon: 'pi pi-user', href: '/users' },
];

const cashierNav = [
  { label: 'Billing', icon: 'pi pi-calculator', href: '/billing' },
  { label: 'My Sales', icon: 'pi pi-receipt', href: '/sales' },
];

const adminOnlyPaths = ['/dashboard', '/products', '/categories', '/inventory', '/customers', '/suppliers', '/purchases', '/reports', '/shifts', '/users'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const u = getUser();
    if (!u) return router.replace('/login');
    setUser(u);
    // Redirect cashiers away from admin-only pages
    if (u.role === 'cashier' && adminOnlyPaths.some((p) => pathname.startsWith(p))) {
      router.replace('/billing');
    }
  }, [router, pathname]);

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  }, []);

  const logout = () => {
    removeToken();
    router.replace('/login');
  };

  const nav = user?.role === 'admin' ? adminNav : cashierNav;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-indigo-900 text-white flex flex-col transition-all duration-200`}>
        <div className="p-4 flex items-center gap-3 border-b border-indigo-700">
          <i className="pi pi-store text-2xl text-indigo-300" />
          {sidebarOpen && <span className="font-bold text-lg">POS System</span>}
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 text-sm hover:bg-indigo-700 transition-colors ${pathname === item.href ? 'bg-indigo-700 border-r-4 border-indigo-300' : ''}`}
            >
              <i className={`${item.icon} text-indigo-300`} />
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-indigo-700">
          {sidebarOpen && (
            <div className="text-xs text-indigo-300 mb-2">
              <div className="font-medium text-white">{user?.fullName}</div>
              <div className="capitalize">{user?.role}</div>
            </div>
          )}
          <button onClick={logout} className="flex items-center gap-2 text-indigo-300 hover:text-white text-sm">
            <i className="pi pi-sign-out" />
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700">
            <i className="pi pi-bars text-xl" />
          </button>
          <h1 className="text-lg font-semibold text-gray-700 flex-1">
            {nav.find((n) => n.href === pathname)?.label || 'POS System'}
          </h1>
          <span className="text-sm text-gray-500">{currentDate}</span>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
