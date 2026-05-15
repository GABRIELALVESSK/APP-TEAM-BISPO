import { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Users,
  Calendar,
  Clock,
  Wallet,
  Package,
  MessageSquare,
  Waves,
  Settings, 
  FileText,
  Home,
  ChevronDown,
  Bell,
  LogOut,
  UserCircle
} from 'lucide-react';
import Image from 'next/image';

import { NotificationBell } from '@/components/NotificationBell';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard' },
  { icon: Users, label: 'Alunos' },
  { icon: Calendar, label: 'Calendário' },
  { icon: Clock, label: 'Disponibilidade' },
  { icon: Wallet, label: 'Financeiro' },
  { icon: Package, label: 'Pacotes' },
  { icon: MessageSquare, label: 'Comunicação' },
  { icon: Waves, label: 'Tabela de Marés' },
];

const otherItems = [
  { icon: FileText, label: 'Termos e Condições' },
];

export function Sidebar({ currentRoute = 'Dashboard', setCurrentRoute }: { currentRoute?: string, setCurrentRoute?: (route: string) => void }) {
  const [schoolInfo, setSchoolInfo] = useState({ name: 'Teambispo', logo: '' });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [userProfile, setUserProfile] = useState({
    name: 'Gabriel Alves',
    email: 'gabriel@escola.com',
    avatar: 'https://picsum.photos/seed/gabriel/80/80',
    role: 'Administrador'
  });

  useEffect(() => {
    const loadSchoolInfo = () => {
      const saved = localStorage.getItem('schoolProfile');
      if (saved) {
        const parsed = JSON.parse(saved);
        setSchoolInfo({ name: parsed.name || 'Teambispo', logo: parsed.logo || '' });
      }
    };
    
    loadSchoolInfo();
    window.addEventListener('schoolProfileUpdated', loadSchoolInfo);
    return () => window.removeEventListener('schoolProfileUpdated', loadSchoolInfo);
  }, []);

  useEffect(() => {
    const loadUserProfile = () => {
      const saved = localStorage.getItem('@teambispo:userProfile');
      if (saved) {
        const parsed = JSON.parse(saved);
        setUserProfile({
          name: parsed.name || 'Gabriel Alves',
          email: parsed.email || 'gabriel@escola.com',
          avatar: parsed.avatar || 'https://picsum.photos/seed/gabriel/80/80',
          role: parsed.role || 'Administrador'
        });
      }
    };

    loadUserProfile();
    window.addEventListener('userProfileUpdated', loadUserProfile);
    return () => window.removeEventListener('userProfileUpdated', loadUserProfile);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <aside className="h-full w-full md:w-64 bg-[#0A0A0A] md:border-r border-[#1C1C1F] flex flex-col pt-8 pb-6 px-4 shrink-0">
      
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 mb-8 shrink-0">
        {schoolInfo.logo ? (
          <div className="w-8 h-8 rounded shrink-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={schoolInfo.logo} alt={schoolInfo.name} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded shrink-0 flex items-center justify-center text-zinc-100 font-bold text-lg leading-none">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 4h14v4H8v3h8v4H8v5h10v4H4V4z" />
            </svg>
          </div>
        )}
        <span className="text-xl font-bold tracking-tight text-zinc-100 truncate">{schoolInfo.name}</span>
      </div>

      <div className="relative mb-6 shrink-0" ref={dropdownRef}>
        <div 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="bg-[#121214] hover:bg-[#18181b] rounded-[20px] p-2.5 flex items-center justify-between border border-[#1C1C1F] hover:border-[#27272a] shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-transparent group-hover:border-[#FFDE21]/20 transition-colors shrink-0">
              <Image src={userProfile.avatar} alt={userProfile.name} fill className="object-cover" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-semibold text-zinc-100 group-hover:text-white transition-colors leading-tight truncate">{userProfile.name}</span>
              <span className="text-[11px] font-medium text-zinc-500 mt-0.5 truncate">{userProfile.role}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/50 text-zinc-400 hover:text-[#FFDE21] transition-all relative"
              title="Notificações"
            >
              <NotificationBell iconClassName="w-[18px] h-[18px]" dropdownClassName="left-0 md:left-full md:-ml-4 md:-top-16" />
            </div>
            <ChevronDown className={`w-4 h-4 text-zinc-600 transition-all mr-1 ${isDropdownOpen ? 'rotate-180 text-zinc-400' : 'group-hover:text-zinc-400'}`} />
          </div>
        </div>

        {isDropdownOpen && (
          <div className="absolute top-[calc(100%+8px)] left-0 w-full bg-[#121214] border border-[#1C1C1F] rounded-2xl p-2 shadow-[0_8px_30px_rgb(0,0,0,0.5)] z-50 animate-in fade-in slide-in-from-top-2 duration-200">
            <button 
              onClick={() => {
                 setIsDropdownOpen(false);
                 setCurrentRoute?.('Perfil'); 
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-[#1C1C1F] transition-colors group/item"
            >
              <UserCircle className="w-4 h-4 text-zinc-500 group-hover/item:text-zinc-300 transition-colors" />
              Meu Perfil
            </button>
            <button 
              onClick={() => {
                 setIsDropdownOpen(false);
                 setCurrentRoute?.('Configurações');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-[#1C1C1F] transition-colors group/item"
            >
              <Settings className="w-4 h-4 text-zinc-500 group-hover/item:text-zinc-300 transition-colors" />
              Configurações
            </button>
            <div className="h-px w-full bg-[#1C1C1F] my-1" />
            <button 
              onClick={() => {
                 setIsDropdownOpen(false);
                 alert('Funcionalidade Sair');
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-red-500 hover:text-red-400 hover:bg-red-500/10 transition-colors group/item"
            >
              <LogOut className="w-4 h-4 text-red-500/70 group-hover/item:text-red-400 transition-colors" />
              Sair
            </button>
          </div>
        )}
      </div>

      {/* Main Menu */}
      <div className="flex-1 overflow-y-auto hide-scrollbar pb-4">
        <h3 className="uppercase text-[10px] tracking-wider text-zinc-600 font-semibold mb-4 px-4">Main</h3>
        <nav className="flex flex-col gap-1 mb-8">
          {menuItems.map((item) => {
            const isActive = item.label === currentRoute;
            return (
              <button
                key={item.label}
                onClick={() => setCurrentRoute?.(item.label)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 group relative ${
                  isActive
                    ? 'text-zinc-100 bg-gradient-to-r from-[#FFDE21]/10 to-transparent' 
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#121214]'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#FFDE21] rounded-r-full shadow-[0_0_10px_2px_rgba(228,217,96,0.5)]"></div>
                )}
                <item.icon className={`w-5 h-5 ${isActive ? 'text-[#FFDE21]' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <h3 className="uppercase text-[10px] tracking-wider text-zinc-600 font-semibold mb-4 px-4">Others</h3>
        <nav className="flex flex-col gap-1">
          {otherItems.map((item) => {
            const isActive = item.label === currentRoute;
            return (
              <button
                key={item.label}
                onClick={() => setCurrentRoute?.(item.label)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 group relative ${
                  isActive
                    ? 'text-zinc-100 bg-gradient-to-r from-[#FFDE21]/10 to-transparent' 
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#121214]'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#FFDE21] rounded-r-full shadow-[0_0_10px_2px_rgba(228,217,96,0.5)]"></div>
                )}
                <item.icon className={`w-5 h-5 ${isActive ? 'text-[#FFDE21]' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
