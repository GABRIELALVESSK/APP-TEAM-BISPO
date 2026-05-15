"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { ChevronDown } from 'lucide-react';

const data = [
  { name: 'Inativos 36', value: 15, color: '#DC2626' }, // Red
  { name: 'Ativos 212', value: 85, color: '#FFDE21' }, // Yellow-Green
  { name: 'Baixo crédito 18', value: 10, color: '#EAB308' }, // Yellow
];

export function ExpenseDonut({ className, onNavigate }: { className?: string; onNavigate?: (route: string) => void }) {
  return (
    <div className={`bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 flex flex-col relative ${className}`}>
        {onNavigate && (
            <button 
                onClick={() => onNavigate('Alunos')} 
                className="absolute left-6 bottom-6 text-xs font-semibold px-3 py-1 bg-[#1C1C1F] hover:bg-[#27272A] text-zinc-300 rounded-full transition-colors"
                title="Ver Alunos"
            >
                Ver
            </button>
        )}
        <div className="flex justify-between items-center mb-8">
            <h3 className="text-zinc-300 font-medium text-sm">Status dos Alunos</h3>
            <button className="flex items-center gap-2 px-3 h-8 border border-[#1C1C1F] bg-[#121214] rounded-full text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors">
                Weekly
                <ChevronDown className="w-3 h-3 text-zinc-500" />
            </button>
        </div>

        <div className="flex-1 flex items-center justify-between">
            <div className="w-[140px] h-[140px] relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                        cornerRadius={4}
                    >
                        {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    </PieChart>
                </ResponsiveContainer>
                {/* Arrow indicator pointing to center can be added via SVG overlay if needed, skipping for now for simplicity. */}
                <div className="absolute top-0 right-0 w-full h-full pointer-events-none">
                    <svg viewBox="0 0 140 140" className="w-full h-full animate-[spin_10s_linear_infinite]">
                        <defs>
                            <linearGradient id="pieGradient" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#FFF" stopOpacity={0.2} />
                                <stop offset="100%" stopColor="#FFF" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        {/* Fake highlight */}
                    </svg>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {data.map((item, i) => (
                    <div key={i} className="flex items-center justify-between gap-6 w-32">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></span>
                            <span className="text-xs text-zinc-400">{item.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-zinc-200">{item.value}%</span>
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
}
