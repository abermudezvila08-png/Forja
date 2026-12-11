/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  TabType, 
  Client, 
  Task, 
  Invoice, 
  TodayTask, 
  ClientStage, 
  TaskStatus, 
  InvoiceStatus,
  LinkedCard,
  TransfermovilPayment,
  PersistentAlert
} from './types';
import { CurrencyCode, formatMoney } from './utils/format';
import { 
  INITIAL_CLIENTS, 
  INITIAL_TASKS, 
  INITIAL_INVOICES, 
  TODAY_TASKS 
} from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ClientsView } from './components/ClientsView';
import { TasksView } from './components/TasksView';
import { FinancesView } from './components/FinancesView';
import { NewTaskModal } from './components/NewTaskModal';
import { NewClientModal } from './components/NewClientModal';
import { NewInvoiceModal } from './components/NewInvoiceModal';
import { GitHubDeployModal } from './components/GitHubDeployModal';
import { CommandPalette } from './components/CommandPalette';
import { SettingsModal } from './components/SettingsModal';
import { DataHubModal } from './components/DataHubModal';
import { TransfermovilModal } from './components/TransfermovilModal';
import { CalendarModal } from './components/CalendarModal';
import { AlarmModal } from './components/AlarmModal';
import { PersistentAlertsBanner } from './components/PersistentAlertsBanner';
import { CheckCircle2, Sparkles, Building, Trash2, FileSpreadsheet, Smartphone, Maximize2, Calendar, Clock } from 'lucide-react';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<TabType>('panel');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Business settings: Defaulting to VTS and CUP as requested
  const [businessName, setBusinessName] = useState<string>(() => {
    return localStorage.getItem('forja_business_name') || 'VTS';
  });

  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('forja_currency') as CurrencyCode;
    return saved || 'CUP';
  });

  const [monthlyGoal, setMonthlyGoal] = useState<number>(() => {
    const saved = localStorage.getItem('forja_monthly_goal');
    return saved ? Number(saved) : 50000;
  });

  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('forja_user_name') || 'VTS';
  });

  // Modo Enfoque state
  const [focusMode, setFocusMode] = useState<boolean>(() => {
    return localStorage.getItem('forja_focus_mode') === 'true';
  });

  // Clean Zero Real State (user requested: "limpiarlas todas y dejar el artefacto sin nada partiendo de cero real")
  const [clients, setClients] = useState<Client[]>(() => {
    const version = localStorage.getItem('forja_version');
    if (version === 'v2_clean') {
      const saved = localStorage.getItem('forja_clients');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  const [tasks, setTasks] = useState<Task[]>(() => {
    const version = localStorage.getItem('forja_version');
    if (version === 'v2_clean') {
      const saved = localStorage.getItem('forja_tasks');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const version = localStorage.getItem('forja_version');
    if (version === 'v2_clean') {
      const saved = localStorage.getItem('forja_invoices');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [todayTasks, setTodayTasks] = useState<TodayTask[]>(() => {
    const version = localStorage.getItem('forja_version');
    if (version === 'v2_clean') {
      const saved = localStorage.getItem('forja_today_tasks');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  // Tarjetas Vinculadas en Cuba (BANDEC, Banco Metropolitano, BPA)
  const [linkedCards, setLinkedCards] = useState<LinkedCard[]>(() => {
    const saved = localStorage.getItem('forja_linked_cards');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'card_1',
        bank: 'BANDEC',
        cardNumber: '9205 •••• •••• 4589',
        currency: 'CUP',
        alias: 'BANDEC Principal',
      },
      {
        id: 'card_2',
        bank: 'Banco Metropolitano',
        cardNumber: '9224 •••• •••• 8102',
        currency: 'CUP',
        alias: 'Metropolitano Cobros',
      },
    ];
  });

  // Historial de pagos de Transfermóvil
  const [transfermovilHistory, setTransfermovilHistory] = useState<TransfermovilPayment[]>(() => {
    const saved = localStorage.getItem('forja_transfermovil_payments');
    return saved ? JSON.parse(saved) : [];
  });

  // Alertas persistentes
  const [persistentAlerts, setPersistentAlerts] = useState<PersistentAlert[]>(() => {
    const saved = localStorage.getItem('forja_persistent_alerts');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'alert_tm_info',
        type: 'transfermovil',
        title: 'Vinculación Transfermóvil (Cuba) Activa',
        message: 'Tarjetas BANDEC y Banco Metropolitano conectadas. Confirma transferencias manuales o pega SMS para impactar saldos de caja al instante.',
        createdAt: 'Hoy',
        read: false,
        actionTab: 'finanzas',
      },
    ];
  });

  // Reloj Digital, Despertador & Temporizador State
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [alarmModalOpen, setAlarmModalOpen] = useState(false);

  const [alarmTime, setAlarmTime] = useState<string>(() => {
    return localStorage.getItem('forja_alarm_time') || '18:00';
  });

  const [alarmEnabled, setAlarmEnabled] = useState<boolean>(() => {
    return localStorage.getItem('forja_alarm_enabled') === 'true';
  });

  const [alarmLabel, setAlarmLabel] = useState<string>(() => {
    return localStorage.getItem('forja_alarm_label') || 'Cierre de Caja Diario';
  });

  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [timerLabel, setTimerLabel] = useState<string>('Sesión de trabajo');
  const [lastAlarmFiredMinute, setLastAlarmFiredMinute] = useState<string>('');

  // Mark clean state version
  useEffect(() => {
    localStorage.setItem('forja_version', 'v2_clean');
  }, []);

  // Modals state
  const [newTaskModalOpen, setNewTaskModalOpen] = useState(false);
  const [newClientModalOpen, setNewClientModalOpen] = useState(false);
  const [newClientInitialStage, setNewClientInitialStage] = useState<ClientStage>('prospecto');
  const [newInvoiceModalOpen, setNewInvoiceModalOpen] = useState(false);
  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [dataHubModalOpen, setDataHubModalOpen] = useState(false);
  const [transfermovilModalOpen, setTransfermovilModalOpen] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Sound generator using Web Audio API (zero external sound file dependencies)
  const playAlarmSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.3); // G5
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
      osc.start();
      osc.stop(ctx.currentTime + 0.9);
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  // Alarm & Timer background tick every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentHHMM = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

      // Alarm evaluation
      if (alarmEnabled && alarmTime === currentHHMM && lastAlarmFiredMinute !== currentHHMM) {
        setLastAlarmFiredMinute(currentHHMM);
        playAlarmSound();
        const alarmAlert: PersistentAlert = {
          id: `alert_alarm_${Date.now()}`,
          type: 'urgent_task',
          title: `⏰ Alarma Activa: ${alarmLabel}`,
          message: `Hora programada (${currentHHMM}). Momento de ejecutar el cierre de operaciones y verificar cobros.`,
          createdAt: currentHHMM,
          read: false,
          actionTab: 'finanzas',
        };
        setPersistentAlerts(prev => [alarmAlert, ...prev]);
        showToast(`⏰ ¡Alarma: ${alarmLabel}!`);
      }

      // Timer countdown evaluation
      if (timerActive) {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setTimerActive(false);
            playAlarmSound();
            const timerAlert: PersistentAlert = {
              id: `alert_timer_${Date.now()}`,
              type: 'urgent_task',
              title: `⏳ Temporizador Finalizado`,
              message: `${timerLabel || 'Sesión de trabajo'} concluida. Realiza el balance de avance.`,
              createdAt: currentHHMM,
              read: false,
              actionTab: 'tareas',
            };
            setPersistentAlerts(prev => [timerAlert, ...prev]);
            showToast('⏳ ¡Tiempo de sesión finalizado!');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [alarmEnabled, alarmTime, alarmLabel, lastAlarmFiredMinute, timerActive, timerLabel]);

  const handleImportClients = (newClientsData: Omit<Client, 'id'>[]) => {
    const prepared: Client[] = newClientsData.map((c, i) => ({
      ...c,
      id: `imported_client_${Date.now()}_${i}`,
    }));
    setClients(prev => [...prepared, ...prev]);
  };

  const handleImportInvoices = (newInvoicesData: Omit<Invoice, 'id'>[]) => {
    const prepared: Invoice[] = newInvoicesData.map((inv, i) => ({
      ...inv,
      id: `imported_inv_${Date.now()}_${i}`,
    }));
    setInvoices(prev => [...prepared, ...prev]);
  };

  const handleRestoreBackup = (backup: { clients: Client[]; tasks: Task[]; invoices: Invoice[] }) => {
    if (backup.clients) setClients(backup.clients);
    if (backup.tasks) setTasks(backup.tasks);
    if (backup.invoices) setInvoices(backup.invoices);
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('forja_business_name', businessName);
  }, [businessName]);

  useEffect(() => {
    localStorage.setItem('forja_currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('forja_monthly_goal', monthlyGoal.toString());
  }, [monthlyGoal]);

  useEffect(() => {
    localStorage.setItem('forja_user_name', userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem('forja_focus_mode', String(focusMode));
  }, [focusMode]);

  useEffect(() => {
    localStorage.setItem('forja_alarm_time', alarmTime);
  }, [alarmTime]);

  useEffect(() => {
    localStorage.setItem('forja_alarm_enabled', String(alarmEnabled));
  }, [alarmEnabled]);

  useEffect(() => {
    localStorage.setItem('forja_alarm_label', alarmLabel);
  }, [alarmLabel]);

  useEffect(() => {
    localStorage.setItem('forja_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('forja_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('forja_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('forja_today_tasks', JSON.stringify(todayTasks));
  }, [todayTasks]);

  useEffect(() => {
    localStorage.setItem('forja_linked_cards', JSON.stringify(linkedCards));
  }, [linkedCards]);

  useEffect(() => {
    localStorage.setItem('forja_transfermovil_payments', JSON.stringify(transfermovilHistory));
  }, [transfermovilHistory]);

  useEffect(() => {
    localStorage.setItem('forja_persistent_alerts', JSON.stringify(persistentAlerts));
  }, [persistentAlerts]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handlers for Tasks
  const handleToggleTodayTask = (id: string) => {
    setTodayTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleToggleTaskComplete = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextStatus = t.status === 'completada' ? 'en_curso' : 'completada';
          if (nextStatus === 'completada') {
            showToast(`Tarea "${t.title}" completada`);
          }
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
  };

  const handleUpdateTaskStatus = (taskId: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status } : t))
    );
  };

  const handleCreateTask = (newTaskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: `task_${Date.now()}`,
    };
    setTasks((prev) => [newTask, ...prev]);
    showToast(`Tarea "${newTask.title}" creada`);
  };

  // Handlers for Clients
  const handleMoveClientStage = (clientId: string, newStage: ClientStage) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, stage: newStage } : c))
    );
    const client = clients.find((c) => c.id === clientId);
    if (client) {
      showToast(`${client.name} movido a ${newStage.toUpperCase()}`);
    }
  };

  const handleCreateClient = (newClientData: Omit<Client, 'id'>) => {
    const newClient: Client = {
      ...newClientData,
      id: `client_${Date.now()}`,
    };
    setClients((prev) => [newClient, ...prev]);
    showToast(`Cliente "${newClient.name}" registrado`);
  };

  // Handlers for Invoices
  const handleUpdateInvoiceStatus = (id: string, status: InvoiceStatus) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status } : inv))
    );
    const invoice = invoices.find((inv) => inv.id === id);
    if (invoice && status === 'pagada') {
      showToast(`Factura ${invoice.number} cobrada ($${invoice.amount.toLocaleString()} ${currency})`);
    }
  };

  const handleCreateInvoice = (newInvoiceData: Omit<Invoice, 'id'>) => {
    const newInvoice: Invoice = {
      ...newInvoiceData,
      id: `inv_${Date.now()}`,
    };
    setInvoices((prev) => [newInvoice, ...prev]);
    showToast(`Factura ${newInvoice.number} emitida`);
  };

  const handleScheduleFollowup = (client: Client) => {
    showToast(`Seguimiento agendado con ${client.name} en calendario`);
  };

  const handleOpenNewModal = (type: 'client' | 'task' | 'invoice') => {
    if (type === 'client') {
      setNewClientInitialStage('prospecto');
      setNewClientModalOpen(true);
    } else if (type === 'task') {
      setNewTaskModalOpen(true);
    } else if (type === 'invoice') {
      setNewInvoiceModalOpen(true);
    }
  };

  // Modo Enfoque Toggle
  const handleToggleFocusMode = () => {
    setFocusMode((prev) => {
      const next = !prev;
      showToast(next ? 'Modo Enfoque activado' : 'Modo Enfoque desactivado');
      return next;
    });
  };

  // Alarm and Timer Handlers
  const handleSetAlarm = (time: string, enabled: boolean, label: string) => {
    setAlarmTime(time);
    setAlarmEnabled(enabled);
    setAlarmLabel(label);
    showToast(enabled ? `Alarma fijada a las ${time}: ${label}` : 'Alarma desactivada');
  };

  const handleStartTimer = (seconds: number, label: string) => {
    setTimerSeconds(seconds);
    setTimerLabel(label);
    setTimerActive(true);
    showToast(`Temporizador iniciado: ${Math.floor(seconds / 60)} min`);
  };

  const handlePauseTimer = () => {
    setTimerActive(false);
    showToast('Temporizador pausado');
  };

  const handleResetTimer = () => {
    setTimerActive(false);
    setTimerSeconds(25 * 60);
    showToast('Temporizador reiniciado');
  };

  // Cierre de Caja Handler
  const handleTriggerDailyClosing = () => {
    const totalCash = invoices.filter(i => i.status === 'pagada').reduce((s, i) => s + i.amount, 0);
    const totalPending = invoices.filter(i => i.status !== 'pagada').reduce((s, i) => s + i.amount, 0);
    const timeStr = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    const closingAlert: PersistentAlert = {
      id: `alert_closing_${Date.now()}`,
      type: 'invoice',
      title: `Cierre de Caja Registrado (${timeStr})`,
      message: `Balance cobrado en caja: ${formatMoney(totalCash, currency)} | Cuentas por cobrar pendientes: ${formatMoney(totalPending, currency)}.`,
      createdAt: timeStr,
      read: false,
      actionTab: 'finanzas',
    };
    setPersistentAlerts(prev => [closingAlert, ...prev]);
    showToast('Cierre de caja registrado exitosamente');
  };

  // Settings Save Handler (Instant real-time update)
  const handleSaveSettings = (newSettings: {
    businessName: string;
    currency: CurrencyCode;
    monthlyGoal: number;
    userName: string;
    focusMode: boolean;
  }) => {
    setBusinessName(newSettings.businessName);
    setCurrency(newSettings.currency);
    setMonthlyGoal(newSettings.monthlyGoal);
    setUserName(newSettings.userName);
    setFocusMode(newSettings.focusMode);
    showToast(`Configuración actualizada: ${newSettings.businessName} (${newSettings.currency})`);
  };

  // Reset to Zero Real State
  const handleResetToZero = () => {
    setClients([]);
    setTasks([]);
    setInvoices([]);
    setTodayTasks([]);
    setTransfermovilHistory([]);
    setPersistentAlerts([]);
    showToast('Métricas restablecidas a cero. Listo para tus datos reales.');
  };

  // Load Demo Data
  const handleLoadDemoData = () => {
    setClients(INITIAL_CLIENTS);
    setTasks(INITIAL_TASKS);
    setInvoices(INITIAL_INVOICES);
    setTodayTasks(TODAY_TASKS);
    showToast('Datos de demostración cargados.');
  };

  // Confirmar Transferencia Transfermóvil (Acredita a saldos de caja y movimientos de ventas)
  const handleConfirmTransfermovil = (payment: Omit<TransfermovilPayment, 'id'>) => {
    const newPayment: TransfermovilPayment = {
      ...payment,
      id: `tm_pay_${Date.now()}`,
    };
    setTransfermovilHistory((prev) => [newPayment, ...prev]);

    // Registrar como movimiento de venta cobrado (Invoice status: pagada)
    const newInvoice: Invoice = {
      id: `inv_tm_${Date.now()}`,
      number: payment.transactionId,
      client: payment.clientName || 'Cliente Transfermóvil',
      amount: payment.amount,
      status: 'pagada',
      date: payment.date || new Date().toLocaleDateString('es-ES'),
      concept: payment.concept || `Transferencia Transfermóvil (${payment.targetCard})`,
      transfermovilTx: payment.transactionId,
      targetCard: payment.targetCard,
      month: 'Oct',
    };
    setInvoices((prev) => [newInvoice, ...prev]);

    // Generar alerta persistente
    const newAlert: PersistentAlert = {
      id: `alert_tm_${Date.now()}`,
      type: 'transfermovil',
      title: `Pago Transfermóvil Acreditado (${payment.transactionId})`,
      message: `Se han acreditado +${formatMoney(payment.amount, 'CUP')} en la tarjeta ${payment.targetCard}. Tu saldo en caja y ventas se actualizaron.`,
      amount: payment.amount,
      currency: 'CUP',
      createdAt: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      read: false,
      actionTab: 'finanzas',
    };
    setPersistentAlerts((prev) => [newAlert, ...prev]);

    showToast(`Transferencia ${payment.transactionId} confirmada (+${formatMoney(payment.amount, 'CUP')})`);
  };

  // Agregar nueva tarjeta bancaria vinculada
  const handleAddLinkedCard = (newCardData: Omit<LinkedCard, 'id'>) => {
    const newCard: LinkedCard = {
      ...newCardData,
      id: `card_${Date.now()}`,
    };
    setLinkedCards((prev) => [...prev, newCard]);
    showToast(`Tarjeta ${newCard.alias} vinculada`);
  };

  // Descartar alerta persistente
  const handleDismissAlert = (id: string) => {
    setPersistentAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const clientNames = clients.map((c) => c.name);

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col antialiased selection:bg-orange-500/30 selection:text-orange-200">
      {/* Sidebar navigation */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        businessName={businessName}
        userName={userName}
        focusMode={focusMode}
      />

      {/* Main Content Viewport (expands to 100% width when focusMode is true) */}
      <div className={`${focusMode ? 'lg:pl-0' : 'lg:pl-64'} flex-1 flex flex-col min-w-0 transition-all duration-300`}>
        {/* Top Header bar with Reloj Digital y Fecha interactivos */}
        <Header
          currentTab={currentTab}
          businessName={businessName}
          userName={userName}
          focusMode={focusMode}
          onToggleFocusMode={handleToggleFocusMode}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenNewModal={handleOpenNewModal}
          onOpenDeployModal={() => setDeployModalOpen(true)}
          onOpenSettings={() => setSettingsModalOpen(true)}
          onOpenDataHubModal={() => setDataHubModalOpen(true)}
          onOpenTransfermovilModal={() => setTransfermovilModalOpen(true)}
          onOpenCalendarModal={() => setCalendarModalOpen(true)}
          onOpenAlarmModal={() => setAlarmModalOpen(true)}
          alarmTime={alarmTime}
          alarmEnabled={alarmEnabled}
          timerActive={timerActive}
          timerSeconds={timerSeconds}
        />

        {/* View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {/* Banner de Alertas Persistentes */}
          <PersistentAlertsBanner
            alerts={persistentAlerts}
            onDismissAlert={handleDismissAlert}
            onNavigate={setCurrentTab}
          />

          {currentTab === 'panel' && (
            <DashboardView
              clients={clients}
              tasks={tasks}
              invoices={invoices}
              todayTasks={todayTasks}
              currency={currency}
              businessName={businessName}
              userName={userName}
              monthlyGoal={monthlyGoal}
              focusMode={focusMode}
              onToggleTodayTask={handleToggleTodayTask}
              onToggleTaskComplete={handleToggleTaskComplete}
              onToggleFocusMode={handleToggleFocusMode}
              onNavigate={setCurrentTab}
              onOpenNewModal={handleOpenNewModal}
              onOpenDataHubModal={() => setDataHubModalOpen(true)}
            />
          )}

          {currentTab === 'clientes' && (
            <ClientsView
              clients={clients}
              currency={currency}
              selectedClientId={selectedClientId}
              onSelectClient={setSelectedClientId}
              onMoveStage={handleMoveClientStage}
              onOpenNewClientModal={(stage) => {
                setNewClientInitialStage(stage || 'prospecto');
                setNewClientModalOpen(true);
              }}
              onScheduleFollowup={handleScheduleFollowup}
              onOpenDataHubModal={() => setDataHubModalOpen(true)}
            />
          )}

          {currentTab === 'tareas' && (
            <TasksView
              tasks={tasks}
              onToggleTaskComplete={handleToggleTaskComplete}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onOpenNewTaskModal={() => setNewTaskModalOpen(true)}
            />
          )}

          {currentTab === 'finanzas' && (
            <FinancesView
              invoices={invoices}
              currency={currency}
              monthlyGoal={monthlyGoal}
              linkedCards={linkedCards}
              transfermovilHistory={transfermovilHistory}
              onOpenTransfermovilModal={() => setTransfermovilModalOpen(true)}
              onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
              onOpenNewInvoiceModal={() => setNewInvoiceModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Floating Action Hint / Quick Access on bottom right */}
      <div className="fixed bottom-4 right-4 z-40 hidden sm:flex items-center gap-2">
        <button
          onClick={() => setCalendarModalOpen(true)}
          className="px-3 py-1.5 bg-[#131926]/90 hover:bg-slate-800 border border-emerald-600/50 rounded-full text-xs font-medium text-emerald-300 hover:text-white shadow-xl backdrop-blur-md flex items-center gap-1.5 transition-all cursor-pointer group"
          title="Abrir Calendario Operativo"
        >
          <Calendar className="w-3.5 h-3.5 text-emerald-400" />
          <span>Calendario 📆</span>
        </button>

        <button
          onClick={() => setAlarmModalOpen(true)}
          className="px-3 py-1.5 bg-[#131926]/90 hover:bg-slate-800 border border-orange-600/50 rounded-full text-xs font-medium text-orange-300 hover:text-white shadow-xl backdrop-blur-md flex items-center gap-1.5 transition-all cursor-pointer group"
          title="Abrir Despertador y Cierre de Jornada"
        >
          <Clock className="w-3.5 h-3.5 text-orange-400" />
          <span>{alarmEnabled ? `🔔 ${alarmTime}` : 'Despertador'}</span>
        </button>

        <button
          onClick={() => setTransfermovilModalOpen(true)}
          className="px-3 py-1.5 bg-[#131926]/90 hover:bg-slate-800 border border-emerald-600/50 rounded-full text-xs font-medium text-emerald-300 hover:text-white shadow-xl backdrop-blur-md flex items-center gap-1.5 transition-all cursor-pointer group"
          title="Confirmar transferencias Transfermóvil"
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
          <span>Transfermóvil 🇨🇺</span>
        </button>

        <button
          onClick={() => setSettingsModalOpen(true)}
          className="px-3 py-1.5 bg-[#131926]/90 hover:bg-slate-800 border border-slate-700/80 rounded-full text-xs font-medium text-slate-300 hover:text-white shadow-xl backdrop-blur-md flex items-center gap-2 transition-all cursor-pointer group"
          title="Ajustes de empresa y moneda"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{businessName} · {currency}</span>
        </button>
      </div>

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#131926] border border-orange-500/50 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs animate-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      <NewTaskModal
        isOpen={newTaskModalOpen}
        onClose={() => setNewTaskModalOpen(false)}
        onCreateTask={handleCreateTask}
        clientNames={clientNames}
      />

      <NewClientModal
        isOpen={newClientModalOpen}
        onClose={() => setNewClientModalOpen(false)}
        currency={currency}
        initialStage={newClientInitialStage}
        onCreateClient={handleCreateClient}
      />

      <NewInvoiceModal
        isOpen={newInvoiceModalOpen}
        onClose={() => setNewInvoiceModalOpen(false)}
        currency={currency}
        onCreateInvoice={handleCreateInvoice}
        clientNames={clientNames}
      />

      <GitHubDeployModal
        isOpen={deployModalOpen}
        onClose={() => setDeployModalOpen(false)}
      />

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={setCurrentTab}
        clients={clients}
        tasks={tasks}
        invoices={invoices}
        onSelectClient={(id) => {
          setSelectedClientId(id);
          setCurrentTab('clientes');
        }}
        onOpenNewModal={handleOpenNewModal}
        onOpenDeployModal={() => setDeployModalOpen(true)}
        onOpenDataHubModal={() => setDataHubModalOpen(true)}
        onOpenTransfermovilModal={() => setTransfermovilModalOpen(true)}
        onToggleFocusMode={handleToggleFocusMode}
        onOpenCalendarModal={() => setCalendarModalOpen(true)}
        onOpenAlarmModal={() => setAlarmModalOpen(true)}
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        businessName={businessName}
        currency={currency}
        monthlyGoal={monthlyGoal}
        userName={userName}
        focusMode={focusMode}
        onSaveSettings={handleSaveSettings}
        onResetToZero={handleResetToZero}
        onLoadDemoData={handleLoadDemoData}
      />

      <DataHubModal
        isOpen={dataHubModalOpen}
        onClose={() => setDataHubModalOpen(false)}
        businessName={businessName}
        currency={currency}
        monthlyGoal={monthlyGoal}
        userName={userName}
        clients={clients}
        invoices={invoices}
        tasks={tasks}
        onImportClients={handleImportClients}
        onImportInvoices={handleImportInvoices}
        onRestoreBackup={handleRestoreBackup}
        showToast={showToast}
      />

      <TransfermovilModal
        isOpen={transfermovilModalOpen}
        onClose={() => setTransfermovilModalOpen(false)}
        currency={currency}
        linkedCards={linkedCards}
        onAddLinkedCard={handleAddLinkedCard}
        onConfirmTransfer={handleConfirmTransfermovil}
        clientNames={clientNames}
        history={transfermovilHistory}
      />

      {/* Calendario Operativo Modal */}
      <CalendarModal
        isOpen={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
        currency={currency}
        tasks={tasks}
        invoices={invoices}
        onOpenNewTaskWithDate={() => setNewTaskModalOpen(true)}
        onOpenNewInvoiceWithDate={() => setNewInvoiceModalOpen(true)}
        onOpenDataHubModal={() => setDataHubModalOpen(true)}
      />

      {/* Despertador, Temporizador y Cierre de Jornada Modal */}
      <AlarmModal
        isOpen={alarmModalOpen}
        onClose={() => setAlarmModalOpen(false)}
        currency={currency}
        totalCash={invoices.filter(i => i.status === 'pagada').reduce((s, i) => s + i.amount, 0)}
        totalPending={invoices.filter(i => i.status !== 'pagada').reduce((s, i) => s + i.amount, 0)}
        alarmTime={alarmTime}
        alarmEnabled={alarmEnabled}
        alarmLabel={alarmLabel}
        onSetAlarm={handleSetAlarm}
        timerActive={timerActive}
        timerSeconds={timerSeconds}
        onStartTimer={handleStartTimer}
        onPauseTimer={handlePauseTimer}
        onResetTimer={handleResetTimer}
        onTriggerDailyClosing={handleTriggerDailyClosing}
      />
    </div>
  );
}
