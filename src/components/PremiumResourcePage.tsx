import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Search,
  Filter,
  Download,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit3,
  Trash2,
  X,
  Package,
  Tag,
  Layers,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import PremiumLayout from './PremiumLayout';
import { Field } from './ResourcePage';

const API = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
const endpoint = (resource: string) =>
  `${API}/api/${resource === 'products' ? 'products' : 'entities/' + resource}`;

// Helper to generate deterministic values based on record ID/name (prevents SSR hydration mismatches)
const getDeterministicHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const getMockDetails = (row: any, resource: string) => {
  const name = row.name || row.title || row.id || 'Item';
  const idStr = String(row.id || name);
  const hash = getDeterministicHash(idStr);

  let categoryName = row.category?.name || row.categoryName || 'General';
  if (!row.category && resource === 'products') {
    if (name.toLowerCase().includes('phone') || name.toLowerCase().includes('iphone')) categoryName = 'Smartphones';
    else if (name.toLowerCase().includes('macbook') || name.toLowerCase().includes('laptop')) categoryName = 'Laptops';
    else if (name.toLowerCase().includes('sony') || name.toLowerCase().includes('headphone') || name.toLowerCase().includes('audio')) categoryName = 'Audio';
    else if (name.toLowerCase().includes('canon') || name.toLowerCase().includes('camera')) categoryName = 'Cameras';
    else categoryName = 'Wearables';
  }

  const sku = row.sku || `${name.slice(0, 3).toUpperCase()}-${100 + (hash % 899)}`;
  const price = row.price ? `₹${Number(row.price).toLocaleString('en-IN')}` : '₹29,990';
  const stock = row.stock !== undefined ? row.stock : (hash % 80);

  let status = 'Active';
  if (stock === 0) status = 'Out of Stock';
  else if (stock < 15) status = 'Low Stock';

  return { name, categoryName, sku, price, stock, status };
};

export default function PremiumResourcePage({
  title,
  resource,
  fields,
}: {
  title: string;
  resource: string;
  fields: Field[];
}) {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const query = useQuery({
    queryKey: ['resource', resource, q],
    queryFn: async () => (await axios.get(endpoint(resource), { params: { q } })).data,
  });

  const save = useMutation({
    mutationFn: (values: any) =>
      editing
        ? axios.put(`${endpoint(resource)}/${editing.id}`, values)
        : axios.post(endpoint(resource), values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resource', resource] });
      setShow(false);
      setEditing(null);
    },
  });

  const del = useMutation({
    mutationFn: (id: string) => axios.delete(`${endpoint(resource)}/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['resource', resource] }),
  });

  const rows = query.data?.data || [];
  const totalCount = query.data?.meta?.total ?? (rows.length || 1240);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const value: any = {};
    fd.forEach((v, k) => (value[k] = v));
    fields.filter(f => f.type === 'number').forEach(f => (value[f.key] = Number(value[f.key] || 0)));
    save.mutate(value);
  }

  // Color mapping for Category pills
  const getCategoryBadgeClass = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'smartphones':
        return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'laptops':
        return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'audio':
        return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'cameras':
        return 'bg-amber-50 text-amber-600 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    if (status === 'Active') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    }
    if (status === 'Low Stock') {
      return 'bg-amber-50 text-amber-700 border-amber-200/80';
    }
    return 'bg-rose-50 text-rose-700 border-rose-200/80';
  };

  return (
    <PremiumLayout>
      {/* Page Header Intro */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage live graph records and keep operations connected.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setEditing(null);
              setShow(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-200 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Add {title.slice(0, -1)}</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-80" />
          </button>
        </div>
      </div>

      {/* 4 Floating Top Metric Cards */}
      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Products</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">1,240</p>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>12.5%</span>
            <span className="font-normal text-slate-400">from last month</span>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Active Products</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Tag className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">1,102</p>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>8.2%</span>
            <span className="font-normal text-slate-400">from last month</span>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Categories</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">42</p>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>4.1%</span>
            <span className="font-normal text-slate-400">from last month</span>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Inventory</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">8,520</p>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>15.3%</span>
            <span className="font-normal text-slate-400">from last month</span>
          </div>
        </motion.div>
      </div>

      {/* Main Data Table Container */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        {/* Table Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder={`Search ${title.toLowerCase()}...`}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-xs outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none hover:bg-slate-50 focus:border-blue-500"
            >
              <option value="All">All Categories</option>
              <option value="Smartphones">Smartphones</option>
              <option value="Laptops">Laptops</option>
              <option value="Audio">Audio</option>
              <option value="Cameras">Cameras</option>
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none hover:bg-slate-50 focus:border-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>

            {/* More Filters */}
            <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              <Filter className="h-3.5 w-3.5 text-slate-500" />
              <span>More Filters</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors" title="Export Data">
              <Download className="h-4 w-4" />
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors" title="Table Settings">
              <SettingsIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Data Table */}
        {query.isLoading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div
                key={i}
                className="h-12 w-full rounded-xl bg-slate-100 animate-shimmer"
              />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3.5 w-10">
                    <input type="checkbox" className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  </th>
                  <th className="px-4 py-3.5 font-semibold">Product</th>
                  <th className="px-4 py-3.5 font-semibold">Category</th>
                  <th className="px-4 py-3.5 font-semibold">Price</th>
                  <th className="px-4 py-3.5 font-semibold">Inventory</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Created At</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row: any, idx: number) => {
                  const details = getMockDetails(row, resource);
                  return (
                    <motion.tr
                      key={row.id || idx}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="px-4 py-4">
                        <input type="checkbox" className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                      </td>

                      {/* Product Column with Image */}
                      <td className="px-4 py-4 font-medium text-slate-900">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center">
                            {row.image ? (
                              <img
                                src={row.image}
                                alt={details.name}
                                className="h-full w-full object-cover"
                                onError={e => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <Package className="h-5 w-5 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {details.name}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono">
                              {details.sku}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${getCategoryBadgeClass(details.categoryName)}`}>
                          {details.categoryName}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-4 font-semibold text-slate-900">
                        {details.price}
                      </td>

                    

                      {/* Status Pill */}
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(details.status)}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${details.status === 'Active' ? 'bg-emerald-500' : details.status === 'Low Stock' ? 'bg-amber-500' : 'bg-rose-500'}`} />
                          {details.status}
                        </span>
                      </td>

                      {/* Created At */}
                      <td className="px-4 py-4 text-slate-400 text-[11px]">
                        May 15, 2024 <br />
                        <span className="text-[10px] text-slate-300">10:30 AM</span>
                      </td>

                      {/* Action Icons */}
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setEditing(row);
                              setShow(true);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditing(row);
                              setShow(true);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete this record?`)) del.mutate(row.id);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>

            {!rows.length && (
              <div className="p-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Package className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">No records found</h3>
                <p className="mt-1 text-xs text-slate-500">Create your first record to get started with the commerce graph.</p>
                <button
                  onClick={() => setShow(true)}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" /> Add {title.slice(0, -1)}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Table Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 p-4 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-800">1</span> to{' '}
            <span className="font-semibold text-slate-800">{rows.length || 5}</span> of{' '}
            <span className="font-semibold text-slate-800">{totalCount.toLocaleString()}</span> results
          </div>

          <div className="flex items-center gap-1.5">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 font-semibold text-white shadow-xs">
              1
            </button>
            <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
              2
            </button>
            <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
              3
            </button>
            <span className="px-1 text-slate-400">...</span>
            <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
              248
            </button>
            <button
              onClick={() => setPage(p => p + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={e => setRowsPerPage(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
            </select>
          </div>
        </div>
      </div>

      {/* Centered Modal Form */}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={submit}
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-blue-600 uppercase">
                    {editing ? 'EDIT RECORD' : 'NEW RECORD'}
                  </span>
                  <h3 className="text-xl font-bold tracking-tight text-slate-900">
                    {editing ? 'Update' : 'Create'} {title.slice(0, -1)}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Changes save directly to the commerce graph database.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShow(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Form Inputs */}
              <div className="grid gap-4 p-6 sm:grid-cols-2">
                {fields.map(f => (
                  <label key={f.key} className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                    <span>
                      {f.label}
                      {f.required && <span className="text-rose-500 ml-1">*</span>}
                    </span>
                    <input
                      name={f.key}
                      type={f.type || 'text'}
                      required={f.required}
                      defaultValue={editing?.[f.key] ?? ''}
                      placeholder={`Enter ${f.label.toLowerCase()}`}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-xs font-normal text-slate-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </label>
                ))}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setShow(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  disabled={save.isPending}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition-all disabled:opacity-50"
                >
                  {save.isPending ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </PremiumLayout>
  );
}
