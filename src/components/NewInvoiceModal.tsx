import React, { useState } from 'react';
import { X, FileText, DollarSign, Calendar } from 'lucide-react';
import { Invoice } from '../types';
import { CurrencyCode } from '../utils/format';

interface NewInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  onCreateInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  clientNames: string[];
}

export const NewInvoiceModal: React.FC<NewInvoiceModalProps> = ({
  isOpen,
  onClose,
  currency,
  onCreateInvoice,
  clientNames,
}) => {
  const [client, setClient] = useState(clientNames[0] || 'Cliente General');
  const [amount, setAmount] = useState(2500);
  const [concept, setConcept] = useState('Servicios profesionales y asesoría');
  const [dueDate, setDueDate] = useState('28 oct 2024');
  const [month, setMonth] = useState('Oct');
  const [status, setStatus] = useState<'pagada' | 'pendiente'>('pendiente');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomNum = Math.floor(Math.random() * 900) + 100;

    onCreateInvoice({
      number: `#0${randomNum}`,
      client: client.trim() || 'Cliente General',
      amount: Number(amount) || 0,
      status,
      date: '11 oct 2024',
      dueDate,
      concept,
      month,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#131926] border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <div className="flex items-start justify-between pb-4 border-b border-slate-800/80">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              Nueva factura para cobro
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Genera una factura que impactará el balance y gráficos de Recharts.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Cliente
            </label>
            {clientNames.length > 0 ? (
              <select
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-orange-500 cursor-pointer"
              >
                {clientNames.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Nombre del cliente"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                required
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500"
              />
            )}
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Concepto del cobro
            </label>
            <input
              type="text"
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Monto ({currency})
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-hidden focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Mes del flujo
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-orange-500 cursor-pointer"
              >
                {['May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'].map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Estado Inicial
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-orange-500 cursor-pointer font-medium"
              >
                <option value="pendiente">Pendiente (Por cobrar)</option>
                <option value="pagada">Pagada (Cobrada a caja)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Fecha límite
              </label>
              <input
                type="text"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-hidden focus:border-orange-500"
              />
            </div>
          </div>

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
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-xl shadow-md transition-all cursor-pointer"
            >
              Crear factura
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
