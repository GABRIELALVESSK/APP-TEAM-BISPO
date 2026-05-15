"use client";

import { useState } from 'react';
import { StatsGrid } from '@/components/StatsGrid';
import { CashFlowChart } from '@/components/CashFlowChart';
import { BillsSummary } from '@/components/BillsSummary';
import { ExpenseDonut } from '@/components/ExpenseDonut';
import { TransactionsList } from '@/components/TransactionsList';

export type TabState = 'Alunos' | 'Financeiro' | 'Aulas';
export type PeriodState = 'Semanal' | 'Mensal' | 'Anual';

export function InteractiveDashboard({ onNavigate }: { onNavigate?: (route: string) => void }) {
  const [activeTab, setActiveTab] = useState<TabState>('Alunos');
  const [period, setPeriod] = useState<PeriodState>('Semanal');

  return (
    <div className="max-w-[1100px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Cards that change based on tab */}
      <StatsGrid activeTab={activeTab} />
      
      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <CashFlowChart 
          className="lg:col-span-2" 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          period={period}
          setPeriod={setPeriod}
          onNavigate={onNavigate}
        />
        <BillsSummary className="lg:col-span-1" onNavigate={onNavigate} />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-4">
        <ExpenseDonut className="lg:col-span-1" onNavigate={onNavigate} />
        <TransactionsList className="lg:col-span-2" onNavigate={onNavigate} />
      </div>
    </div>
  );
}
