import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Package,
  FolderTree,
  Tag,
  Store,
  Users,
  ShoppingCart,
  Eye,
  Heart,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Sparkles,
  Activity,
  Layers
} from 'lucide-react';
import Link from 'next/link';
import PremiumLayout from '../components/PremiumLayout';

const API = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

const entityCards = [
  { key: 'Product', label: 'Products', href: '/products', icon: Package, color: 'bg-blue-500' },
  { key: 'Category', label: 'Categories', href: '/categories', icon: FolderTree, color: 'bg-emerald-500' },
  { key: 'Brand', label: 'Brands', href: '/brands', icon: Tag, color: 'bg-amber-500' },
  { key: 'Seller', label: 'Sellers', href: '/sellers', icon: Store, color: 'bg-purple-500' },
  { key: 'User', label: 'Users', href: '/users', icon: Users, color: 'bg-indigo-500' },
  { key: 'Order', label: 'Orders', href: '/orders', icon: ShoppingCart, color: 'bg-rose-500' },
];

export default function Dashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await axios.get(`${API}/api/dashboard`)).data,
  });

  return (
    <PremiumLayout>
      {/* Dashboard Top Intro Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-blue-600 uppercase">
            OVERVIEW
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Command Center
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            A live view of the GraphCart commerce graph and active operations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/products"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-200 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Manage Catalog</span>
          </Link>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-5 text-sm font-semibold text-rose-700">
          Unable to reach the backend API. Please check your backend connection on port 4000.
        </div>
      ) : (
        <>
          {/* Top Metric Entity Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
            {entityCards.map((card, idx) => {
              const Icon = card.icon;
              const count = data?.counts?.[card.key] ?? (isLoading ? '—' : 0);
              return (
                <motion.div
                  key={card.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <Link
                    href={card.href}
                    className="group block rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color} text-white shadow-sm transition-transform group-hover:scale-110`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-blue-600" />
                    </div>
                    <p className="mt-4 text-xs font-medium text-slate-500">
                      Total {card.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900 tracking-tight">
                      {count}
                    </p>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Main Dashboard Details Grid */}
          <div className="grid gap-6 lg:grid-cols-5">
            {/* Engagement Signals Section */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-3">
              <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-blue-600" />
                    <span>Engagement Signals</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Real-time user interaction graph relationships
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 border border-emerald-200">
                  Live Sync
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-slate-500 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider">Views</span>
                    <Eye className="h-4 w-4 text-blue-500" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">
                    {data?.engagement?.VIEWED ?? 0}
                  </p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '75%' }} />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-slate-500 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider">Purchases</span>
                    <ShoppingCart className="h-4 w-4 text-emerald-500" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">
                    {data?.engagement?.PURCHASED ?? 0}
                  </p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '60%' }} />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between text-slate-500 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider">Likes</span>
                    <Heart className="h-4 w-4 text-rose-500" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">
                    {data?.engagement?.LIKED ?? 0}
                  </p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-rose-500 rounded-full" style={{ width: '85%' }} />
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/50 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Graph Vector Index Active
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Recommendation algorithms running multi-hop graph traversal in &lt;10ms
                    </p>
                  </div>
                </div>
                <Link
                  href="/relationships"
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 shadow-xs border border-slate-200 hover:bg-slate-50"
                >
                  View Graph
                </Link>
              </div>
            </section>

            {/* Recent Activity Feed */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-base text-slate-900">
                  Recent Activity
                </h3>
                <span className="text-xs font-medium text-slate-400">Live feed</span>
              </div>

              <div className="space-y-4">
                {data?.recent?.length ? (
                  data.recent.map((item: any) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl p-2.5 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold text-xs">
                          {(item.name || item.title || item.label || 'N')[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {item.name || item.title || item.email || item.id}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            New {item.label || 'Record'}
                          </p>
                        </div>
                      </div>
                      <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400">
                    New activity will appear automatically once records are created.
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </PremiumLayout>
  );
}
