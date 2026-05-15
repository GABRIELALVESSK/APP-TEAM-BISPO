import { useState, useEffect, useRef } from 'react';
import { Bell, AlertCircle, UserPlus, AlertTriangle, Gift, MessageCircle, Megaphone, Check, X } from 'lucide-react';
import { useNotifications } from '@/lib/store';

export function NotificationBell({ className = "", iconClassName = "w-4 h-4", showBadge = true, dropdownClassName = "right-0" }) {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, markAllAsRead, markAsRead, removeNotification } = useNotifications();
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const getNotificationIcon = (type: string) => {
    switch(type) {
        case 'payment': return <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 shrink-0"><AlertCircle className="w-4 h-4" /></div>;
        case 'new': return <div className="w-8 h-8 rounded-full bg-[#FFDE21]/10 flex items-center justify-center text-[#FFDE21] shrink-0"><UserPlus className="w-4 h-4" /></div>;
        case 'alert': return <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0"><AlertTriangle className="w-4 h-4" /></div>;
        case 'birthday': return <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0"><Gift className="w-4 h-4" /></div>;
        case 'message': return <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0"><MessageCircle className="w-4 h-4" /></div>;
        case 'comunicado': return <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500 shrink-0"><Megaphone className="w-4 h-4" /></div>;
        default: return <div className="w-8 h-8 rounded-full bg-zinc-500/10 flex items-center justify-center text-zinc-500 shrink-0"><Bell className="w-4 h-4" /></div>;
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button 
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className="relative flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors w-full h-full"
      >
        <Bell className={iconClassName} />
        {showBadge && unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-[18px] h-[18px] rounded-full bg-red-500 border-2 border-[#121214] flex items-center justify-center text-[10px] font-bold text-white transform translate-x-1/3 -translate-y-1/3">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className={`absolute top-full mt-2 w-[300px] sm:w-[380px] bg-[#121214] border border-[#1C1C1F] rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.8)] z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 ${dropdownClassName}`}>
            <div className="flex items-center justify-between p-4 border-b border-[#1C1C1F] bg-[#0A0A0C]">
              <h3 className="font-semibold text-zinc-100">Notificações</h3>
              {unreadCount > 0 && (
                <span className="text-xs font-medium bg-[#1C1C1F] text-zinc-300 px-2 py-1 rounded-full">
                  {unreadCount} novas
                </span>
              )}
            </div>
            
            <div className="max-h-[360px] overflow-y-auto hide-scrollbar">
              {notifications.length > 0 ? (
                 <div className="flex flex-col">
                  {notifications.map(notification => (
                    <div 
                      key={notification.id} 
                      className={`p-4 border-b border-[#1C1C1F]/50 flex gap-3 hover:bg-[#1C1C1F]/50 transition-colors cursor-pointer ${!notification.read ? 'bg-[#1C1C1F]/20' : ''}`}
                      onClick={() => {
                        if (!notification.read) {
                          markAsRead(notification.id);
                        }
                      }}
                    >
                      <div className="mt-0.5">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm tracking-tight leading-tight mb-1 ${!notification.read ? 'text-zinc-100 font-medium' : 'text-zinc-400'}`}>
                          {notification.message}
                        </p>
                        <p className="text-xs text-zinc-500">{notification.time}</p>
                        
                        {/* Action Buttons for 'new' student notifications */}
                        {notification.type === 'new' && (
                          <div className="flex items-center gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeNotification(notification.id);
                                alert('Aluno aceito e integração confirmada!');
                              }}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#FFDE21] text-black text-xs font-semibold rounded-lg hover:bg-[#d4ca50] transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Aceitar
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeNotification(notification.id);
                                alert('Acesso do aluno recusado.');
                              }}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#1C1C1F] text-zinc-300 text-xs font-medium rounded-lg hover:bg-zinc-800 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                              Recusar
                            </button>
                          </div>
                        )}
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 rounded-full bg-[#FFDE21] mt-1.5 shrink-0"></div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-zinc-500 text-sm">
                  Nenhuma notificação por enquanto.
                </div>
              )}
            </div>

            <div className="p-3 border-t border-[#1C1C1F] bg-[#0A0A0C] flex flex-col gap-2">
               <button 
                onClick={(e) => {
                   e.stopPropagation();
                   markAllAsRead();
                }} 
                className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors w-full text-center py-2 font-medium"
               >
                 Marcar todas como lidas
               </button>
               <button className="w-full py-2 bg-[#1C1C1F] hover:bg-zinc-800 text-zinc-200 text-sm font-medium rounded-xl transition-colors">
                 Ver todas as notificações
               </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
