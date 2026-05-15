import { useState, useEffect } from 'react';

export type NotificationType = 'payment' | 'new' | 'alert' | 'birthday' | 'message' | 'comunicado';

export interface AppNotification {
  id: number | string;
  type: NotificationType;
  message: string;
  time: string;
  read: boolean;
}

const initialNotifications: AppNotification[] = [
  { id: 1, type: 'payment', message: 'Pagamento atrasado - João Silva venceu há 3 dias', time: 'há 2 horas', read: false },
  { id: 2, type: 'new', message: 'Novo aluno - Maria Santos realizou matrícula hoje', time: 'há 5 horas', read: false },
  { id: 3, type: 'alert', message: 'Crédito baixo - Carlos Lima tem apenas 2 aulas restantes', time: 'ontem', read: false },
  { id: 4, type: 'birthday', message: 'Aniversariante - Hoje é aniversário de Ana Paula', time: 'ontem', read: true },
  { id: 5, type: 'message', message: 'Professor Marcos enviou mensagem sobre a turma de manhã', time: 'há 2 dias', read: true },
];

class NotificationStore {
  private notifications: AppNotification[] = initialNotifications;
  private listeners: Set<(notifications: AppNotification[]) => void> = new Set();

  getNotifications() {
    return this.notifications;
  }

  addNotification(notification: Omit<AppNotification, 'id' | 'read' | 'time'>) {
    const newNotif: AppNotification = {
      ...notification,
      id: Date.now().toString(),
      read: false,
      time: 'agora',
    };
    this.notifications = [newNotif, ...this.notifications];
    this.notifyListeners();
  }

  markAllAsRead() {
    this.notifications = this.notifications.map(n => ({ ...n, read: true }));
    this.notifyListeners();
  }

  markAsRead(id: number | string) {
    this.notifications = this.notifications.map(n => n.id === id ? { ...n, read: true } : n);
    this.notifyListeners();
  }

  removeNotification(id: number | string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.notifyListeners();
  }

  subscribe(listener: (notifications: AppNotification[]) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.notifications));
  }
}

export const notificationStore = new NotificationStore();

export function useNotifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>(notificationStore.getNotifications());

  useEffect(() => {
    const unsubscribe = notificationStore.subscribe(setNotifications);
    return () => { unsubscribe(); };
  }, []);

  return {
    notifications,
    addNotification: (n: Omit<AppNotification, 'id' | 'read' | 'time'>) => notificationStore.addNotification(n),
    markAllAsRead: () => notificationStore.markAllAsRead(),
    markAsRead: (id: number | string) => notificationStore.markAsRead(id),
    removeNotification: (id: number | string) => notificationStore.removeNotification(id),
  };
}
