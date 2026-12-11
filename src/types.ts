import { CurrencyCode } from './utils/format';

export type TabType = 'panel' | 'clientes' | 'tareas' | 'finanzas';

export type ClientStage = 'prospecto' | 'propuesta' | 'negociacion' | 'cerrado';

export interface Client {
  id: string;
  name: string;
  category: string;
  value: number;
  stage: ClientStage;
  contactName?: string;
  contactRole?: string;
  email?: string;
  phone?: string;
  website?: string;
  location?: string;
  lastContact?: string;
  notes?: string;
  tasksCount?: number;
  filesCount?: number;
  createdAt?: string;
}

export type TaskPriority = 'baja' | 'media' | 'alta';
export type TaskStatus = 'pendiente' | 'en_curso' | 'completada';

export interface Task {
  id: string;
  title: string;
  project: string;
  client: string;
  priority: TaskPriority;
  dueDate: string;
  status: TaskStatus;
  assignee: {
    name: string;
    initials: string;
    avatarColor: string;
  };
  description?: string;
  completed?: boolean;
  createdAt?: string;
}

export type InvoiceStatus = 'pagada' | 'pendiente' | 'vencida';

export interface Invoice {
  id: string;
  number: string;
  client: string;
  amount: number;
  status: InvoiceStatus;
  date: string;
  dueDate?: string;
  concept?: string;
  month?: string;
  transfermovilTx?: string; // Transaction ID from Transfermóvil if paid via card
  targetCard?: string; // Linked card
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  type: 'invoice' | 'client' | 'proposal' | 'call' | 'task';
}

export interface TodayTask {
  id: string;
  title: string;
  time: string;
  completed: boolean;
  hasFlag?: boolean;
}

export interface BusinessSettings {
  name: string;
  currency: CurrencyCode;
  monthlyGoal: number;
  userName: string;
  focusMode?: boolean;
}

export interface LinkedCard {
  id: string;
  bank: 'BANDEC' | 'Banco Metropolitano' | 'BPA';
  cardNumber: string; // e.g. "9205 **** **** 1234"
  currency: 'CUP' | 'USD';
  alias: string;
}

export interface TransfermovilPayment {
  id: string;
  transactionId: string; // e.g. "FT2410119821"
  amount: number;
  currency: CurrencyCode;
  targetCard: string;
  sourcePhoneOrCard?: string;
  clientName?: string;
  date: string;
  time: string;
  status: 'confirmada' | 'pendiente';
  concept?: string;
}

export interface PersistentAlert {
  id: string;
  type: 'transfermovil' | 'urgent_task' | 'invoice';
  title: string;
  message: string;
  amount?: number;
  currency?: CurrencyCode;
  createdAt: string;
  read: boolean;
  actionTab?: TabType;
}
