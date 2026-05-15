"use client";

import { useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { InteractiveDashboard } from '@/components/InteractiveDashboard';
import { AlunosPage } from '@/components/AlunosPage';
import { SettingsPage } from '@/components/SettingsPage';
import { DisponibilidadePage } from '@/components/DisponibilidadePage';

import { CalendarioPage } from '@/components/CalendarioPage';
import { FinanceiroPage } from '@/components/FinanceiroPage';
import { PacotesPage } from '@/components/PacotesPage';
import { ComunicadosPage } from '@/components/ComunicadosPage';
import { TabelaMaresPage } from '@/components/TabelaMaresPage';
import { PerfilPage } from '@/components/PerfilPage';
import { TermosPage } from '@/components/TermosPage';
import { Bell } from 'lucide-react';
import { NotificationBell } from '@/components/NotificationBell';

export default function Home() {
  const [currentRoute, setCurrentRoute] = useState('Dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (currentRoute) {
      case 'Alunos': return <AlunosPage />;
      case 'Configurações': return <SettingsPage />;
      case 'Perfil': return <PerfilPage />;
      case 'Disponibilidade': return <DisponibilidadePage />;
      case 'Calendário': return <CalendarioPage />;
      case 'Financeiro': return <FinanceiroPage />;
      case 'Pacotes': return <PacotesPage />;
      case 'Comunicação': return <ComunicadosPage />;
      case 'Tabela de Marés': return <TabelaMaresPage />;
      case 'Termos e Condições': return <TermosPage />;
      default: return <InteractiveDashboard onNavigate={(route) => setCurrentRoute(route)} />;
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#070707] p-0 overflow-hidden relative">
      {/* Background glowing slats mimicking the mockup */}
      <div className="absolute top-0 left-[-10%] w-[120%] h-[120%] pointer-events-none overflow-hidden">
         <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[150%] bg-gradient-to-r from-[#FFDE21]/20 to-transparent blur-[120px] transform -rotate-45"></div>
         <div className="absolute top-0 left-[10%] w-[100px] h-[150%] bg-[#FFDE21]/30 blur-[80px] transform -rotate-45 mix-blend-screen"></div>
         <div className="absolute top-0 left-[20%] w-[100px] h-[150%] bg-[#FFDE21]/20 blur-[60px] transform -rotate-45 mix-blend-screen"></div>
         <div className="absolute top-[-10%] left-[5%] w-[800px] h-[800px] rounded-full bg-[#FFDE21]/10 blur-[150px]"></div>
      </div>

      {/* Main App Container */}
      <div className="flex flex-col md:flex-row w-full h-full bg-[#0A0A0C] overflow-hidden relative z-10">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 bg-[#0A0A0C] border-b border-[#1C1C1F] relative">
          <h1 className="text-white font-bold tracking-tight">Teambispo</h1>
          <div className="flex items-center gap-3">
            <div className="text-white relative">
              <NotificationBell iconClassName="w-5 h-5" dropdownClassName="right-0 w-[300px]" />
            </div>

            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-white p-1 ml-1">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Overlay Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute inset-0 z-50 bg-[#0A0A0C] overflow-y-auto">
            <div className="flex justify-end p-4">
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-white p-2">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <Sidebar 
              currentRoute={currentRoute} 
              setCurrentRoute={(route) => { setCurrentRoute(route); setIsMobileMenuOpen(false); }} 
            />
          </div>
        )}

        {/* Desktop Sidebar */}
        <div className="hidden md:flex shrink-0">
          <Sidebar currentRoute={currentRoute} setCurrentRoute={setCurrentRoute} />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 relative bg-[#0C0C0E] overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-10 hide-scrollbar flex flex-col">
          <div className="flex-1 w-full max-w-[1100px] mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
