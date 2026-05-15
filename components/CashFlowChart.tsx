"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Cell, ReferenceLine } from 'recharts';
import { ChevronDown, MoreHorizontal, SlidersHorizontal } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { TabState, PeriodState } from './InteractiveDashboard';

// Dummy data generation for different combinations
const generateData = (tab: TabState, period: PeriodState) => {
  if (period === 'Semanal') {
    const base = tab === 'Alunos' ? 10 : tab === 'Financeiro' ? 200 : 15;
    return [
      { name: 'Seg', value: base * 0.4 },
      { name: 'Ter', value: base * 0.6 },
      { name: 'Qua', value: base * 0.9 },
      { name: 'Qui', value: base * 1.6 },
      { name: 'Sex', value: base * 0.7 },
      { name: 'Sáb', value: base * 1.2 },
      { name: 'Dom', value: base * 0.5 },
    ];
  } else if (period === 'Mensal') {
    const base = tab === 'Alunos' ? 40 : tab === 'Financeiro' ? 800 : 60;
    return [
      { name: 'Sem 1', value: base * 0.8 },
      { name: 'Sem 2', value: base * 1.1 },
      { name: 'Sem 3', value: base * 0.9 },
      { name: 'Sem 4', value: base * 1.4 },
    ];
  } else {
    // Anual
    const base = tab === 'Alunos' ? 150 : tab === 'Financeiro' ? 3000 : 200;
    return [
      { name: 'Jan', value: base * 0.8 },
      { name: 'Fev', value: base * 0.7 },
      { name: 'Mar', value: base * 0.9 },
      { name: 'Abr', value: base * 1.1 },
      { name: 'Mai', value: base * 1.0 },
      { name: 'Jun', value: base * 1.2 },
      { name: 'Jul', value: base * 1.5 },
      { name: 'Ago', value: base * 1.3 },
      { name: 'Set', value: base * 0.9 },
      { name: 'Out', value: base * 1.4 },
      { name: 'Nov', value: base * 1.6 },
      { name: 'Dez', value: base * 1.2 },
    ];
  }
};

const ActiveBar = (props: any) => {
  const { x, y, width, height, payload } = props;
  if (!payload.active) return <rect x={x} y={(y ?? 0)} width={width} height={(height ?? 0)} fill="#1C1C20" rx={8} ry={8} />;
  
  // Custom active bar shape with gradient and glowing dot
  return (
    <g>
      <defs>
        <linearGradient id="activeBarGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFDE21" stopOpacity={1} />
          <stop offset="100%" stopColor="#FFDE21" stopOpacity={0.1} />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      
      {/* Background track for the active bar */}
      <rect x={x} y={y} width={width} height={height} fill="url(#activeBarGradient)" rx={8} ry={8} />
      
      <text x={x + width / 2} y={y - 12} fill="#F4F4F5" fontSize="12" fontWeight="500" textAnchor="middle">
        {Math.round(payload.value)}
      </text>
      
      {/* Top glowing dot */}
      <circle cx={x + width / 2} cy={y + 12} r="4" fill="#FFFFFF" filter="url(#glow)" />
      
      {/* Bottom glowing dot */}
      <circle cx={x + width / 2} cy={y + height / 2 + 10} r="4" fill="#FFFFFF" filter="url(#glow)" />
      
      {/* Center line connecting dots */}
      <line x1={x + width / 2} y1={y + 12} x2={x + width / 2} y2={y + height / 2 + 10} stroke="#FFFFFF" strokeWidth="1" strokeDasharray="2 2" strokeOpacity={0.5} />
    </g>
  );
};

export function CashFlowChart({ 
  className,
  activeTab = 'Financeiro',
  setActiveTab,
  period = 'Semanal',
  setPeriod,
  onNavigate
}: { 
  className?: string, 
  activeTab?: TabState, 
  setActiveTab?: (t: TabState) => void,
  period?: PeriodState,
  setPeriod?: (p: PeriodState) => void,
  onNavigate?: (route: string) => void
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(3);

  const periodRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (periodRef.current && !periodRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const rawData = generateData(activeTab, period);
  const safeIndex = activeIndex < rawData.length ? activeIndex : 0;
  
  const data = rawData.map((item, index) => ({
    ...item,
    active: index === safeIndex
  }));

  const valueFormat = activeTab === 'Financeiro' ? (v: number) => `R$ ${v}` : (v: number) => `${v}`;
  
  const activeValue = data[safeIndex].value;
  const displayValue = activeTab === 'Financeiro' 
    ? `R$ ${activeValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : Math.round(activeValue).toString();

  return (
    <div className={`bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 ${className}`}>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-zinc-300 font-medium text-sm mb-2">Painel Admin - Escola de Surf</h3>
          <p className="text-3xl font-semibold text-zinc-100 mb-6">{displayValue}</p>
          
          <div className="flex bg-[#121214] border border-[#1C1C1F] rounded-full p-1 w-fit">
            {(['Alunos', 'Financeiro', 'Aulas'] as TabState[]).map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab?.(tab)}
                className={`px-5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  activeTab === tab ? 'bg-[#1C1C1F] text-zinc-200' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
            <div className="relative" ref={periodRef}>
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-4 h-10 border border-[#1C1C1F] bg-[#121214] rounded-full text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  {period}
                  <ChevronDown className="w-4 h-4 text-zinc-500" />
                </button>
                {dropdownOpen && (
                  <div className="absolute top-12 right-0 w-32 bg-[#121214] border border-[#1C1C1F] rounded-xl shadow-xl z-20 py-2">
                    {(['Semanal', 'Mensal', 'Anual'] as PeriodState[]).map(p => (
                      <button 
                        key={p} 
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-zinc-800 transition-colors ${period === p ? 'text-zinc-100' : 'text-zinc-400'}`}
                        onClick={() => { 
                          setPeriod?.(p); 
                          setDropdownOpen(false);
                          setActiveIndex(p === 'Semanal' ? 3 : p === 'Mensal' ? 2 : 6);
                        }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
            </div>
            <button className="w-10 h-10 rounded-full border border-[#1C1C1F] bg-[#121214] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors">
                <SlidersHorizontal className="w-4 h-4" />
            </button>
            <div className="relative" ref={moreRef}>
              <button 
                onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                className="w-10 h-10 rounded-full border border-[#1C1C1F] bg-[#121214] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                  <MoreHorizontal className="w-4 h-4" />
              </button>
              {moreMenuOpen && (
                <div className="absolute top-12 right-0 w-36 bg-[#121214] border border-[#1C1C1F] rounded-xl shadow-xl z-20 py-2">
                  <button className="w-full text-left px-4 py-2 text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors" onClick={() => setMoreMenuOpen(false)}>Exportar</button>
                  <button className="w-full text-left px-4 py-2 text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors" onClick={() => setMoreMenuOpen(false)}>Configurar</button>
                  {onNavigate && (
                    <button className="w-full text-left px-4 py-2 text-sm text-[#FFDE21] font-medium hover:bg-zinc-800 transition-colors" onClick={() => { setMoreMenuOpen(false); onNavigate('Financeiro'); }}>
                      Ver Financeiro
                    </button>
                  )}
                </div>
              )}
            </div>
        </div>
      </div>

      <div className="h-[240px] w-full mt-4 outline-none focus:outline-none" style={{ outline: 'none' }}>
        <ResponsiveContainer width="100%" height="100%" className="outline-none focus:outline-none">
          <BarChart data={data} margin={{ top: 20, right: 0, left: -20, bottom: 0 }} barSize={period === 'Anual' ? 16 : 32} style={{ outline: 'none' }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1C1C1F" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 12 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 12 }} tickFormatter={valueFormat} />
            
            <Bar dataKey="value" shape={<ActiveBar />} onClick={(_, index) => setActiveIndex(index)} style={{ cursor: 'pointer' }}>
                {data.map((entry, index) => (
                   <Cell key={`cell-${index}`} />
                ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
