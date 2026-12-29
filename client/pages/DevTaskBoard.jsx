import { useState, useMemo } from 'react';
import {
  ArrowUpCircle,
  Calendar,
  CheckCircle2,
  CircleDashed,
  Clock,
  LogOut,
  MessageSquareText,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { authFetch } from '../utils/authFetch.js';
import { useCachedQuery } from '../utils/dataCache.js';
import ResignModal from '../components/ResignModal.jsx';
import { useUser } from './UserContext.jsx';
import { sanitizeInput } from '../utils/sanitizeInput.js';
import { TaskBoardSkeleton } from '../components/Skeletons.jsx';

const PRIORITY_STYLES = {
  high: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/80',
    stripe: 'bg-rose-500',
    dot: 'bg-rose-500',
  },
  medium: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80',
    stripe: 'bg-amber-400',
    dot: 'bg-amber-400',
  },
  low: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    stripe: 'bg-emerald-500',
    dot: 'bg-emerald-500',
  },
};

const COLUMNS = [
  {
    key: 'pending',
    title: 'Pending',
    icon: CircleDashed,
    columnBg: 'bg-indigo-50/55 border-indigo-100',
    topBar: 'from-indigo-500 to-sky-400',
    headerIcon: 'bg-indigo-100 text-indigo-600',
    countPill: 'bg-indigo-100 text-indigo-700',
    emptyBorder: 'border-indigo-200/70',
  },
  {
    key: 'in-progress',
    title: 'In Progress',
    icon: Clock,
    columnBg: 'bg-amber-50/55 border-amber-100',
    topBar: 'from-amber-500 to-orange-400',
    headerIcon: 'bg-amber-100 text-amber-600',
    countPill: 'bg-amber-100 text-amber-700',
    emptyBorder: 'border-amber-200/70',
  },
  {
    key: 'completed',
    title: 'Completed',
    icon: CheckCircle2,
    columnBg: 'bg-emerald-50/55 border-emerald-100',
    topBar: 'from-emerald-500 to-teal-400',
    headerIcon: 'bg-emerald-100 text-emerald-600',
    countPill: 'bg-emerald-100 text-emerald-700',
    emptyBorder: 'border-emerald-200/70',
  },
];

const DevTaskBoard = () => {
  const { user } = useUser();
  const [showResignModal, setShowResignModal] = useState(false);
  const [remarksMap, setRemarksMap] = useState({});

  const startupId = user?.dev?.teamId?.startupId?._id;
  const startupName = user?.dev?.teamId?.startupId?.name;

  const {
    data: tasks = [],
    isInitialLoading,
    mutate,
  } = useCachedQuery(
    startupId ? `tasks:dev:${startupId}` : null,
    `/api/tasks/user/${startupId}`,
    {
      enabled: Boolean(user?.designation === 'Dev' && startupId),
      ttl: 30 * 1000,
      initialData: [],
    }
  );

  const taskList = Array.isArray(tasks) ? tasks : [];

  const stats = useMemo(() => {
    const total = taskList.length;
    const completed = taskList.filter((t) => t.status === 'completed').length;
    const inProgress = taskList.filter((t) => t.status === 'in-progress').length;
    const pending = taskList.filter((t) => t.status === 'pending').length;
    const pct = total ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pending, pct };
  }, [taskList]);

  const updateTask = async (id, updates) => {
    const prevTasks = tasks;
    mutate((prev) =>
      (Array.isArray(prev) ? prev : []).map((t) =>
        t._id === id ? { ...t, ...updates } : t
      )
    );
    try {
      const res = await authFetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update task');
      const updated = await res.json();
      mutate((prev) =>
        (Array.isArray(prev) ? prev : []).map((t) => (t._id === id ? updated : t))
      );
      toast.success('Task updated');
    } catch {
      mutate(prevTasks);
      toast.error('Failed to update task');
    }
  };

  if (user && user.designation !== 'Dev') {
    return (
      <div className="p-8 bg-white rounded-3xl border border-rose-100 text-rose-600 text-center font-medium shadow-xs">
        Access Denied
      </div>
    );
  }

  if (isInitialLoading && startupId) return <TaskBoardSkeleton />;

  return (
    <div className="space-y-6 fade-in">
      {/* Header Summary Card */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/70 shadow-xs p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-sky-100/70 blur-2xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 left-20 w-40 h-40 rounded-full bg-emerald-100/60 blur-2xl pointer-events-none"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold uppercase tracking-wider mb-2 border border-indigo-100">
              {startupName ? `Team · ${startupName}` : 'Sprint Workspace'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Your Task Board
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Update task progress and share quick notes with your founder.
            </p>
          </div>
          {startupId && (
            <button
              onClick={() => setShowResignModal(true)}
              className="inline-flex items-center gap-2 self-start sm:self-center bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 px-4 py-2 rounded-2xl text-sm font-semibold transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Resign Job
            </button>
          )}
        </div>

        {/* Summary Pills + Progress */}
        <div className="relative mt-5 pt-5 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              {stats.total} Assigned
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold">
              {stats.pending} Pending
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 text-xs font-semibold">
              {stats.inProgress} In Progress
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold">
              {stats.completed} Completed
            </span>
          </div>

          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-amber-400 to-emerald-500 transition-all duration-500"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-700 w-10 text-right">
              {stats.pct}%
            </span>
          </div>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {COLUMNS.map((col) => {
          const ColIcon = col.icon;
          const groupTasks = taskList.filter((t) => t.status === col.key);
          return (
            <section
              key={col.key}
              className={`rounded-3xl border overflow-hidden flex flex-col ${col.columnBg}`}
            >
              <div className={`h-1.5 w-full bg-gradient-to-r ${col.topBar}`} />

              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${col.headerIcon}`}
                  >
                    <ColIcon className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{col.title}</h3>
                </div>
                <span
                  className={`min-w-[26px] h-6 px-2 rounded-full text-xs font-bold flex items-center justify-center ${col.countPill}`}
                >
                  {groupTasks.length}
                </span>
              </div>

              <div className="px-3.5 pb-4 space-y-3 flex-1">
                {groupTasks.length === 0 ? (
                  <div
                    className={`rounded-2xl border border-dashed ${col.emptyBorder} bg-white/50 py-8 px-4 text-center`}
                  >
                    <p className="text-xs font-medium text-slate-400">
                      No tasks here
                    </p>
                  </div>
                ) : (
                  groupTasks.map((task) => {
                    const pKey = (task.priority || 'medium').toLowerCase();
                    const pStyle = PRIORITY_STYLES[pKey] || PRIORITY_STYLES.medium;

                    return (
                      <article
                        key={task._id}
                        className="relative bg-white rounded-2xl border border-slate-200/70 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden"
                      >
                        <div
                          className={`absolute left-0 top-0 bottom-0 w-1 ${pStyle.stripe}`}
                        />

                        <div className="pl-4 pr-3.5 py-3.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${pStyle.pill}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${pStyle.dot}`} />
                              {pKey}
                            </span>
                            {task.deadline && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                {task.deadline.slice(0, 10)}
                              </span>
                            )}
                          </div>

                          <div>
                            <h4 className="font-bold text-sm text-slate-900 leading-snug">
                              {task.name}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                              {task.description}
                            </p>
                          </div>

                          {/* Remarks Input */}
                          <div className="pt-1 space-y-1.5">
                            <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                              <MessageSquareText className="w-3 h-3" />
                              Progress Note
                            </label>
                            <div className="flex items-start gap-1.5">
                              <textarea
                                rows={2}
                                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 resize-none transition"
                                placeholder="Share an update..."
                                value={remarksMap[task._id] ?? task.remarks ?? ''}
                                onChange={(e) =>
                                  setRemarksMap((prev) => ({
                                    ...prev,
                                    [task._id]: e.target.value,
                                  }))
                                }
                              />
                              <button
                                className="p-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer shrink-0"
                                title="Save note"
                                onClick={() =>
                                  updateTask(task._id, {
                                    ...task,
                                    remarks: sanitizeInput(
                                      remarksMap[task._id] ?? task.remarks ?? ''
                                    ),
                                  })
                                }
                              >
                                <ArrowUpCircle className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Status Selector */}
                          <select
                            name="status"
                            value={task.status}
                            className="w-full px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition cursor-pointer"
                            onChange={(e) =>
                              updateTask(task._id, {
                                ...task,
                                status: e.target.value,
                              })
                            }
                          >
                            <option value="pending">Move to: Pending</option>
                            <option value="in-progress">Move to: In Progress</option>
                            <option value="completed">Move to: Completed</option>
                          </select>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>

      <ResignModal
        isOpen={showResignModal}
        onClose={() => setShowResignModal(false)}
        startupId={startupId}
      />
    </div>
  );
};

export default DevTaskBoard;
