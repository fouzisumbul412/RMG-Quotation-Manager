'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  FileText,
  Package,
  Users,
  PlusCircle,
  Building2,
  LayoutDashboard,
  Sun,
  Moon,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronLeft,
  ChevronRight,
  Plus,
  ShieldCheck,
  History,
  UserCheck,
  Eye,
  LogOut,
} from 'lucide-react';
import { api } from '@/lib/apiClient';
import { getRoleBadgeStyle } from '@/lib/rbac';
import { User } from '@/lib/types';

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}

export default function AppShell({
  children,
  title,
  subtitle,
  actions,
  breadcrumbs,
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userPermissions, setUserPermissions] = useState<Record<string, boolean>>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('rmg_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Sidebar minimize / collapse state
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('rmg_sidebar_collapsed') === 'true';
  });

  const badgeStyle = currentUser ? getRoleBadgeStyle(currentUser.role) : getRoleBadgeStyle('viewer');

  useEffect(() => {
    api.auth.me()
      .then(({ user, permissions }) => {
        setCurrentUser(user);
        setUserPermissions(permissions);
      })
      .catch((error: unknown) => {
        setAuthError(error instanceof Error ? error.message : 'Unable to load the signed-in user.');
      });
  }, []);
  // Synchronize document theme class whenever isDark changes
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const toggleDarkMode = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('rmg_theme', next ? 'dark' : 'light');
      }
      return next;
    });
  };

  const toggleSidebarCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('rmg_sidebar_collapsed', String(next));
      }
      return next;
    });
  };

  // Nav Items: Customers is moved immediately after Dashboard per user instruction
  const navItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Customers', href: '/customers', icon: Users, permission: 'customers:read' },
    { label: 'Quotations', href: '/quotations', icon: FileText, permission: 'quotations:read' },
    { label: 'Products', href: '/products', icon: Package, permission: 'products:read' },
    { label: 'Staff Users', href: '/users', icon: UserCheck, permission: 'users:manage' },
    { label: 'Role Matrix', href: '/roles', icon: ShieldCheck, permission: 'roles:manage' },
    { label: 'Audit Logs', href: '/audit-logs', icon: History, permission: 'audit:read' },
    { label: 'Company Profile', href: '/company', icon: Building2, permission: 'settings:update' },
  ];
  const visibleNavItems = navItems.filter(
    (item) => !item.permission || userPermissions[item.permission]
  );

  const handleLogout = async () => {
    if (typeof window !== 'undefined' && window.confirm('Are you sure you want to sign out of the RMG console?')) {
      try {
        await api.auth.logout();
        window.location.assign('/login');
      } catch (error) {
        window.alert(error instanceof Error ? error.message : 'Unable to sign out.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col md:flex-row antialiased">
      {/* Sidebar - Desktop (Minimizable / Collapsible) */}
      <aside
        className={`no-print hidden md:flex flex-col fixed inset-y-0 z-30 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-200 ease-in-out ${
          isCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-16 border-b border-slate-200 dark:border-slate-800 flex items-center transition-all ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {isCollapsed ? (
            <div className="flex flex-col items-center gap-1 group">
              <Link href="/" title="RMG Flexipack LLP" className="block relative w-9 h-9">
                <Image
                  src="/assets/aistudio/rmg_icon.png"
                  alt="RMG Flexipack Logo"
                  width={36}
                  height={36}
                  className="object-contain"
                  referrerPolicy="no-referrer"
                  priority
                />
              </Link>
              <button
                type="button"
                onClick={toggleSidebarCollapse}
                className="mt-1 p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <Link href="/" className="flex items-center gap-2.5 group min-w-0">
                {/* Official RMG Emblem cropped from PDF */}
                <div className="relative w-8 h-8 shrink-0">
                  <Image
                    src="/assets/aistudio/rmg_icon.png"
                    alt="RMG Flexipack Logo"
                    width={32}
                    height={32}
                    className="object-contain"
                    referrerPolicy="no-referrer"
                    priority
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                    RMG FLEXIPACK
                  </div>
                  <div className="text-[9px] text-slate-500 dark:text-slate-400 tracking-wider font-semibold">
                    QUOTATION MANAGER
                  </div>
                </div>
              </Link>

              {/* Minimize Sidebar Button */}
              <button
                type="button"
                onClick={toggleSidebarCollapse}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Minimize sidebar"
                aria-label="Minimize sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Quick Action Button */}
        {userPermissions['quotations:create'] && <div className={`p-3 border-b border-slate-100 dark:border-slate-800/80 ${isCollapsed ? 'flex justify-center' : ''}`}>
          {isCollapsed ? (
            <Link
              href="/quotations/new"
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
              title="Create New Quotation"
            >
              <Plus className="w-5 h-5" />
            </Link>
          ) : (
            <Link
              href="/quotations/new"
              className="flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Quotation</span>
            </Link>
          )}
        </div>}

        {/* Navigation Links */}
        <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
          {!isCollapsed && (
            <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase px-3 py-1 tracking-wider">
              Main Menu
            </div>
          )}
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                className={`flex items-center rounded-lg transition-colors ${
                  isCollapsed
                    ? 'justify-center p-2.5 my-1'
                    : 'gap-3 px-3 py-2 text-xs font-medium'
                } ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`shrink-0 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'} ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                {!isCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}

          {/* Quick Creation Links */}
          {(userPermissions['customers:create'] || userPermissions['products:create']) && <div className="pt-3">
            {!isCollapsed && (
              <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase px-3 py-1 tracking-wider">
                Quick Actions
              </div>
            )}
            {userPermissions['customers:create'] && <Link
              href="/customers/new"
              title={isCollapsed ? 'Add New Customer' : undefined}
              className={`flex items-center rounded-lg transition-colors ${
                isCollapsed
                  ? 'justify-center p-2.5 my-1'
                  : 'gap-3 px-3 py-2 text-xs font-medium'
              } ${
                pathname === '/customers/new'
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <PlusCircle className={`shrink-0 text-purple-600 dark:text-purple-400 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'}`} />
              {!isCollapsed && <span>Add Customer</span>}
            </Link>}

            {userPermissions['products:create'] && <Link
              href="/products/new"
              title={isCollapsed ? 'Add New Product' : undefined}
              className={`flex items-center rounded-lg transition-colors ${
                isCollapsed
                  ? 'justify-center p-2.5 my-1'
                  : 'gap-3 px-3 py-2 text-xs font-medium'
              } ${
                pathname === '/products/new'
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <PlusCircle className={`shrink-0 text-emerald-600 dark:text-emerald-400 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4'}`} />
              {!isCollapsed && <span>Add Product</span>}
            </Link>}
          </div>}
        </nav>

        {/* Footer controls & user */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          {/* Theme */}
          <div className={`flex items-center ${isCollapsed ? 'flex-col gap-2' : 'justify-between px-2 py-1'}`}>
            <button
              onClick={toggleDarkMode}
              className={`flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors ${
                isCollapsed ? 'p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800' : ''
              }`}
              title="Toggle Light/Dark Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              {!isCollapsed && <span>{isDark ? 'Light' : 'Dark'}</span>}
            </button>
          </div>

          {/* User profile card & logout */}
          <div
            className={`flex items-center rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 ${
              isCollapsed ? 'justify-center p-1.5' : 'justify-between p-2'
            }`}
            title={currentUser ? `${currentUser.name} (${currentUser.role})` : 'Loading user profile'}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-slate-800 dark:bg-slate-700 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {currentUser?.initials ?? '…'}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {currentUser?.name ?? 'Loading profile'}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className={`text-[9px] font-semibold px-1 rounded uppercase ${badgeStyle.bg} ${badgeStyle.text}`}>
                      {currentUser?.role.replace('_', ' ') ?? ''}
                    </span>
                  </div>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <button
                type="button"
                onClick={handleLogout}
                className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="no-print md:hidden flex items-center justify-between px-4 h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative w-7 h-7">
            <Image
              src="/assets/aistudio/rmg_icon.png"
              alt="RMG Flexipack Logo"
              width={28}
              height={28}
              className="object-contain"
              referrerPolicy="no-referrer"
              priority
            />
          </div>
          <span className="font-bold text-xs tracking-tight">RMG FLEXIPACK</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            onClick={toggleDarkMode}
            className="p-1.5 rounded text-slate-600 dark:text-slate-300"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded text-slate-600 dark:text-slate-300"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print md:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white dark:bg-slate-900 rounded-t-2xl p-5 max-h-[85vh] overflow-y-auto space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Image
                  src="/assets/aistudio/rmg_icon.png"
                  alt="RMG Logo"
                  width={24}
                  height={24}
                  className="object-contain"
                  referrerPolicy="no-referrer"
                />
                <span className="font-bold text-sm">Navigation Menu</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1">
              {userPermissions['quotations:create'] && <Link
                href="/quotations/new"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full p-2.5 mb-3 text-xs font-semibold rounded-lg bg-blue-600 text-white"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create New Quotation</span>
              </Link>}
              {visibleNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <item.icon className="w-4 h-4 text-slate-500" />
                  <span>{item.label}</span>
                </Link>
              ))}
              {(userPermissions['customers:create'] || userPermissions['products:create']) && <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                {userPermissions['customers:create'] && <Link
                  href="/customers/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  <PlusCircle className="w-4 h-4 text-purple-600" />
                  <span>Add Customer</span>
                </Link>}
                {userPermissions['products:create'] && <Link
                  href="/products/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-600" />
                  <span>Add Product</span>
                </Link>}
              </div>}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area - dynamically adjusts padding for minimized/expanded sidebar */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ease-in-out ${
          isCollapsed ? 'md:pl-[72px]' : 'md:pl-64'
        }`}
      >
        {/* Top Header */}
        <header className="no-print bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              {breadcrumbs && breadcrumbs.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {breadcrumbs.map((b, i) => (
                    <React.Fragment key={i}>
                      {b.href ? (
                        <Link href={b.href} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                          {b.label}
                        </Link>
                      ) : (
                        <span className="text-slate-900 dark:text-slate-200 font-medium">{b.label}</span>
                      )}
                      {i < breadcrumbs.length - 1 && <span className="text-slate-400">/</span>}
                    </React.Fragment>
                  ))}
                </div>
              )}
              {title && (
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
              {actions}
              <div className="h-6 w-px bg-slate-200 dark:border-slate-800 hidden sm:block mx-1" />
              
              {/* Authenticated User Badge */}
              <div className="hidden sm:flex items-center gap-2 py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
                <div className="w-6 h-6 rounded-full bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                  {currentUser?.initials ?? '…'}
                </div>
                <div className="text-left text-xs min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900 dark:text-white truncate max-w-[120px]">
                      {currentUser?.name ?? 'Loading profile'}
                    </span>
                    <span className={`text-[9px] font-semibold px-1.5 py-0.2 rounded uppercase ${badgeStyle.bg} ${badgeStyle.text}`}>
                      {currentUser?.role.replace('_', ' ') ?? ''}
                    </span>
                  </div>
                </div>
              </div>

              {/* Enterprise Logout Action */}
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/80 text-rose-700 dark:text-rose-300 transition-colors shadow-2xs"
                title="Sign Out of RMG Console"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {authError && (
            <div role="alert" className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs">
              {authError}
            </div>
          )}
          {currentUser?.role === 'viewer' && (
            <div className="mb-5 p-3 rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <Eye className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Read-only access:</strong> Your account can view permitted records but cannot make changes.
                </span>
              </div>
              <span className="text-[10px] font-semibold uppercase bg-amber-200 dark:bg-amber-900 px-2 py-0.5 rounded text-amber-800 dark:text-amber-200 shrink-0">
                Viewer Role
              </span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
