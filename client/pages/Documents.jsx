import React, { useMemo, useState } from 'react';
import {
  FileText,
  Trash2,
  ShieldCheck,
  PieChart,
  Search,
  Copy,
  Check,
  Building2,
  User,
  Crown,
} from 'lucide-react';
import { authFetch } from '../utils/authFetch.js';
import { useCachedQuery } from '../utils/dataCache.js';
import { useUser } from './UserContext.jsx';
import { toast } from 'react-toastify';
import { DocumentListSkeleton } from '../components/Skeletons.jsx';

const DOC_THEMES = {
  NDA: {
    icon: ShieldCheck,
    bar: 'from-violet-600 to-indigo-500',
    badge: 'bg-violet-50 text-violet-700 border-violet-200/80',
    iconBg: 'bg-violet-100 text-violet-700',
    softBg: 'bg-violet-50/40',
  },
  Equity: {
    icon: PieChart,
    bar: 'from-emerald-500 to-teal-500',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    iconBg: 'bg-emerald-100 text-emerald-700',
    softBg: 'bg-emerald-50/40',
  },
};

const DEFAULT_THEME = {
  icon: FileText,
  bar: 'from-sky-500 to-blue-500',
  badge: 'bg-sky-50 text-sky-700 border-sky-200/80',
  iconBg: 'bg-sky-100 text-sky-700',
  softBg: 'bg-sky-50/40',
};

const Documents = () => {
  const { user } = useUser();
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const endpoint = !user
    ? null
    : user.designation === 'Founder'
    ? user?.startupId?._id
      ? `/api/documents/startup/${user.startupId._id}`
      : null
    : user.designation === 'Admin'
    ? '/api/documents'
    : '/api/documents/user';

  const {
    data: documents = [],
    isInitialLoading,
    mutate,
  } = useCachedQuery(endpoint ? `docs:${endpoint}` : null, endpoint, {
    enabled: Boolean(endpoint),
    ttl: 60 * 1000,
    initialData: [],
  });

  const docList = Array.isArray(documents) ? documents : [];

  const counts = useMemo(() => {
    const nda = docList.filter((d) => d.type === 'NDA').length;
    const equity = docList.filter((d) => d.type === 'Equity').length;
    return { all: docList.length, nda, equity };
  }, [docList]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docList.filter((doc) => {
      if (typeFilter !== 'All' && doc.type !== typeFilter) return false;
      if (!q) return true;
      return (
        doc.startupId?.name?.toLowerCase().includes(q) ||
        doc.userId?.name?.toLowerCase().includes(q) ||
        doc.userId?.username?.toLowerCase().includes(q) ||
        doc.type?.toLowerCase().includes(q) ||
        doc.content?.toLowerCase().includes(q)
      );
    });
  }, [docList, typeFilter, search]);

  const handleDelete = async (id) => {
    const prevDocs = documents;
    mutate((prev) =>
      Array.isArray(prev) ? prev.filter((doc) => doc._id !== id) : []
    );
    const res = await authFetch(`/api/documents/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Document deleted');
    } else {
      mutate(prevDocs);
      toast.error('Failed to delete document');
    }
  };

  const handleCopy = async (doc) => {
    try {
      await navigator.clipboard.writeText(doc.content || '');
      setCopiedId(doc._id);
      toast.success('Agreement text copied');
      setTimeout(() => setCopiedId((prev) => (prev === doc._id ? null : prev)), 2000);
    } catch {
      toast.error('Could not copy text');
    }
  };

  if (isInitialLoading && endpoint) return <DocumentListSkeleton />;

  return (
    <div className="space-y-6 fade-in">
      {/* Header Card */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/70 shadow-xs p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-emerald-100/70 blur-2xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 left-24 w-44 h-44 rounded-full bg-violet-100/70 blur-2xl pointer-events-none"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold uppercase tracking-wider mb-2 border border-emerald-100">
              Legal Vault
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Documents &amp; Agreements
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Review automatically generated NDAs and Equity agreements for your collaborations.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agreements..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 focus:bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500 transition"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="relative mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
          {[
            { id: 'All', label: 'All Documents', count: counts.all },
            { id: 'NDA', label: 'NDA', count: counts.nda },
            { id: 'Equity', label: 'Equity', count: counts.equity },
          ].map((pill) => {
            const active = typeFilter === pill.id;
            return (
              <button
                key={pill.id}
                onClick={() => setTypeFilter(pill.id)}
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white border-transparent shadow-sm'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[11px] font-bold ${
                    active ? 'bg-white/25 text-white' : 'bg-white text-slate-500'
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Document Grid */}
      {filteredDocs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <FileText className="w-7 h-7" />
          </div>
          <p className="text-slate-700 font-semibold text-base">
            {docList.length === 0
              ? 'No documents yet'
              : 'No agreements match your filter'}
          </p>
          <p className="text-slate-400 text-sm mt-1 max-w-sm mx-auto">
            {docList.length === 0
              ? 'NDA and Equity agreements appear here automatically when a job or investment proposal is confirmed.'
              : 'Try switching the filter pill or clearing your search query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredDocs.map((doc) => {
            const theme = DOC_THEMES[doc.type] || DEFAULT_THEME;
            const Icon = theme.icon;
            const isCopied = copiedId === doc._id;

            return (
              <article
                key={doc._id}
                className="group bg-white rounded-3xl border border-slate-200/70 shadow-xs hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col"
              >
                {/* Top Accent Strip */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${theme.bar}`} />

                {/* Card Header */}
                <div className="p-5 pb-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${theme.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${theme.badge}`}
                      >
                        {doc.type} Agreement
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-1.5 truncate">
                        {doc.startupId?.name || 'Startup Document'}
                      </h3>
                      {doc.createdAt && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Issued {new Date(doc.createdAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleCopy(doc)}
                      className="p-2 rounded-xl text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer"
                      title="Copy agreement text"
                      aria-label="Copy agreement text"
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(doc._id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Delete document"
                      aria-label="Delete document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Metadata Chips */}
                <div className="px-5 pb-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-100 px-3 py-2 min-w-0">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                        Startup
                      </p>
                      <p className="text-xs font-semibold text-slate-700 truncate">
                        {doc.startupId?.name || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-100 px-3 py-2 min-w-0">
                    <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                        Founder
                      </p>
                      <p className="text-xs font-semibold text-slate-700 truncate">
                        {doc.startupId?.founderId?.name || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-100 px-3 py-2 min-w-0">
                    <User className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                        Member
                      </p>
                      <p className="text-xs font-semibold text-slate-700 truncate">
                        {doc.userId?.name || '—'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Agreement Content Preview */}
                <div className="px-5 pb-5 mt-auto">
                  <div
                    className={`rounded-2xl border border-slate-100 p-4 max-h-44 overflow-y-auto ${theme.softBg}`}
                  >
                    <p className="text-xs sm:text-[13px] text-slate-600 whitespace-pre-wrap leading-relaxed">
                      {doc.content}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Documents;
