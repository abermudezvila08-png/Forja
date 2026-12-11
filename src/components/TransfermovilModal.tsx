import React, { useState } from 'react';
import { 
  X, 
  CreditCard, 
  CheckCircle2, 
  Smartphone, 
  ArrowDownRight, 
  ShieldCheck, 
  Plus, 
  Clock, 
  FileText, 
  Sparkles,
  Building2,
  Copy,
  Check
} from 'lucide-react';
import { LinkedCard, TransfermovilPayment } from '../types';
import { CurrencyCode, formatMoney } from '../utils/format';
import confetti from 'canvas-confetti';

interface TransfermovilModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  linkedCards: LinkedCard[];
  onAddLinkedCard: (card: Omit<LinkedCard, 'id'>) => void;
  onConfirmTransfer: (payment: Omit<TransfermovilPayment, 'id'>) => void;
  clientNames: string[];
  history: TransfermovilPayment[];
}

export const TransfermovilModal: React.FC<TransfermovilModalProps> = ({
  isOpen,
  onClose,
  currency,
  linkedCards,
  onAddLinkedCard,
  onConfirmTransfer,
  clientNames,
  history,
}) => {
  const [activeTab, setActiveTab] = useState<'confirmar' | 'sms' | 'tarjetas' | 'historial'>('confirmar');

  // Manual confirmation state
  const [amount, setAmount] = useState<number>(2500);
  const [transactionId, setTransactionId] = useState<string>(`FT${Date.now().toString().slice(-8)}`);
  const [selectedCard, setSelectedCard] = useState<string>(linkedCards[0]?.alias || 'BANDEC Principal');
  const [clientName, setClientName] = useState<string>(clientNames[0] || 'Cliente Transfermóvil');
  const [concept, setConcept] = useState<string>('Pago por servicios - Transfermóvil');
  const [sourceInfo, setSourceInfo] = useState<string>('+53 5 123 4567');

  // SMS paste parser state
  const [smsText, setSmsText] = useState(
    'Pago recibido por TRANSFERMOVIL. Se ha acreditado 3500.00 CUP a su tarjeta 9205. Transaccion: FT2410119842. Fecha: 10/10/2026 21:40.'
  );

  // New card form state
  const [newBank, setNewBank] = useState<'BANDEC' | 'Banco Metropolitano' | 'BPA'>('BANDEC');
  const [newCardNumber, setNewCardNumber] = useState('9205 8812 3456 7890');
  const [newAlias, setNewAlias] = useState('BANDEC Cobros');

  if (!isOpen) return null;

  const handleConfirmManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !transactionId) return;

    onConfirmTransfer({
      transactionId: transactionId.trim().toUpperCase(),
      amount: Number(amount),
      currency: 'CUP',
      targetCard: selectedCard,
      sourcePhoneOrCard: sourceInfo.trim() || undefined,
      clientName: clientName.trim() || undefined,
      date: new Date().toLocaleDateString('es-ES'),
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      status: 'confirmada',
      concept: concept.trim(),
    });

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10B981', '#F97316', '#38BDF8'],
    });

    onClose();
  };

  const handleParseSMS = () => {
    if (!smsText.trim()) return;

    // Extract amount
    const amountMatch = smsText.match(/(\d+(?:\.\d{1,2})?|\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*(?:CUP|USD|MLC|\$)?/i);
    // Extract transaction ID e.g. FT12345678 or Transaccion: 1234
    const txMatch = smsText.match(/(?:transacci[oó]n|ft|id|ref)[\s:]*([A-Za-z0-9_-]{6,16})/i);
    // Extract card or phone
    const cardMatch = smsText.match(/(?:tarjeta|cuenta)[\s:]*([0-9]{4,16})/i);
    const phoneMatch = smsText.match(/(?:\+?53\s?|5\d{7})/);

    if (amountMatch) {
      const parsedAmount = parseFloat(amountMatch[1].replace(/,/g, ''));
      if (parsedAmount > 0) setAmount(parsedAmount);
    }

    if (txMatch) {
      setTransactionId(txMatch[1].toUpperCase());
    } else {
      setTransactionId(`FT${Date.now().toString().slice(-8)}`);
    }

    if (phoneMatch) {
      setSourceInfo(phoneMatch[0]);
    }

    setActiveTab('confirmar');
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLinkedCard({
      bank: newBank,
      cardNumber: newCardNumber,
      currency: 'CUP',
      alias: newAlias || `${newBank} Cuenta`,
    });
    setNewCardNumber('');
    setNewAlias('');
    setActiveTab('confirmar');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#131926] border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-950/90 border border-emerald-800 text-emerald-400 flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Vinculación Transfermóvil (Cuba)
                  <span className="text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                    Acreditación en Caja
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Confirma transferencias bancarias recibidas para impactar saldos y ventas en tiempo real.
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 py-2.5 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('confirmar')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'confirmar'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Confirmar Transferencia</span>
          </button>
          <button
            onClick={() => setActiveTab('sms')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'sms'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Pegar SMS Transfermóvil</span>
          </button>
          <button
            onClick={() => setActiveTab('tarjetas')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'tarjetas'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Tarjetas Vinculadas ({linkedCards.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('historial')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'historial'
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Historial ({history.length})</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs">
          {/* TAB 1: CONFIRMAR TRANSFERENCIA MANUAL */}
          {activeTab === 'confirmar' && (
            <form onSubmit={handleConfirmManual} className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/60 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <p className="text-[11px] text-emerald-300 leading-relaxed">
                  Al confirmar, los fondos se acreditarán inmediatamente al <strong>Saldo de Caja</strong> y quedará registrado el movimiento de ventas con su ID de transacción de Transfermóvil.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">
                    Monto Acreditado (CUP)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    required
                    placeholder="2500"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-mono text-sm font-bold focus:outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">
                    ID de Transacción Transfermóvil
                  </label>
                  <input
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    required
                    placeholder="Ej. FT2410114092"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">
                    Tarjeta Vinculada Receptora
                  </label>
                  <select
                    value={selectedCard}
                    onChange={(e) => setSelectedCard(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-emerald-500 cursor-pointer"
                  >
                    {linkedCards.map(c => (
                      <option key={c.id} value={c.alias}>
                        {c.bank} - {c.alias} ({c.cardNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">
                    Cliente o Remitente
                  </label>
                  {clientNames.length > 0 ? (
                    <select
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-emerald-500 cursor-pointer"
                    >
                      {clientNames.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option value="Cliente General">Cliente General</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Nombre del cliente o negocio"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-emerald-500"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Concepto del Pago
                </label>
                <input
                  type="text"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="Ej. Anticipo servicios web"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar Entrada de Dinero ({formatMoney(amount, 'CUP')})</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: PEGAR SMS DE TRANSFERMOVIL */}
          {activeTab === 'sms' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <h4 className="font-bold text-emerald-400 text-xs flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4" />
                  Pega el SMS de Confirmación de Transfermóvil
                </h4>
                <p className="text-[11px] text-slate-400">
                  Copia el texto del SMS de Transfermóvil o la notificación de pago recibida en tu móvil. El sistema extraerá el monto y el número de transacción.
                </p>

                <textarea
                  value={smsText}
                  onChange={(e) => setSmsText(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-mono text-[11px] focus:outline-hidden focus:border-emerald-500"
                />

                <button
                  onClick={handleParseSMS}
                  className="w-full py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Procesar Datos y Pasar a Confirmación</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: GESTIÓN DE TARJETAS VINCULADAS */}
          {activeTab === 'tarjetas' && (
            <div className="space-y-4">
              {/* Existing cards */}
              <div className="space-y-2">
                <span className="font-bold text-slate-300 text-xs">
                  Tus Tarjetas Vinculadas en Cuba:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {linkedCards.map(c => (
                    <div key={c.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-xs">{c.alias}</span>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                          {c.bank}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 tracking-wider">
                        {c.cardNumber}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Moneda de cobro: CUP
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add card form */}
              <form onSubmit={handleSaveCard} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h4 className="font-bold text-white text-xs">Vincular Nueva Tarjeta Bancaria</h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Banco</label>
                    <select
                      value={newBank}
                      onChange={(e) => setNewBank(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    >
                      <option value="BANDEC">BANDEC</option>
                      <option value="Banco Metropolitano">Banco Metropolitano</option>
                      <option value="BPA">BPA</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Número de Tarjeta</label>
                    <input
                      type="text"
                      value={newCardNumber}
                      onChange={(e) => setNewCardNumber(e.target.value)}
                      placeholder="9205 ****"
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Alias / Nombre</label>
                    <input
                      type="text"
                      value={newAlias}
                      onChange={(e) => setNewAlias(e.target.value)}
                      placeholder="Ej. BANDEC Personal"
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer"
                >
                  + Agregar Tarjeta
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: HISTORIAL DE TRANSFERENCIAS */}
          {activeTab === 'historial' && (
            <div className="space-y-3">
              {history.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                  Aún no hay transferencias de Transfermóvil confirmadas.
                </div>
              ) : (
                history.map(item => (
                  <div key={item.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs">{item.clientName || 'Cliente'}</span>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded">
                          {item.transactionId}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {item.targetCard} · {item.date} {item.time}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-bold font-mono text-emerald-400 text-sm">
                        +{formatMoney(item.amount, 'CUP')}
                      </span>
                      <p className="text-[10px] text-slate-500">Confirmado en Caja</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
