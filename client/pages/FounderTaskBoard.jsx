import { useState, useMemo } from 'react';
import {
  Trash2,
  Pencil,
  Plus,
  X,
  Calendar,
  Flag,
  CheckCircle2,
  Clock,
  CircleDashed,
  UserCheck,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { authFetch } from '../utils/authFetch.js';
import { useCachedQuery } from '../utils/dataCache.js';
import { useUser } from './UserContext.jsx';
import { sanitizeInput } from '../utils/sanitizeInput.js';
import { TaskBoardSkeleton } from '../components/Skeletons.jsx';

const EMPTY_FORM = {
  name: '',
  description: '',
  priority: 'medium',
  deadline: '',
  assignedTo: '',
};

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
    title: 'To Do',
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

const FounderTaskBoard = () => {
  const { user } = useUser();
  const [formVisible, setFormVisible] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const startupId = user?.startupId?._id;
  const {
    data: tasks = [],
    isInitialLoading,
    mutate,
    refetch,
  } = useCachedQuery(
    startupId ? `tasks:founder:${startupId}` : null,
    `/api/tasks/startup/${startupId}`,
    {
      enabled: Boolean(user?.designation === 'Founder' && startupId),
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
    const high = taskList.filter((t) => t.priority === 'high').length;
    const pct = total ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pending, high, pct };
  }, [taskList]);

  const roleLookup = useMemo(() => {
    const map = {};
    (user?.startupId?.teamId?.roles || []).forEach((r) => {
      if (r?.assignedTo?._id) {
        map[r.assignedTo._id] = `${r.assignedTo.name} · ${r.roleName}`;
      }
    });
    return map;
  }, [user?.startupId?.teamId?.roles]);

  const handleDelete = async (id) => {
    const prevTasks = tasks;
    mutate((prev) => (Array.isArray(prev) ? prev.filter((t) => t._id !== id) : []));
    const res = await authFetch(`/api/tasks/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      mutate(prevTasks);
      toast.error('Failed to delete task');
    } else {
      toast.success('Task deleted');
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setFormData({
      name: sanitizeInput(task?.name || ''),
      description: sanitizeInput(task?.description || ''),
      priority: task?.priority || 'medium',
      deadline: task?.deadline ? task.deadline.slice(0, 10) : '',
      assignedTo: task?.assignedTo?._id || task?.assignedTo || '',
    });
    setFormVisible(true);
  };

  const closeForm = () => {
    setFormVisible(false);
    setEditTask(null);
    setFormData(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editTask ? 'PUT' : 'POST';
    const url = editTask ? `/api/tasks/${editTask._id}` : '/api/tasks';

    const res = await authFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, startupId }),
    });

    if (res.ok) {
      toast.success(editTask ? 'Task updated' : 'Task created');
      closeForm();
      refetch();
    } else {
      toast.error('Failed to save task');
    }
  };

  if (user && user.designation !== 'Founder') {
    return (
      <div className="p-8 bg-white rounded-3xl border border-rose-100 text-rose-600 text-center font-medium shadow-xs">
        Access Denied
      </div>
    );
  }

  if (isInitialLoading && startupId) return <TaskBoardSkeleton />;

  const assignedRoles = (user?.startupId?.teamId?.roles || []).filter(
    (role) => role?.assignedTo
  );

  return (
    <div className="space-y-6 fade-in">
      {/* Header Summary Card */}
      <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/70 shadow-xs p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-violet-100/70 blur-2xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 left-20 w-40 h-40 rounded-full bg-pink-100/60 blur-2xl pointer-events-none"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-[11px] font-semibold uppercase tracking-wider mb-2 border border-violet-100">
              Execution Board
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Task Management
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Create, assign, and track startup milestones cleanly across your team.
            </p>
          </div>
          <button
            onClick={() => {
              setEditTask(null);
              setFormData(EMPTY_FORM);
              setFormVisible(true);
            }}
            className="inline-flex items-center justify-center gap-2 self-start sm:self-center bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-700 hover:to-pink-700 text-white px-5 py-2.5 rounded-2xl text-sm font-semibold shadow-md shadow-violet-500/20 hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Task
          </button>
        </div>

        {/* Summary Pills + Progress Bar */}
        <div className="relative mt-5 pt-5 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              {stats.total} Total
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold">
              {stats.pending} To Do
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 text-xs font-semibold">
              {stats.inProgress} In Progress
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold">
              {stats.completed} Done
            </span>
            {stats.high > 0 && (
              <span className="px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100 text-xs font-semibold">
                {stats.high} High Priority
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-pink-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-700 w-10 text-right">
              {stats.pct}%
            </span>
          </div>
        </div>
      </div>

      {/* Create / Edit Form Panel */}
      {formVisible && (
        <div className="bg-white shadow-lg shadow-slate-200/60 p-5 sm:p-6 rounded-3xl border border-violet-200/80 fade-in">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center">
                {editTask ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {editTask ? 'Update Task' : 'Create New Task'}
                </h3>
                <p className="text-xs text-slate-500">
                  Fill in details and assign to a team member
                </p>
              </div>
            </div>
            <button
              onClick={closeForm}
              className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Close form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              className="border border-slate-200 bg-slate-50/70 focus:bg-white rounded-2xl px-4 py-2.5 w-full text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500 transition"
              placeholder="Task title (e.g. Build onboarding flow)"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <textarea
              rows={3}
              className="border border-slate-200 bg-slate-50/70 focus:bg-white rounded-2xl px-4 py-2.5 w-full text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500 resize-none transition"
              placeholder="Describe deliverables, context, or acceptance criteria..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                className="border border-slate-200 rounded-2xl px-3.5 py-2.5 text-sm bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
              <input
                type="date"
                className="border border-slate-200 rounded-2xl px-3.5 py-2.5 text-sm bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
                value={formData.deadline}
                onChange={(e) =>
                  setFormData({ ...formData, deadline: e.target.value })
                }
              />
              <select
                className="border border-slate-200 rounded-2xl px-3.5 py-2.5 text-sm bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
                value={formData.assignedTo}
                onChange={(e) =>
                  setFormData({ ...formData, assignedTo: e.target.value })
                }
              >
                <option value="">Assign to Role</option>
                {assignedRoles.map((role) => (
                  <option key={role._id} value={role.assignedTo._id}>
                    {role.roleName} ({role.assignedTo.name})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="submit"
                className="bg-gradient-to-r from-violet-600 to-pink-600 text-white px-6 py-2.5 rounded-2xl text-sm font-semibold shadow-sm hover:opacity-95 transition cursor-pointer"
              >
                {editTask ? 'Save Changes' : 'Create Task'}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="bg-slate-100 text-slate-700 px-6 py-2.5 rounded-2xl text-sm font-semibold hover:bg-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {COLUMNS.map((col) => {
          const ColIcon = col.icon;
          const group = taskList.filter((t) => t.status === col.key);
          return (
            <section
              key={col.key}
              className={`rounded-3xl border overflow-hidden flex flex-col ${col.columnBg}`}
            >
              {/* Top Gradient Accent Strip */}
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
                  {group.length}
                </span>
              </div>

              <div className="px-3.5 pb-4 space-y-3 flex-1">
                {group.length === 0 ? (
                  <div
                    className={`rounded-2xl border border-dashed ${col.emptyBorder} bg-white/50 py-8 px-4 text-center`}
                  >
                    <p className="text-xs font-medium text-slate-400">
                      No tasks in {col.title.toLowerCase()}
                    </p>
                  </div>
                ) : (
                  group.map((task) => {
                    const pKey = (task.priority || 'medium').toLowerCase();
                    const pStyle = PRIORITY_STYLES[pKey] || PRIORITY_STYLES.medium;
                    const assigneeId = task.assignedTo?._id || task.assignedTo;
                    const assigneeLabel =
                      task.assignedTo?.name || roleLookup[assigneeId];

                    return (
                      <article
                        key={task._id}
                        className="group relative bg-white rounded-2xl border border-slate-200/70 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
                      >
                        {/* Left Priority Accent Bar */}
                        <div
                          className={`absolute left-0 top-0 bottom-0 w-1 ${pStyle.stripe}`}
                        />

                        <div className="pl-4 pr-3.5 py-3.5 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${pStyle.pill}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${pStyle.dot}`} />
                              {pKey}
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleEdit(task)}
                                className="p-1.5 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition cursor-pointer"
                                title="Edit task"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(task._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                                title="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-bold text-sm text-slate-900 leading-snug">
                              {task.name}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-3">
                              {task.description}
                            </p>
                          </div>

                          {task.remarks && (
                            <div className="rounded-xl bg-slate-50 border border-slate-100 px-2.5 py-1.5 text-[11px] text-slate-600">
                              <span className="font-semibold text-slate-700">Note: </span>
                              {task.remarks}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                            {task.deadline ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 font-medium text-slate-600">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                {new Date(task.deadline).toLocaleDateString()}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-400">
                                <Flag className="w-3 h-3" /> No due date
                              </span>
                            )}
                            {assigneeLabel && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 font-medium max-w-[160px] truncate">
                                <UserCheck className="w-3 h-3 shrink-0" />
                                <span className="truncate">{assigneeLabel}</span>
                              </span>
                            )}
                          </div>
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
    </div>
  );
};

export default FounderTaskBoard;
