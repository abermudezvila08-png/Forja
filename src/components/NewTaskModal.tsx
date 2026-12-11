import React, { useState } from 'react';
import { X, Calendar, Flag, User, Briefcase } from 'lucide-react';
import { Task, TaskPriority } from '../types';

interface NewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTask: (task: Omit<Task, 'id'>) => void;
  clientNames: string[];
}

export const NewTaskModal: React.FC<NewTaskModalProps> = ({
  isOpen,
  onClose,
  onCreateTask,
  clientNames,
}) => {
  const [title, setTitle] = useState('');
  const [project, setProject] = useState('E-commerce');
  const [client, setClient] = useState(clientNames[0] || 'Café Nómada');
  const [priority, setPriority] = useState<TaskPriority>('media');
  const [dueDate, setDueDate] = useState('25 oct 2024');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const assignees = [
      { name: 'José Martínez', initials: 'JM', avatarColor: 'bg-emerald-600' },
      { name: 'Lucía Cruz', initials: 'LC', avatarColor: 'bg-sky-600' },
      { name: 'Marco Romero', initials: 'MR', avatarColor: 'bg-amber-600' },
      { name: 'Sofía Ortiz', initials: 'SO', avatarColor: 'bg-purple-600' },
    ];
    const randomAssignee = assignees[Math.floor(Math.random() * assignees.length)];

    onCreateTask({
      title: title.trim(),
      project,
      client,
      priority,
      dueDate,
      status: 'pendiente',
      assignee: randomAssignee,
      description: description.trim() || undefined,
    });

    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#131926] border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        {/* Header matching screenshot */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800/80">
          <div>
            <h3 className="text-base font-bold text-white">Nueva tarea</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Crea una nueva tarea y mantén tu proyecto en movimiento.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form matching Screenshot 1 & 2 modal */}
        <form onSubmit={handleSubmit} className="py-4 space-y-4 text-xs">
          {/* Título */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Título
            </label>
            <input
              type="text"
              placeholder="Ej. Lanzar tienda en línea"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500 transition-colors"
            />
          </div>

          {/* Proyecto */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Proyecto
            </label>
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-orange-500 transition-colors cursor-pointer"
            >
              <option value="E-commerce">E-commerce</option>
              <option value="Branding">Branding</option>
              <option value="Legal">Legal</option>
              <option value="Marketing">Marketing</option>
              <option value="Estrategia">Estrategia</option>
              <option value="Desarrollo">Desarrollo Web</option>
              <option value="Pricing">Pricing</option>
            </select>
          </div>

          {/* Cliente */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Cliente
            </label>
            <select
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-orange-500 transition-colors cursor-pointer"
            >
              {clientNames.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Dual row: Fecha límite & Prioridad */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Fecha límite
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  placeholder="Ej. 11 oct 2024"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500"
                />
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Prioridad
              </label>
              <div className="flex gap-2">
                {(['baja', 'media', 'alta'] as TaskPriority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg capitalize border transition-all cursor-pointer ${
                      priority === p
                        ? p === 'alta'
                          ? 'bg-rose-950/80 text-rose-300 border-rose-600'
                          : p === 'media'
                          ? 'bg-amber-950/80 text-amber-300 border-amber-600'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-600'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Descripción (opcional) */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Descripción (opcional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Añade más detalles sobre la tarea..."
              rows={3}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500 transition-colors"
            />
          </div>

          {/* Action buttons matching screenshot */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-xl shadow-md shadow-orange-500/20 transition-all cursor-pointer"
            >
              Crear tarea
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
