import { MoreHorizontal, BarChart2, Target, X, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';

export type TabState = 'Alunos' | 'Financeiro' | 'Aulas';

const defaultStats: Record<TabState, any[]> = {
  Alunos: [
    { label: 'Total de alunos', value: '248', percent: '+8%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
    { label: 'Alunos Ativos', value: '212', percent: '+5%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
    { label: 'Alunos Inativos', value: '36', percent: '-2%', percentBg: 'bg-[#1C1A1B]', percentText: 'text-zinc-400', color: 'text-zinc-100' },
    { label: 'Baixo crédito', value: '18', percent: '-1%', percentBg: 'bg-[#1C1A1B]', percentText: 'text-zinc-400', color: 'text-zinc-100' },
  ],
  Financeiro: [
    { label: 'Receita Mensal', value: 'R$ 42.750', percent: '+8%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
    { label: 'Despesas', value: 'R$ 15.200', percent: '-4%', percentBg: 'bg-[#1C1A1B]', percentText: 'text-zinc-400', color: 'text-zinc-100' },
    { label: 'Lucro Líquido', value: 'R$ 27.550', percent: '+15%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
    { label: 'Taxa de ocupação', value: '76%', percent: '+2%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
  ],
  Aulas: [
    { label: 'Aulas do dia', value: '12', percent: '+8%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
    { label: 'Evolução mensal', value: '+15%', percent: '+15%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
    { label: 'Próximas aulas', value: '28', percent: '+5%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
    { label: 'Taxa de presença', value: '92%', percent: '+1%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
  ]
};

export function StatsGrid({ activeTab = 'Alunos' }: { activeTab?: TabState }) {
  const [stats, setStats] = useState(defaultStats);
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const menuRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [isAnalyzeModalOpen, setIsAnalyzeModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [selectedStat, setSelectedStat] = useState<any>(null);
  const [goalValue, setGoalValue] = useState("");
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const handleAnalyze = (stat: any) => {
    setSelectedStat(stat);
    setIsAnalyzeModalOpen(true);
    setOpenMenuIndex(null);
  };

  const handleGoal = (stat: any) => {
    setSelectedStat(stat);
    setIsGoalModalOpen(true);
    setOpenMenuIndex(null);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (openMenuIndex !== null && menuRefs.current[openMenuIndex] && !menuRefs.current[openMenuIndex]?.contains(event.target as Node)) {
        setOpenMenuIndex(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuIndex]);

  useEffect(() => {
    if (activeTab === 'Financeiro') {
      try {
        const localReceitas = localStorage.getItem('@escola-surf:receitas');
        const localDespesas = localStorage.getItem('@escola-surf:despesas');
        
        if (localReceitas && localDespesas) {
          const transacoes = JSON.parse(localReceitas);
          const despesas = JSON.parse(localDespesas);

          const totalReceitas = transacoes.filter((t: any) => t.refundStatus !== 'reembolsado').reduce((acc: number, curr: any) => {
            return acc + parseFloat(curr.amount.replace('R$ ', '').replace(/\\./g, '').replace(',', '.'));
          }, 0);
          
          const totalDespesas = despesas.reduce((acc: number, curr: any) => {
            return acc + parseFloat(curr.amount.replace('R$ ', '').replace(/\\./g, '').replace(',', '.'));
          }, 0);

          const lucroLiquido = totalReceitas - totalDespesas;
          
          setStats(prev => ({
            ...prev,
            Financeiro: [
              { label: 'Receita Mensal', value: `R$ ${totalReceitas.toLocaleString('pt-BR', {minimumFractionDigits: 0})}`, percent: '+15%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
              { label: 'Despesas', value: `R$ ${totalDespesas.toLocaleString('pt-BR', {minimumFractionDigits: 0})}`, percent: '-2%', percentBg: 'bg-[#1C1A1B]', percentText: 'text-zinc-400', color: 'text-zinc-100' },
              { label: 'Lucro Líquido', value: `R$ ${lucroLiquido.toLocaleString('pt-BR', {minimumFractionDigits: 0})}`, percent: '+18%', percentBg: lucroLiquido >= 0 ? 'bg-[#FFDE21]/10' : 'bg-red-500/10', percentText: lucroLiquido >= 0 ? 'text-[#FFDE21]' : 'text-red-500', color: 'text-zinc-100' },
              { label: 'Taxa de ocupação', value: '76%', percent: '+2%', percentBg: 'bg-[#FFDE21]/10', percentText: 'text-[#FFDE21]', color: 'text-zinc-100' },
            ]
          }));
        }
      } catch(e) {}
    }
  }, [activeTab]);

  const currentStats = stats[activeTab];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {currentStats.map((stat, i) => (
        <div key={i} className="bg-[#101012] border border-[#1C1C1F] rounded-3xl p-5 hover:bg-[#141416] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg relative group">
          <div className="flex justify-between items-start mb-2">
            <span className="text-sm font-medium text-zinc-400">{stat.label}</span>
            <div className="relative" ref={(el) => { menuRefs.current[i] = el; }}>
              <button 
                onClick={() => setOpenMenuIndex(openMenuIndex === i ? null : i)}
                className={`text-zinc-500 hover:text-zinc-300 transition-colors ${openMenuIndex === i ? 'text-zinc-300' : ''}`}
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              
              {openMenuIndex === i && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-[#121214] border border-[#1C1C1F] rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.8)] py-1.5 z-[100] animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                  <div className="px-3 py-1.5 mb-1 border-b border-[#1C1C1F]">
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Opções da métrica</span>
                  </div>
                  <button onClick={() => handleAnalyze(stat)} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-[#1C1C1F] transition-colors">
                    <BarChart2 className="w-4 h-4 text-zinc-500" />
                    Analisar métrica
                  </button>
                  <button onClick={() => handleGoal(stat)} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-[#1C1C1F] transition-colors">
                    <Target className="w-4 h-4 text-zinc-500" />
                    Definir meta
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-end gap-3 mt-4">
            <h3 className={`text-[28px] leading-none font-semibold ${stat.color} tracking-tight`}>{stat.value}</h3>
            <span className={`text-[10px] font-medium px-2 py-1 rounded-full ${stat.percentBg} ${stat.percentText} flex items-center mb-1`}>
              {stat.percent}
            </span>
          </div>
        </div>
      ))}

      {/* Analyze Modal */}
      {isAnalyzeModalOpen && selectedStat && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsAnalyzeModalOpen(false)} />
          <div className="bg-[#121214] border border-[#1C1C1F] rounded-2xl w-full max-w-lg shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-[#1C1C1F]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1C1C1F] flex items-center justify-center">
                  <BarChart2 className="w-5 h-5 text-zinc-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-zinc-100">Análise de Métrica</h2>
                  <p className="text-sm text-zinc-500">{selectedStat.label}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAnalyzeModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-300 hover:bg-[#1C1C1F] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <span className="text-sm font-medium text-zinc-500">Valor Atual</span>
                  <h3 className={`text-4xl font-bold mt-1 ${selectedStat.color}`}>{selectedStat.value}</h3>
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-zinc-500">Comparação (Mês)</span>
                  <div className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-full text-sm font-semibold ${selectedStat.percentBg} ${selectedStat.percentText}`}>
                    {selectedStat.percent.includes('+') ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {selectedStat.percent}
                  </div>
                </div>
              </div>

              <div className="h-48 w-full bg-[#0A0A0C] border border-[#1C1C1F] rounded-xl flex items-center justify-center mb-6 relative overflow-hidden">
                {/* Mock Chart Visualization */}
                <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                <div className="flex items-end gap-2 px-4 w-full h-[120px] z-10">
                  {[40, 65, 45, 80, 55, 90, 75].map((height, idx) => (
                    <div key={idx} className="flex-1 bg-zinc-800 rounded-t border-t border-zinc-700 relative group transition-all duration-300 hover:bg-[#FFDE21]" style={{ height: `${height}%` }}>
                      <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-xs text-white px-2 py-1 rounded transition-opacity">
                        {height}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                 <div className="flex items-center justify-between p-3 rounded-xl bg-[#0A0A0C] border border-[#1C1C1F]">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#FFDE21]" />
                      <span className="text-sm text-zinc-400">Média Histórica</span>
                    </div>
                    <span className="text-sm font-medium text-zinc-100">Atualizando...</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Goal Modal */}
      {isGoalModalOpen && selectedStat && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsGoalModalOpen(false)} />
          <div className="bg-[#121214] border border-[#1C1C1F] rounded-2xl w-full max-w-md shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-[#1C1C1F]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FFDE21]/10 flex items-center justify-center">
                  <Target className="w-5 h-5 text-[#FFDE21]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-zinc-100">Definir Meta</h2>
                  <p className="text-sm text-zinc-500">{selectedStat.label}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsGoalModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-300 hover:bg-[#1C1C1F] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="bg-[#0A0A0C] border border-[#1C1C1F] p-4 rounded-xl mb-6 flex items-center justify-between">
                 <div>
                   <span className="text-xs text-zinc-500 block mb-1">Atual</span>
                   <span className={`text-xl font-semibold ${selectedStat.color}`}>{selectedStat.value}</span>
                 </div>
                 <ArrowRight className="w-5 h-5 text-zinc-600" />
                 <div className="text-right">
                   <span className="text-xs text-zinc-500 block mb-1">Nova Meta</span>
                   <span className="text-xl font-semibold text-[#FFDE21]">{goalValue || '---'}</span>
                 </div>
              </div>

              <div className="space-y-4 mb-8">
                <div>
                  <label className="text-sm font-medium text-zinc-300 block mb-2">Valor da Meta</label>
                  <input 
                    type="text" 
                    value={goalValue}
                    onChange={(e) => setGoalValue(e.target.value)}
                    placeholder="Ex: 300, R$ 50.000"
                    className="w-full h-11 bg-[#0A0A0C] border border-[#1C1C1F] rounded-xl px-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#FFDE21]/50 focus:ring-1 focus:ring-[#FFDE21]/50 transition-all font-medium"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-zinc-300 block mb-2">Prazo</label>
                  <select className="w-full h-11 bg-[#0A0A0C] border border-[#1C1C1F] rounded-xl px-4 text-sm text-white focus:outline-none focus:border-[#FFDE21]/50 focus:ring-1 focus:ring-[#FFDE21]/50 transition-all cursor-pointer">
                    <option value="month">Até o final do mês</option>
                    <option value="quarter">Até o final do trimestre</option>
                    <option value="year">Até o final do ano</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setIsGoalModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#1C1C1F] text-zinc-300 font-medium text-sm hover:bg-[#1C1C1F] transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => {
                     setIsGoalModalOpen(false);
                     setShowSuccessToast(true);
                     setTimeout(() => setShowSuccessToast(false), 3000);
                     setGoalValue("");
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#FFDE21] text-black font-semibold text-sm hover:bg-[#d4ca50] transition-colors shadow-[0_0_15px_rgba(255,222,33,0.1)]"
                >
                  Salvar Meta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed bottom-4 right-4 bg-[#121214] border border-[#1C1C1F] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-[300] animate-in slide-in-from-bottom-5">
           <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
             <Target className="w-4 h-4 text-green-500" />
           </div>
           <div>
              <p className="text-sm font-medium text-zinc-100">Meta definida com sucesso!</p>
              <p className="text-xs text-zinc-400">Você pode acompanhar o progresso no painel principal.</p>
           </div>
           <button onClick={() => setShowSuccessToast(false)} className="ml-2 text-zinc-500 hover:text-zinc-300">
             <X className="w-4 h-4" />
           </button>
        </div>
      )}
    </div>
  );
}
