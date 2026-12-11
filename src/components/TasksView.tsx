import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  ArrowUpDown, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  LayoutList, 
  Kanban,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Task, TaskPriority, TaskStatus } from '../types';
import { exportTasksToCSV } from '../utils/dataTransfer';

interface TasksViewProps {
  tasks: Task[];
  onToggleTaskComplete: (taskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onOpenNewTaskModal: () => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onToggleTaskComplete,
  onUpdateTaskStatus,
  onOpenNewTaskModal,
}) => {
  const [activeFilter, setActiveFilter] = useState<'todas' | 'pendiente' | 'en_curso' | 'completada'>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('todas');
  const [sortField, setSortField] = useState<'dueDate' | 'priority' | 'title'>('dueDate');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Counts
  const pendingCount = tasks.filter(t => t.status === 'pendiente').length;
  const inProgressCount = tasks.filter(t => t.status === 'en_curso').length;
  const completedCount = tasks.filter(t => t.status === 'completada').length;

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.client.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (activeFilter !== 'todas' && task.status !== activeFilter) {
      return false;
    }

    if (priorityFilter !== 'todas' && task.priority !== priorityFilter) {
      return false;
    }

    return true;
  });

  // Sort
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortField === 'title') {
      return a.title.localeCompare(b.title);
    }
    if (sortField === 'priority') {
      const priorityOrder: Record<TaskPriority, number> = { alta: 1, media: 2, baja: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return 0; // default order
  });

  // Pagination
  const totalPages = Math.ceil(sortedTasks.length / itemsPerPage) || 1;
  const paginatedTasks = sortedTasks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleCheckboxClick = (task: Task) => {
    onToggleTaskComplete(task.id);
    if (task.status !== 'completada') {
      // Fire subtle celebratory confetti
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#F97316', '#10B981', '#8B5CF6'],
      });
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top action & filter bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Status Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#131926] border border-slate-800 rounded-xl">
          <button
            onClick={() => { setActiveFilter('todas'); setCurrentPage(1); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeFilter === 'todas'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Todas
          </button>
          <button
            onClick={() => { setActiveFilter('pendiente'); setCurrentPage(1); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'pendiente'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Pendientes</span>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.2 rounded-full font-mono">{pendingCount}</span>
          </button>
          <button
            onClick={() => { setActiveFilter('en_curso'); setCurrentPage(1); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'en_curso'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>En curso</span>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.2 rounded-full font-mono">{inProgressCount}</span>
          </button>
          <button
            onClick={() => { setActiveFilter('completada'); setCurrentPage(1); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'completada'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Completadas</span>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.2 rounded-full font-mono">{completedCount}</span>
          </button>
        </div>

        {/* Search, Filter, Sort and New Task Button */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          {/* Search bar */}
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar tareas, proyectos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#131926] border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500/60"
            />
          </div>

          {/* Filter dropdown */}
          <div className="relative">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-[#131926] border border-slate-800 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-hidden cursor-pointer flex items-center gap-1"
            >
              <option value="todas">Prioridad: Todas</option>
              <option value="alta">Prioridad Alta</option>
              <option value="media">Prioridad Media</option>
              <option value="baja">Prioridad Baja</option>
            </select>
          </div>

          {/* Sort dropdown */}
          <div className="relative">
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as any)}
              className="bg-[#131926] border border-slate-800 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-hidden cursor-pointer"
            >
              <option value="dueDate">Ordenar por Fecha</option>
              <option value="priority">Ordenar por Prioridad</option>
              <option value="title">Ordenar por Nombre</option>
            </select>
          </div>

          {/* Export Tasks CSV */}
          {tasks.length > 0 && (
            <button
              onClick={() => exportTasksToCSV(tasks)}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              title="Exportar tareas a CSV"
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span>CSV</span>
            </button>
          )}

          {/* + Nueva Tarea CTA */}
          <button
            onClick={onOpenNewTaskModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-lg shadow-sm shadow-orange-500/20 transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva tarea</span>
          </button>
        </div>
      </div>

      {/* Main Tasks Table */}
      <div className="bg-[#131926] border border-slate-800/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/60 text-slate-400 font-semibold">
                <th className="py-3 px-4 w-10">
                  <span className="sr-only">Seleccionar</span>
                </th>
                <th className="py-3 px-4 font-medium">Tarea</th>
                <th className="py-3 px-4 font-medium">Proyecto</th>
                <th className="py-3 px-4 font-medium">Cliente</th>
                <th className="py-3 px-4 font-medium">Prioridad</th>
                <th className="py-3 px-4 font-medium">Fecha límite</th>
                <th className="py-3 px-4 font-medium">Estado</th>
                <th className="py-3 px-4 font-medium">Asignado a</th>
                <th className="py-3 px-4 w-10 text-right font-medium">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {paginatedTasks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    No se encontraron tareas con los filtros actuales.
                  </td>
                </tr>
              ) : (
                paginatedTasks.map((task) => {
                  const isCompleted = task.status === 'completada';

                  return (
                    <tr
                      key={task.id}
                      className={`hover:bg-slate-800/40 transition-colors group ${
                        isCompleted ? 'opacity-60 bg-slate-900/30' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleCheckboxClick(task)}
                          className={`
                            w-4.5 h-4.5 rounded-md border flex items-center justify-center transition-colors cursor-pointer
                            ${isCompleted 
                              ? 'bg-emerald-500 border-emerald-500 text-white' 
                              : 'border-slate-600 bg-slate-900/80 hover:border-orange-500'}
                          `}
                          aria-label={`Completar tarea: ${task.title}`}
                        >
                          {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                        </button>
                      </td>

                      {/* Tarea Title */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-100 group-hover:text-white">
                          <span className={isCompleted ? 'line-through text-slate-500' : ''}>
                            {task.title}
                          </span>
                        </div>
                      </td>

                      {/* Proyecto */}
                      <td className="py-3 px-4 text-slate-400">
                        {task.project}
                      </td>

                      {/* Cliente */}
                      <td className="py-3 px-4 text-slate-300 font-medium">
                        {task.client}
                      </td>

                      {/* Prioridad */}
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          task.priority === 'alta'
                            ? 'bg-rose-950/70 text-rose-400 border border-rose-800/50'
                            : task.priority === 'media'
                            ? 'bg-amber-950/70 text-amber-400 border border-amber-800/50'
                            : 'bg-slate-800 text-slate-400 border border-slate-700/50'
                        }`}>
                          {task.priority}
                        </span>
                      </td>

                      {/* Fecha límite */}
                      <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">
                        {task.dueDate}
                      </td>

                      {/* Estado */}
                      <td className="py-3 px-4">
                        <select
                          value={task.status}
                          onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as TaskStatus)}
                          className={`text-[11px] font-medium rounded-lg px-2 py-1 focus:outline-hidden cursor-pointer ${
                            task.status === 'en_curso'
                              ? 'bg-sky-950/80 text-sky-400 border border-sky-800/60'
                              : task.status === 'completada'
                              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                              : 'bg-slate-800/80 text-slate-300 border border-slate-700/60'
                          }`}
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="en_curso">En curso</option>
                          <option value="completada">Completada</option>
                        </select>
                      </td>

                      {/* Asignado a */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`w-5.5 h-5.5 rounded-full ${task.assignee.avatarColor} text-white font-bold text-[10px] flex items-center justify-center border border-white/10`}>
                            {task.assignee.initials}
                          </span>
                          <span className="text-slate-300 truncate">
                            {task.assignee.name.split(' ')[0]}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <button className="text-slate-500 hover:text-slate-300 p-1 rounded">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar matching Screenshot 2: "Mostrando 1-10 de 24 tareas" "< 1 2 3 >" */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            Mostrando <span className="font-mono text-slate-200">1-{Math.min(itemsPerPage, sortedTasks.length)}</span> de{' '}
            <span className="font-mono text-slate-200">{sortedTasks.length}</span> tareas
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-800 bg-[#131926] text-slate-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold font-mono transition-colors cursor-pointer ${
                  currentPage === page
                    ? 'bg-orange-500 text-white'
                    : 'bg-[#131926] border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-800 bg-[#131926] text-slate-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
