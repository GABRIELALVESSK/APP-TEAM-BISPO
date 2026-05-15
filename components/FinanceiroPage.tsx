import React, { useState, useEffect } from 'react';
import { Wallet, Settings, TrendingUp, TrendingDown, Search, MoreHorizontal, Plus, Download, Filter, X, Edit2, Trash2, Paperclip, CheckCircle, FileText, Eye, Receipt, AlertCircle, Reply } from 'lucide-react';
import Image from 'next/image';

// --- Toast Component ---
function Toast({ message, type, onClose }: { message: string, type: 'success' | 'error' | 'info', onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-[#FFDE21]/10 border-[#FFDE21]/20 text-[#FFDE21]' 
    : type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-500' 
    : 'bg-blue-500/10 border-blue-500/20 text-blue-500';

  return (
    <div className={`fixed bottom-4 right-4 flex items-center gap-2 px-4 py-3 rounded-2xl border backdrop-blur-md z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300 shadow-xl ${bgColor}`}>
      {type === 'success' && <CheckCircle className="w-4 h-4" />}
      {type === 'error' && <AlertCircle className="w-4 h-4" />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 hover:opacity-70"><X className="w-3 h-3" /></button>
    </div>
  );
}

export function FinanceiroPage() {
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };
  const [periodo, setPeriodo] = useState('maio-2026');
  const [isTooltipOpen, setIsTooltipOpen] = useState<string | null>(null);

  const [isModalSettingsOpen, setIsModalSettingsOpen] = useState(false);
  const [isModalReceitaOpen, setIsModalReceitaOpen] = useState(false);
  const [isModalDespesaOpen, setIsModalDespesaOpen] = useState(false);
  const [isModalReembolsoOpen, setIsModalReembolsoOpen] = useState(false);
  const [isModalDREOpen, setIsModalDREOpen] = useState(false);
  const [editingTxId, setEditingTxId] = useState<number | null>(null);
  const [editingDespesaId, setEditingDespesaId] = useState<number | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState<any>(null);

  const [selectedTx, setSelectedTx] = useState<any>(null);
  const [isModalNFOpen, setIsModalNFOpen] = useState(false);
  const [txForAction, setTxForAction] = useState<any>(null);
  const [transacoes, setTransacoes] = useState<any[]>([]);
  const [despesas, setDespesas] = useState<any[]>([]);
  const [isEmitting, setIsEmitting] = useState(false);

  const [newReceita, setNewReceita] = useState({ aluno: '', plano: 'Aula avulsa', valor: '', data: '', metodo: 'Pix' });
  const [newDespesa, setNewDespesa] = useState({ category: 'aluguel', desc: '', amount: '', date: '', method: 'Pix' });
  const [comprovanteFile, setComprovanteFile] = useState<File | null>(null);

  // Carregar dados iniciais (simulando persistência)
  useEffect(() => {
    const localReceitas = localStorage.getItem('@escola-surf:receitas');
    const localDespesas = localStorage.getItem('@escola-surf:despesas');

    if (localReceitas) {
      setTransacoes(JSON.parse(localReceitas));
    } else {
      setTransacoes([
        { id: 1, date: '10/05/2026', name: 'João Silva', plan: 'Aula avulsa', amount: 'R$ 130,00', method: 'Pix', img: 'https://i.pravatar.cc/150?img=11', nfStatus: 'pendente', refundStatus: 'nenhum' },
        { id: 2, date: '08/05/2026', name: 'Maria Santos', plan: 'Pacote 5', amount: 'R$ 550,00', method: 'Cartão', img: 'https://i.pravatar.cc/150?img=9', nfStatus: 'emitida', refundStatus: 'reembolsado' },
        { id: 3, date: '05/05/2026', name: 'Pedro Lima', plan: 'Pacote 10', amount: 'R$ 1.000,00', method: 'Cartão', img: 'https://i.pravatar.cc/150?img=60', nfStatus: 'pendente', refundStatus: 'nenhum' },
      ]);
    }

    if (localDespesas) {
      setDespesas(JSON.parse(localDespesas));
    } else {
      setDespesas([
        { id: 1, date: '04/05/2026', category: 'Aluguel', desc: 'Aluguel Espaço', amount: 'R$ 2.500,00', comp: true, method: 'Pix' },
        { id: 2, date: '02/05/2026', category: 'Material', desc: 'Compra de Parafinas', amount: 'R$ 150,00', comp: true, method: 'Cartão' },
        { id: 3, date: '01/05/2026', category: 'Marketing', desc: 'Anúncios Instagram', amount: 'R$ 600,00', comp: false, method: 'Boleto' },
      ]);
    }
  }, []);

  useEffect(() => {
    if (transacoes.length > 0) {
      localStorage.setItem('@escola-surf:receitas', JSON.stringify(transacoes));
    }
  }, [transacoes]);

  useEffect(() => {
    if (despesas.length > 0) {
      localStorage.setItem('@escola-surf:despesas', JSON.stringify(despesas));
    }
  }, [despesas]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ concluidas: true, pendentes: true, pix: false });

  const isDateInPeriod = (dateStr: string, currentPeriod: string) => {
    const parts = dateStr.split('/');
    if (parts.length !== 3) return true;
    const monthMatch: Record<string, string> = {
        '01': 'janeiro', '02': 'fevereiro', '03': 'marco', '04': 'abril',
        '05': 'maio', '06': 'junho', '07': 'julho', '08': 'agosto',
        '09': 'setembro', '10': 'outubro', '11': 'novembro', '12': 'dezembro'
    };
    const expectedPeriod = `${monthMatch[parts[1]]}-${parts[2]}`;
    return currentPeriod === expectedPeriod;
  };

  const periodTransacoes = transacoes.filter(t => isDateInPeriod(t.date, periodo));
  const periodDespesas = despesas.filter(d => isDateInPeriod(d.date, periodo));

  // Computed Stats based on actual data
  const totalReceitas = periodTransacoes.filter(t => t.refundStatus !== 'reembolsado').reduce((acc, curr) => {
    return acc + parseFloat(curr.amount.replace('R$ ', '').replace(/\./g, '').replace(',', '.'));
  }, 0);
  
  const totalDespesas = periodDespesas.reduce((acc, curr) => {
    return acc + parseFloat(curr.amount.replace('R$ ', '').replace(/\./g, '').replace(',', '.'));
  }, 0);

  const lucroLiquido = totalReceitas - totalDespesas;
  
  const computedStats = [
    { id: 's1', label: 'Receita Total', value: `R$ ${totalReceitas.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`, change: '+15%', positive: true },
    { id: 's2', label: 'Receita Recorrente', value: `R$ ${(totalReceitas * 0.8).toLocaleString('pt-BR', {minimumFractionDigits: 2})}`, change: '+8%', positive: true },
    { id: 's3', label: 'Despesas Gerais', value: `R$ ${totalDespesas.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`, change: '-2%', positive: false },
    { id: 's4', label: 'Lucro Líquido', value: `R$ ${lucroLiquido.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`, change: '+18%', positive: lucroLiquido >= 0 },
  ];

  const [isStatDetailsModalOpen, setIsStatDetailsModalOpen] = useState(false);
  const [selectedStatDetails, setSelectedStatDetails] = useState<any>(null);
  const [statModalView, setStatModalView] = useState<'default' | 'tx_detail' | 'student_history'>('default');
  const [statModalSelectedTx, setStatModalSelectedTx] = useState<any>(null);
  const [statModalStudent, setStatModalStudent] = useState<string>('');

  const [isRefunding, setIsRefunding] = useState(false);

  const filteredTransacoes = periodTransacoes.filter(tx => {
    if (searchTerm && !tx.name.toLowerCase().includes(searchTerm.toLowerCase()) && !tx.plan.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (filters.pix && tx.method.toLowerCase() !== 'pix') return false;
    
    const isPendente = tx.nfStatus === 'pendente';
    const isConcluida = tx.nfStatus === 'emitida' || tx.nfStatus === 'concluida';
    
    if (!filters.concluidas && isConcluida) return false;
    if (!filters.pendentes && isPendente) return false;
    
    return true;
  });

  const handleSalvarReceita = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReceita.aluno && newReceita.valor && newReceita.data) {
      const dataFormatada = new Date(newReceita.data).toISOString().split('T')[0] === newReceita.data 
        ? new Date(newReceita.data).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) 
        : newReceita.data; // assume it's already formatted if not valid ISO

      const formattedAmount = `R$ ${parseFloat(newReceita.valor).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits:2})}`;
      
      if (editingTxId) {
        setTransacoes(transacoes.map(t => t.id === editingTxId ? {
          ...t,
          date: dataFormatada,
          name: newReceita.aluno,
          plan: newReceita.plano,
          amount: formattedAmount,
          method: newReceita.metodo
        } : t));
        showToast('Receita atualizada com sucesso!');
      } else {
        setTransacoes([
          {
            id: Date.now(),
            date: dataFormatada,
            name: newReceita.aluno,
            plan: newReceita.plano,
            amount: formattedAmount,
            method: newReceita.metodo,
            img: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
            nfStatus: 'pendente',
            refundStatus: 'nenhum'
          },
          ...transacoes
        ]);
        showToast('Receita adicionada com sucesso!');
      }
      setNewReceita({ aluno: '', plano: 'Aula avulsa', valor: '', data: '', metodo: 'Pix' });
      setIsModalReceitaOpen(false);
      setEditingTxId(null);
    } else {
      showToast('Preencha os campos obrigatórios', 'error');
    }
  };

  const openEditReceita = (tx: any) => {
    setEditingTxId(tx.id);
    // converte '10/05/2026' para '2026-05-10'
    const dateParts = tx.date.split('/');
    const dateForInput = dateParts.length === 3 ? `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}` : '';
    setNewReceita({
      aluno: tx.name,
      plano: tx.plan,
      valor: tx.amount.replace('R$ ', '').replace('.', '').replace(',', '.'),
      data: dateForInput,
      metodo: tx.method
    });
    setIsModalReceitaOpen(true);
  };

  const handleSalvarDespesa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newDespesa.desc && newDespesa.amount && newDespesa.date) {
      const catObj = categorias.find(c => c.id === newDespesa.category);
      const dataFormatada = new Date(newDespesa.date).toISOString().split('T')[0] === newDespesa.date 
        ? new Date(newDespesa.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) 
        : newDespesa.date;

      const formattedAmount = `R$ ${parseFloat(newDespesa.amount).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits:2})}`;
      
      let dataUrl = editingDespesaId ? (despesas.find(d => d.id === editingDespesaId)?.comprovanteUrl) : undefined;
      
      if (comprovanteFile) {
        dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(comprovanteFile);
        });
      }

      if (editingDespesaId) {
        setDespesas(despesas.map(d => d.id === editingDespesaId ? {
          ...d,
          date: dataFormatada,
          category: catObj ? catObj.label : 'Outros',
          desc: newDespesa.desc,
          amount: formattedAmount,
          method: newDespesa.method,
          ...(comprovanteFile ? { comp: true, comprovanteUrl: dataUrl } : {})
        } : d));
        showToast('Despesa atualizada com sucesso!');
      } else {
        setDespesas([
          {
            id: Date.now(),
            date: dataFormatada,
            category: catObj ? catObj.label : 'Outros',
            desc: newDespesa.desc,
            amount: formattedAmount,
            comp: comprovanteFile !== null,
            comprovanteUrl: dataUrl,
            method: newDespesa.method
          },
          ...despesas
        ]);
        showToast('Despesa registrada com sucesso!');
      }
      setNewDespesa({ category: 'aluguel', desc: '', amount: '', date: '', method: 'Pix' });
      setComprovanteFile(null);
      setIsModalDespesaOpen(false);
      setEditingDespesaId(null);
    } else {
      showToast('Preencha os campos obrigatórios', 'error');
    }
  };

  const openEditDespesa = (despesa: any) => {
    setEditingDespesaId(despesa.id);
    const catId = categorias.find(c => c.label === despesa.category)?.id || 'outros';
    const dateParts = despesa.date.split('/');
    const dateForInput = dateParts.length === 3 ? `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}` : '';
    setNewDespesa({
      category: catId,
      desc: despesa.desc,
      amount: despesa.amount.replace('R$ ', '').replace('.', '').replace(',', '.'),
      date: dateForInput,
      method: despesa.method || 'Pix'
    });
    setIsModalDespesaOpen(true);
  };

  const [categorias, setCategorias] = useState([
    { id: 'aluguel', label: 'Aluguel' },
    { id: 'material', label: 'Material' },
    { id: 'equipamento', label: 'Equipamento' },
    { id: 'salario', label: 'Salário/Pró-labore' },
    { id: 'marketing', label: 'Marketing' },
    { id: 'outros', label: 'Outros' },
  ]);
  const [isGerenciarCategoriasOpen, setIsGerenciarCategoriasOpen] = useState(false);
  const [novaCategoria, setNovaCategoria] = useState('');

  const handleEmitirNF = () => {
    if (!txForAction) return;
    setIsEmitting(true);
    // Simula tempo de requisição à API do Gov
    setTimeout(() => {
        setTransacoes(prev => prev.map(tx => tx.id === txForAction.id ? { ...tx, nfStatus: 'emitida' } : tx));
        setIsEmitting(false);
        setIsModalNFOpen(false);
        setSelectedTx({ ...txForAction, nfStatus: 'emitida' });
        showToast('Nota fiscal emitida com sucesso!');
    }, 1500);
  };

  const handleSolicitarReembolso = () => {
    if (!txForAction) return;
    setIsRefunding(true);
    setTimeout(() => {
        setTransacoes(prev => prev.map(tx => tx.id === txForAction.id ? { ...tx, refundStatus: 'reembolsado' } : tx));
        setIsRefunding(false);
        setIsModalReembolsoOpen(false);
        if (selectedTx) {
            setSelectedTx({ ...txForAction, refundStatus: 'reembolsado' });
        }
        showToast('Processamento de reembolso iniciado.', 'success');
    }, 1500);
  };

  return (
    <div className="flex flex-col w-full min-h-full pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Financeiro</h1>
          <p className="text-sm text-zinc-500 mt-1">Gerencie receitas, despesas e movimentações financeiras da escola</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3">
            <select 
              value={periodo} 
              onChange={(e) => setPeriodo(e.target.value)}
              className="bg-[#141416] border border-[#27272A] text-white px-4 py-2 rounded-xl text-sm font-medium focus:outline-none focus:border-[#4f4f5a] cursor-pointer"
            >
              <option value="maio-2026">Maio 2026</option>
              <option value="abril-2026">Abril 2026</option>
              <option value="marco-2026">Março 2026</option>
              <option value="semestre-1-2026">1º Semestre 2026</option>
              <option value="ano-2026">Ano 2026</option>
            </select>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsModalReceitaOpen(true)}
                className="bg-[#FFDE21] hover:bg-[#FFDE21]/90 text-black px-4 py-2 rounded-full text-sm font-semibold transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Nova Receita
              </button>
              <button 
                onClick={() => setIsModalDespesaOpen(true)}
                className="bg-[#1C1C1F] hover:bg-[#27272A] border border-[#27272A] text-white px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Nova Despesa
              </button>
              <button 
                onClick={() => setIsModalSettingsOpen(true)}
                className="w-10 h-10 rounded-full bg-[#1C1C1F] hover:bg-[#27272A] transition-colors shadow-sm flex items-center justify-center border border-[#27272A]"
              >
                 <Settings className="w-4 h-4 text-zinc-400" />
              </button>
            </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 relative">
        {computedStats.map((stat: any, i: number) => (
          <div key={i} className="bg-[#1C1C1F]/50 border border-[#27272A] p-5 rounded-3xl flex flex-col justify-between h-[120px] relative">
            <div className="flex justify-between items-start">
              <span className="text-sm text-zinc-400">{stat.label}</span>
              <div className="relative">
                <button 
                  onClick={() => setIsTooltipOpen(isTooltipOpen === stat.id ? null : stat.id)} 
                  onBlur={() => setTimeout(() => setIsTooltipOpen(null), 150)}
                  className="text-zinc-500 hover:text-zinc-300"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                {isTooltipOpen === stat.id && (
                  <div className="absolute top-full right-0 mt-1 w-40 bg-[#141416] border border-[#27272A] rounded-xl shadow-xl overflow-hidden z-20 animate-in slide-in-from-top-2 fade-in duration-150">
                    <button 
                      onMouseDown={(e) => {
                         e.preventDefault();
                         setSelectedStatDetails(stat);
                         setIsStatDetailsModalOpen(true);
                         setIsTooltipOpen(null);
                      }} 
                      className="w-full text-left px-4 py-2 text-xs text-white hover:bg-zinc-800 transition-colors"
                    >
                      Exibir detalhes
                    </button>
                    <button className="w-full text-left px-4 py-2 text-xs text-white hover:bg-zinc-800 transition-colors">Exportar dados</button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1 mt-2">
              <span className="text-2xl font-semibold text-white">{stat.value}</span>
              <div className="flex items-center gap-1">
                 {stat.change && (stat.positive ? <TrendingUp className="w-3 h-3 text-[#FFDE21]" /> : <TrendingDown className="w-3 h-3 text-red-500" />)}
                 <span className={`text-[11px] font-medium leading-none ${stat.positive ? 'text-[#FFDE21]' : 'text-red-500'}`}>
                   {stat.change}
                 </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 mb-4">
        {/* Histórico / Transações */}
        <div className="bg-[#1C1C1F]/50 border border-[#27272A] p-6 rounded-[32px]">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <h2 className="text-base font-semibold text-white">Transações (Receitas)</h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Pesquisar transação..." 
                  className="bg-[#141416] border border-[#27272A] rounded-full pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#4f4f5a] w-full md:w-48 transition-colors"
                />
              </div>
              <div className="relative">
                <button 
                  onClick={() => setIsTooltipOpen(isTooltipOpen === 'filter' ? null : 'filter')}
                  className="w-8 h-8 rounded-full bg-[#1C1C1F] border border-[#27272A] flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <Filter className="w-4 h-4" />
                </button>
                {isTooltipOpen === 'filter' && (
                  <div className="absolute top-full right-0 mt-1 w-48 bg-[#141416] border border-[#27272A] rounded-xl shadow-xl overflow-hidden z-20 animate-in slide-in-from-top-2 fade-in duration-150 p-2 flex flex-col gap-1">
                    <label className="flex items-center gap-2 p-2 hover:bg-zinc-800 rounded-lg cursor-pointer transition-colors">
                      <input type="checkbox" className="accent-[#FFDE21]" checked={filters.concluidas} onChange={(e) => setFilters(f => ({ ...f, concluidas: e.target.checked }))} /> <span className="text-xs text-white">Notas Emitidas/Concuídas</span>
                    </label>
                    <label className="flex items-center gap-2 p-2 hover:bg-zinc-800 rounded-lg cursor-pointer transition-colors">
                      <input type="checkbox" className="accent-[#FFDE21]" checked={filters.pendentes} onChange={(e) => setFilters(f => ({ ...f, pendentes: e.target.checked }))} /> <span className="text-xs text-white">Notas Pendentes</span>
                    </label>
                    <div className="h-px w-full bg-[#27272A] my-1"></div>
                    <label className="flex items-center gap-2 p-2 hover:bg-zinc-800 rounded-lg cursor-pointer transition-colors">
                      <input type="checkbox" className="accent-[#FFDE21]" checked={filters.pix} onChange={(e) => setFilters(f => ({ ...f, pix: e.target.checked }))} /> <span className="text-xs text-white">Somente Pix</span>
                    </label>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 overflow-x-auto hide-scrollbar">
            <div className="min-w-[700px]">
                {/* Table Header */}
                <div className="flex items-center py-2 px-2 text-xs font-medium text-zinc-500 mb-2">
                    <div className="w-[15%]">Data</div>
                    <div className="w-[25%]">Aluno</div>
                    <div className="w-[20%]">Plano/Pacote</div>
                    <div className="w-[15%] font-semibold">Valor</div>
                    <div className="w-[15%]">Método</div>
                    <div className="w-[10%] text-right pr-2">Ações</div>
                </div>

              {filteredTransacoes.map((tx, i) => (
                <div key={i} className="flex items-center py-3 border-b border-[#27272A]/50 last:border-0 hover:bg-[#141416]/50 rounded-xl px-2 transition-colors -mx-2">
                  <div className="w-[15%] text-[11px] text-zinc-500">{tx.date}</div>
                  <div className="flex items-center gap-3 w-[25%]">
                    <div className="w-7 h-7 rounded-full bg-zinc-800 overflow-hidden shrink-0">
                      <Image src={tx.img} alt={tx.name} width={28} height={28} className="object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <span className="text-sm font-semibold text-white truncate">{tx.name}</span>
                  </div>
                  <div className="w-[20%] text-xs text-zinc-400">{tx.plan}</div>
                  <div className="w-[15%] text-sm font-bold text-[#FFDE21]">{tx.amount}</div>
                  <div className="w-[15%] text-xs text-zinc-400">{tx.method}</div>
                  <div className="w-[10%] flex justify-end gap-2">
                      <button onClick={() => setSelectedTx(tx)} className="text-zinc-500 hover:text-white transition-colors" title="Ver Detalhes"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => openEditReceita(tx)} className="text-zinc-500 hover:text-white transition-colors" title="Editar"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => { setTransacoes(transacoes.filter(t => t.id !== tx.id)); showToast('Receita removida.', 'success'); }} className="text-zinc-500 hover:text-red-500 transition-colors" title="Excluir"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

       {/* Despesas & Reembolsos */}
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
           {/* Despesas */}
           <div className="bg-[#1C1C1F]/50 border border-[#27272A] p-6 rounded-[32px] flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-semibold text-white">Despesas</h2>
                <button 
                  onClick={() => setIsModalDespesaOpen(true)}
                  className="flex items-center gap-2 bg-[#27272A] hover:bg-[#3f3f46] text-white px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                >
                    <Plus className="w-3 h-3" /> Adicionar
                </button>
              </div>

               <div className="flex flex-col gap-2 overflow-x-auto hide-scrollbar flex-1">
                 <div className="min-w-[500px]">
                    <div className="flex items-center py-2 px-2 text-xs font-medium text-zinc-500 mb-2">
                        <div className="w-[15%]">Data</div>
                        <div className="w-[25%]">Categoria</div>
                        <div className="w-[25%]">Descrição</div>
                        <div className="w-[15%] font-semibold">Valor</div>
                        <div className="w-[10%]">Comp.</div>
                        <div className="w-[10%] text-right">Ações</div>
                    </div>

                    {[
                        ...periodDespesas
                    ].map((item, idx) => (
                        <div key={item.id || idx} className="flex items-center py-3 border-b border-[#27272A]/50 last:border-0 hover:bg-[#141416]/50 rounded-xl px-2 transition-colors -mx-2">
                            <div className="w-[15%] text-[11px] text-zinc-400">{item.date}</div>
                            <div className="w-[25%]">
                                <span className="inline-flex px-2 py-1 rounded bg-[#27272A] text-zinc-300 text-[10px] font-medium border border-[#3f3f46]">
                                    {item.category}
                                </span>
                            </div>
                            <div className="w-[25%] text-xs text-zinc-300 truncate pr-2">{item.desc}</div>
                            <div className="w-[15%] text-xs font-bold text-white">{item.amount}</div>
                            <div className="w-[10%]">
                                <button onClick={() => setViewingReceipt(item)} className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white transition-colors">
                                    <Paperclip className="w-3 h-3" /> Ver
                                </button>
                            </div>
                            <div className="w-[10%] flex justify-end gap-2 text-zinc-500">
                                <button onClick={() => openEditDespesa(item)} className="hover:text-white transition-colors" title="Editar"><Edit2 className="w-3 h-3" /></button>
                                <button onClick={() => { setDespesas(despesas.filter(d => d.id !== item.id)); showToast('Despesa removida.', 'success'); }} className="hover:text-red-500 transition-colors"><Trash2 className="w-3 h-3" /></button>
                            </div>
                        </div>
                    ))}
                 </div>
               </div>
           </div>

           {/* Reembolso */}
           <div className="bg-[#1C1C1F]/50 border border-[#27272A] p-6 rounded-[32px] flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-semibold text-white">Histórico de Reembolsos</h2>
                <button 
                  onClick={() => { setTxForAction(null); setIsModalReembolsoOpen(true); }}
                  className="flex items-center gap-2 bg-[#27272A] hover:bg-[#3f3f46] text-white px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                >
                    <Plus className="w-3 h-3" /> Solicitar
                </button>
              </div>

               <div className="flex flex-col gap-2 overflow-x-auto hide-scrollbar flex-1">
                 <div className="min-w-[450px]">
                    <div className="flex items-center py-2 px-2 text-xs font-medium text-zinc-500 mb-2">
                        <div className="w-[15%]">Data</div>
                        <div className="w-[25%]">Aluno</div>
                        <div className="w-[15%]">Valor</div>
                        <div className="w-[25%]">Status</div>
                        <div className="w-[20%] text-right">Ação</div>
                    </div>

                    {[
                      ...periodTransacoes.filter(t => t.refundStatus === 'reembolsado'),
                    ].map((item, idx) => (
                        <div key={idx} className="flex items-center py-3 border-b border-[#27272A]/50 last:border-0 hover:bg-[#141416]/50 rounded-xl px-2 transition-colors -mx-2">
                            <div className="w-[15%] text-[11px] text-zinc-400">{item.date}</div>
                            <div className="w-[25%] text-xs font-semibold text-white truncate pr-2">{item.name}</div>
                            <div className="w-[15%] text-xs font-bold text-zinc-300">{item.amount}</div>
                            <div className="w-[25%] flex items-center">
                                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">
                                   <CheckCircle className="w-3 h-3" /> Concluído
                                </span>
                            </div>
                            <div className="w-[20%] flex justify-end">
                              <button onClick={() => setSelectedTx(item)} className="text-xs font-medium text-[#FFDE21] hover:text-[#FFDE21]/80">Detalhes</button>
                            </div>
                        </div>
                    ))}
                 </div>
               </div>
           </div>
       </div>

       {/* Relatórios Rodapé */}
       <div className="bg-[#1C1C1F]/50 border border-[#27272A] p-6 rounded-[32px] flex flex-col sm:flex-row items-center justify-between gap-4">
           <div className="flex flex-col">
              <h2 className="text-sm font-semibold text-white">Relatórios Financeiros</h2>
              <p className="text-xs text-zinc-500 mt-1">Exporte dados para sua contabilidade.</p>
           </div>

           <div className="flex flex-wrap items-center gap-3">
              <div className="hidden md:flex bg-zinc-800/50 border border-zinc-700/50 text-zinc-300 px-3 py-1.5 rounded-full text-[11px] font-medium items-center gap-2 mr-2">
                📄 Em breve: emissão de nota fiscal
              </div>
              <button className="flex items-center gap-2 bg-[#141416] hover:bg-[#27272A] border border-[#27272A] text-white px-4 py-2 rounded-xl text-xs font-medium transition-colors">
                 <FileText className="w-3.5 h-3.5 text-zinc-400" /> Histórico de reembolsos
              </button>
              <button onClick={() => setIsModalDREOpen(true)} className="flex items-center gap-2 bg-[#141416] hover:bg-[#27272A] border border-[#27272A] text-white px-4 py-2 rounded-xl text-xs font-medium transition-colors">
                 <FileText className="w-3.5 h-3.5 text-zinc-400" /> Relatório mensal (DRE)
              </button>
              <button className="flex items-center gap-2 bg-white hover:bg-zinc-200 text-black px-4 py-2 rounded-xl text-xs font-semibold transition-colors">
                 <Download className="w-3.5 h-3.5" /> Exportar extrato (CSV)
              </button>
           </div>
       </div>

      {/* MODAL: CONFIGURAÇÕES E INTEGRAÇÕES */}
      {isModalSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setIsModalSettingsOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <h2 className="text-xl font-semibold text-white mb-2">Integrações de Pagamento</h2>
            <p className="text-sm text-zinc-400 mb-6">Conecte sua conta com serviços de pagamento.</p>
            
            <div className="flex flex-col gap-4">
              <div className="bg-[#141416] p-4 rounded-2xl border border-[#27272A] flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-white">Gateway de Pagamento</span>
                    <span className="text-xs text-zinc-500">Stripe / Pagar.me</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500">CONECTADO</span>
                </div>
              </div>

              <div className="bg-[#141416] p-4 rounded-2xl border border-[#27272A] flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-white">API de Pagamento</span>
                    <span className="text-xs text-zinc-500">Geração de links</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-500">OPERACIONAL</span>
                </div>
              </div>

              <div className="bg-[#141416] p-4 rounded-2xl border border-[#27272A] flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-white">Cartão de Crédito</span>
                    <span className="text-xs text-zinc-500">Para clientes internacionais</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFDE21]/10 text-[#FFDE21]">ATIVADO</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setIsModalSettingsOpen(false)}
                className="bg-white text-black px-4 py-2 rounded-full text-sm font-semibold hover:bg-zinc-200 transition-colors"
              >
                Concluído
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVA RECEITA */}
      {isModalReceitaOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setIsModalReceitaOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <h2 className="text-xl font-semibold text-white mb-2">{editingTxId ? "Atualizar Receita" : "Nova Receita"}</h2>
            <p className="text-sm text-zinc-400 mb-6">{editingTxId ? "Modifique os dados da receita." : "Registre uma nova entrada financeira no sistema."}</p>
            
            <form className="flex flex-col gap-4" onSubmit={handleSalvarReceita}>
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Aluno (Nome)</label>
                    <input type="text" placeholder="Nome do aluno" required value={newReceita.aluno} onChange={e => setNewReceita({...newReceita, aluno: e.target.value})} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Valor (R$)</label>
                        <input type="number" step="0.01" required value={newReceita.valor} onChange={e => setNewReceita({...newReceita, valor: e.target.value})} placeholder="0.00" className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Data da transação</label>
                        <input type="date" required value={newReceita.data} onChange={e => setNewReceita({...newReceita, data: e.target.value})} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" style={{ colorScheme: 'dark' }} />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Plano/Pacote</label>
                        <select value={newReceita.plano} onChange={e => setNewReceita({...newReceita, plano: e.target.value})} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full">
                            <option value="Aula avulsa">Aula avulsa</option>
                            <option value="Pacote 5">Pacote 5</option>
                            <option value="Pacote 10">Pacote 10</option>
                        </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Pagamento</label>
                        <select value={newReceita.metodo} onChange={e => setNewReceita({...newReceita, metodo: e.target.value})} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full">
                            <option value="Pix">Pix</option>
                            <option value="Cartão">Cartão</option>
                            <option value="Dinheiro">Dinheiro</option>
                            <option value="Transferência">Transferência</option>
                        </select>
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Observação (opcional)</label>
                    <textarea placeholder="Detalhes adicionais..." rows={2} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full resize-none"></textarea>
                </div>

                <div className="mt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsModalReceitaOpen(false)} className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors">Cancelar</button>
                    <button type="submit" className="bg-[#FFDE21] hover:bg-[#FFDE21]/90 text-black px-5 py-2 rounded-full text-sm font-semibold transition-colors">{editingTxId ? "Atualizar" : "Registrar"}</button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NOVA DESPESA */}
      {isModalDespesaOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setIsModalDespesaOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <h2 className="text-xl font-semibold text-white mb-2">{editingDespesaId ? "Atualizar Despesa" : "Nova Despesa"}</h2>
            <p className="text-sm text-zinc-400 mb-6">{editingDespesaId ? "Modifique os dados da despesa." : "Registre uma saída financeira do caixa."}</p>
            
            <form className="flex flex-col gap-4" onSubmit={handleSalvarDespesa}>
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-zinc-300">Categoria</label>
                        <button type="button" onClick={() => setIsGerenciarCategoriasOpen(true)} className="text-[11px] text-zinc-400 hover:text-white transition-colors">Gerenciar Categorias</button>
                    </div>
                    <select required value={newDespesa.category} onChange={e => setNewDespesa({...newDespesa, category: e.target.value})} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full">
                        {categorias.map(c => (
                            <option key={c.id} value={c.id}>{c.label}</option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Descrição</label>
                    <input type="text" required value={newDespesa.desc} onChange={e => setNewDespesa({...newDespesa, desc: e.target.value})} placeholder="Ex: Compra de pranchas" className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Valor (R$)</label>
                        <input type="number" step="0.01" required value={newDespesa.amount} onChange={e => setNewDespesa({...newDespesa, amount: e.target.value})} placeholder="0.00" className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Data</label>
                        <input type="date" required value={newDespesa.date} onChange={e => setNewDespesa({...newDespesa, date: e.target.value})} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" style={{ colorScheme: 'dark' }} />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Forma de Pagamento</label>
                    <select required value={newDespesa.method} onChange={e => setNewDespesa({...newDespesa, method: e.target.value})} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full">
                        <option value="Pix">Pix</option>
                        <option value="Cartão">Cartão</option>
                        <option value="Dinheiro">Dinheiro</option>
                        <option value="Transferência">Transferência</option>
                    </select>
                </div>

                <label className="flex flex-col gap-1.5 border border-dashed border-[#27272A] p-4 rounded-xl items-center justify-center bg-[#141416]/50 hover:bg-[#141416] transition-colors cursor-pointer mt-2 relative">
                    <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => setComprovanteFile(e.target.files?.[0] || null)} />
                    {comprovanteFile ? (
                        <>
                            <div className="flex items-center gap-2 text-sm text-[#FFDE21]">
                                <Paperclip className="w-4 h-4" />
                                <span className="truncate max-w-[200px] font-medium">{comprovanteFile.name}</span>
                            </div>
                            <button 
                                type="button" 
                                onClick={(e) => { e.preventDefault(); setComprovanteFile(null); }}
                                className="absolute top-2 right-2 p-1 text-zinc-500 hover:text-red-500 transition-colors bg-[#1C1C1F] rounded-full border border-[#27272A]"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </>
                    ) : (
                        <>
                            <Paperclip className="w-5 h-5 text-zinc-500 mb-1" />
                            <span className="text-xs text-zinc-400 hover:text-zinc-300">Anexar comprovante (opcional)</span>
                        </>
                    )}
                </label>

                <div className="mt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsModalDespesaOpen(false)} className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors">Cancelar</button>
                    <button type="submit" className="bg-white hover:bg-zinc-200 text-black px-5 py-2 rounded-full text-sm font-semibold transition-colors">{editingDespesaId ? "Atualizar" : "Registrar"}</button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NOVO REEMBOLSO */}
      {isModalReembolsoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setIsModalReembolsoOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <h2 className="text-xl font-semibold text-white mb-2">Solicitar Reembolso</h2>
            <p className="text-sm text-zinc-400 mb-6">Registre e gerencie as devoluções.</p>
            
            <form className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Aluno</label>
                    <select defaultValue={txForAction ? txForAction.id.toString() : ""} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full">
                        <option value="">Buscar aluno...</option>
                        {transacoes.filter(t => t.refundStatus !== 'reembolsado').map(t => (
                            <option key={t.id} value={t.id}>{t.name} (Pago: {t.amount})</option>
                        ))}
                    </select>
                </div>
                
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Valor a reembolsar (R$)</label>
                    <input type="number" defaultValue={txForAction ? txForAction.amount.replace('R$ ', '').replace(',', '.') : ""} placeholder="0.00" className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Motivo do Reembolso</label>
                    <input type="text" placeholder="Ex: Desistência" className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                </div>

                <div className="bg-[#141416] p-3 rounded-xl border border-[#27272A] mt-2">
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                        O reembolso será processado automaticamente via <strong className="text-zinc-200">API do Mercado Pago</strong> para a forma de pagamento original ({txForAction ? txForAction.method : 'Pix/Cartão'}).
                    </p>
                </div>

                <div className="mt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsModalReembolsoOpen(false)} className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors" disabled={isRefunding}>Cancelar</button>
                    <button type="button" onClick={handleSolicitarReembolso} disabled={isRefunding} className="bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 disabled:opacity-50 px-5 py-2 rounded-full text-sm font-semibold transition-colors">
                        {isRefunding ? 'Processando...' : 'Confirmar'}
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES DA TRANSAÇÃO */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-lg shadow-2xl relative">
            <button 
              onClick={() => setSelectedTx(null)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <h2 className="text-xl font-semibold text-white mb-6">Detalhes da Transação</h2>
            
            {/* Resumo */}
            <div className="flex items-center gap-4 mb-6 bg-[#141416] p-4 rounded-2xl border border-[#27272A]">
               <div className="w-12 h-12 rounded-full overflow-hidden bg-zinc-800 shrink-0">
                  <Image src={selectedTx.img} alt={selectedTx.name} width={48} height={48} className="object-cover" referrerPolicy="no-referrer" />
               </div>
               <div>
                  <h3 className="text-white font-medium">{selectedTx.name}</h3>
                  <p className="text-xs text-zinc-400">{selectedTx.plan} • {selectedTx.date}</p>
               </div>
               <div className="ml-auto text-right">
                  <span className="block text-lg font-bold text-[#FFDE21]">{selectedTx.amount}</span>
                  <span className="text-[11px] font-medium text-zinc-500 uppercase">{selectedTx.method}</span>
               </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
               {/* Nota Fiscal Section */}
                <div className="bg-[#141416] border border-[#27272A] p-5 rounded-2xl flex flex-col justify-between">
                   <div>
                     <h4 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
                       <Receipt className="w-4 h-4 text-zinc-400"/> Nota Fiscal
                     </h4>
                     <p className="text-xs text-zinc-500 mb-4 h-8">Emissão de NFS-e vinculada a este pagamento.</p>
                   </div>
                   
                  {selectedTx.nfStatus === 'emitida' ? (
                     <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl flex flex-col items-center justify-center text-center gap-2">
                       <div className="flex items-center gap-1.5 text-emerald-500 text-xs font-bold">
                         <CheckCircle className="w-3.5 h-3.5" /> NF Emitida
                       </div>
                       <button className="text-emerald-500 hover:text-emerald-400 text-xs font-semibold underline">Download PDF</button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                       <div className="flex items-center gap-2 justify-center">
                         <div className="w-2 h-2 rounded-full bg-zinc-500"></div>
                         <span className="text-xs font-medium text-zinc-400">Pendente</span>
                       </div>
                       <button 
                         onClick={() => { setTxForAction(selectedTx); setSelectedTx(null); setIsModalNFOpen(true); }} 
                         className="bg-white hover:bg-zinc-200 text-black w-full py-2 rounded-xl text-xs font-semibold transition-colors"
                       >
                         Emitir Nota
                       </button>
                    </div>
                  )}
                </div>

                {/* Reembolso Section */}
                <div className="bg-[#141416] border border-[#27272A] p-5 rounded-2xl flex flex-col justify-between">
                   <div>
                     <h4 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
                       <Reply className="w-4 h-4 text-zinc-400"/> Reembolso
                     </h4>
                     <p className="text-xs text-zinc-500 mb-4 h-8">Devolva o valor integral ou saldo parcial.</p>
                   </div>
                  {selectedTx.refundStatus === 'reembolsado' ? (
                     <div className="bg-zinc-800/50 border border-[#27272A] p-3 rounded-xl flex flex-col items-center justify-center text-center gap-2">
                       <div className="flex items-center gap-1.5 text-zinc-300 text-xs font-bold">
                         <CheckCircle className="w-3.5 h-3.5 text-zinc-400" /> Já Reembolsado
                       </div>
                       <span className="text-zinc-500 text-xs font-medium">Estorno concluído.</span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                       <div className="flex items-center gap-2 justify-center">
                         <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                         <span className="text-xs font-medium text-emerald-500">Elegível</span>
                       </div>
                       <button 
                         onClick={() => { setTxForAction(selectedTx); setSelectedTx(null); setIsModalReembolsoOpen(true); }}
                         className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 w-full py-2 rounded-xl text-xs font-semibold transition-colors"
                       >
                         Solicitar Reembolso
                       </button>
                    </div>
                  )}
                </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL: EMITIR NF */}
      {isModalNFOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setIsModalNFOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <h2 className="text-xl font-semibold text-white mb-2">Emitir Nota Fiscal (NFS-e)</h2>
            <p className="text-sm text-zinc-400 mb-6">Preencha os dados do cliente para a nota.</p>
            
            <form className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Serviço Prestado</label>
                    <input type="text" defaultValue={txForAction ? `Aulas de Surf (${txForAction.plan})` : "Aulas de Surf (Pacote)"} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-zinc-500 focus:outline-none w-full" readOnly />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Valor da Nota (R$)</label>
                    <input type="text" defaultValue={txForAction ? txForAction.amount.replace('R$ ', '') : "130,00"} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                </div>
                
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">CPF / CNPJ do Tomador</label>
                    <input type="text" placeholder="000.000.000-00" defaultValue={txForAction ? "123.456.789-00" : ""} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Email para envio (opcional)</label>
                    <input type="email" placeholder="aluno@email.com" defaultValue={txForAction ? `${txForAction.name.toLowerCase().replace(' ', '.')}@email.com` : ""} className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full" />
                </div>

                <div className="mt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsModalNFOpen(false)} className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors" disabled={isEmitting}>Cancelar</button>
                    <button type="button" onClick={handleEmitirNF} disabled={isEmitting} className="bg-white hover:bg-zinc-200 disabled:opacity-50 text-black px-5 py-2 rounded-full text-sm font-semibold transition-colors">
                        {isEmitting ? 'Emitindo...' : 'Confirmar Emissão'}
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALHES DA ESTATÍSTICA */}
      {isStatDetailsModalOpen && selectedStatDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-hidden flex flex-col">
            <button 
              onClick={() => {
                if (statModalView === 'student_history') {
                    setStatModalView('tx_detail');
                } else if (statModalView === 'tx_detail') {
                    setStatModalView('default');
                } else {
                    setIsStatDetailsModalOpen(false);
                    setStatModalView('default');
                }
              }}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-white mb-2">{selectedStatDetails.label}</h2>
                <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-white">{selectedStatDetails.value}</span>
                    <span className={`text-[13px] font-medium px-2 py-1 rounded-full ${selectedStatDetails.positive ? 'bg-[#FFDE21]/10 text-[#FFDE21]' : 'bg-red-500/10 text-red-500'}`}>
                        {selectedStatDetails.change}
                    </span>
                </div>
            </div>
            
            <h3 className="text-sm font-medium text-zinc-400 mb-3 border-b border-[#27272A] pb-2">
                {statModalView === 'student_history' ? `Histórico Completo: ${statModalStudent}` : `Detalhamento para o período (${periodo.replace('-', ' ').toUpperCase()})`}
            </h3>
            
            <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col gap-2 -mx-2 px-2">
                {statModalView === 'default' && (
                  <>
                    {(selectedStatDetails.id === 's1' || selectedStatDetails.id === 's2' || selectedStatDetails.id === 's4') ? 
                      periodTransacoes.map((tx, i) => (
                        <div 
                            key={i} 
                            onClick={() => {
                                setStatModalSelectedTx(tx);
                                setStatModalView('tx_detail');
                            }}
                            className="flex justify-between items-center p-3 bg-[#141416]/50 rounded-xl border border-[#27272A]/50 hover:bg-[#141416] transition-colors cursor-pointer"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-[#27272A]">
                                    <Image src={tx.img} alt={tx.name} width={40} height={40} className="w-full h-full object-cover" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-white">{tx.name}</span>
                                    <span className="text-xs text-zinc-500">{tx.plan} • {tx.date}</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-sm font-medium text-[#FFDE21]">+{tx.amount}</span>
                                <span className="text-xs text-zinc-500">{tx.method}</span>
                            </div>
                        </div>
                      ))
                     : 
                      periodDespesas.map((desp, i) => (
                        <div key={i} className="flex justify-between items-center p-3 bg-[#141416]/50 rounded-xl border border-[#27272A]/50 hover:bg-[#141416] transition-colors cursor-pointer">
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-white">{desp.desc}</span>
                                <span className="text-xs text-zinc-500">{desp.category} • {desp.date}</span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-sm font-medium text-red-500">-{desp.amount}</span>
                                <span className="text-xs text-zinc-500">Fixa</span>
                            </div>
                        </div>
                      ))
                    }
                  </>
                )}

                {statModalView === 'tx_detail' && statModalSelectedTx && (
                    <div className="bg-[#141416] p-6 rounded-2xl border border-[#27272A] flex flex-col gap-6">
                        <div className="flex flex-col items-center justify-center border-b border-[#27272A] pb-6">
                            <div className="w-16 h-16 rounded-full overflow-hidden bg-[#27272A] mb-4">
                                <Image src={statModalSelectedTx.img} alt={statModalSelectedTx.name} width={64} height={64} className="w-full h-full object-cover" />
                            </div>
                            <h3 className="text-lg font-semibold text-white">{statModalSelectedTx.name}</h3>
                            <p className="text-sm text-zinc-400">{statModalSelectedTx.plan}</p>
                            <span className="text-3xl font-bold text-[#FFDE21] mt-3">+{statModalSelectedTx.amount}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-zinc-500 mb-1">Data da Transação</p>
                                <p className="text-sm text-white font-medium">{statModalSelectedTx.date}</p>
                            </div>
                            <div>
                                <p className="text-xs text-zinc-500 mb-1">Método de Pagamento</p>
                                <p className="text-sm text-white font-medium">{statModalSelectedTx.method}</p>
                            </div>
                            <div>
                                <p className="text-xs text-zinc-500 mb-1">Status da NF</p>
                                <p className="text-sm text-white font-medium capitalize">{statModalSelectedTx.nfStatus}</p>
                            </div>
                            <div>
                                <p className="text-xs text-zinc-500 mb-1">Status de Reembolso</p>
                                <p className="text-sm text-white font-medium capitalize">{statModalSelectedTx.refundStatus}</p>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-[#27272A]">
                            <button 
                                onClick={() => {
                                    setStatModalStudent(statModalSelectedTx.name);
                                    setStatModalView('student_history');
                                }}
                                className="w-full py-3 bg-[#1C1C1F] hover:bg-[#27272A] border border-[#27272A] text-white rounded-xl text-sm font-medium transition-colors"
                            >
                                Ver todas as transações deste aluno
                            </button>
                        </div>
                    </div>
                )}

                {statModalView === 'student_history' && (
                    <div className="flex flex-col gap-2">
                        {Array.from({length: 3}).map((_, i) => (
                            <div key={i} className="flex justify-between items-center p-4 bg-[#141416]/50 rounded-xl border border-[#27272A]/50">
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-white">{statModalSelectedTx?.plan}</span>
                                    <span className="text-xs text-zinc-500">Mês {i + 1}/6 • 0{i + 1}/05/2026</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-sm font-medium text-[#FFDE21]">+{statModalSelectedTx?.amount}</span>
                                    <span className="text-xs text-[#FFDE21]/70 bg-[#FFDE21]/10 px-2 py-0.5 rounded-full mt-1">Pago</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            <div className="mt-6 flex justify-end gap-3">
                {statModalView !== 'default' && (
                    <button 
                        type="button" 
                        onClick={() => {
                            if (statModalView === 'student_history') setStatModalView('tx_detail');
                            else setStatModalView('default');
                        }} 
                        className="px-5 py-2 rounded-full text-sm font-medium text-zinc-300 hover:text-white transition-colors"
                    >
                        Voltar
                    </button>
                )}
                <button type="button" onClick={() => {
                    setIsStatDetailsModalOpen(false);
                    setStatModalView('default');
                }} className="bg-[#27272A] hover:bg-[#3f3f46] text-white px-5 py-2 rounded-full text-sm font-medium transition-colors">Fechar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: GERENCIAR CATEGORIAS */}
      {isGerenciarCategoriasOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-sm shadow-2xl relative">
            <button 
              onClick={() => setIsGerenciarCategoriasOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <h2 className="text-xl font-semibold text-white mb-2">Categorias</h2>
            <p className="text-sm text-zinc-400 mb-6">Adicione ou remova categorias de despesa.</p>
            
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto hide-scrollbar">
                    {categorias.map(c => (
                        <div key={c.id} className="flex items-center justify-between bg-[#141416] px-3 py-2 rounded-xl border border-[#27272A]">
                            <span className="text-sm text-white">{c.label}</span>
                            <button 
                                onClick={() => setCategorias(categorias.filter(cat => cat.id !== c.id))}
                                className="text-zinc-500 hover:text-red-500 transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>

                <div className="flex gap-2 mt-2">
                    <input 
                        type="text" 
                        placeholder="Nova categoria..." 
                        value={novaCategoria}
                        onChange={(e) => setNovaCategoria(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && novaCategoria.trim()) {
                                setCategorias([...categorias, { id: novaCategoria.toLowerCase().replace(/\s+/g, '-'), label: novaCategoria.trim() }]);
                                setNovaCategoria('');
                                e.preventDefault();
                            }
                        }}
                        className="px-3 py-2 flex-1 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a]" 
                    />
                    <button 
                        onClick={() => {
                            if (novaCategoria.trim()) {
                                setCategorias([...categorias, { id: novaCategoria.toLowerCase().replace(/\s+/g, '-'), label: novaCategoria.trim() }]);
                                setNovaCategoria('');
                            }
                        }}
                        className="bg-[#27272A] hover:bg-[#3f3f46] text-white px-3 py-2 rounded-xl text-sm font-medium transition-colors"
                    >
                        Adicionar
                    </button>
                </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: COMPROVANTE (VIEW RECEIPT) */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-sm shadow-2xl relative">
            <button onClick={() => setViewingReceipt(null)} className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors bg-[#141416] p-1.5 rounded-full">
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 mb-4">
               <div className="w-10 h-10 rounded-full bg-[#27272A] flex items-center justify-center">
                  <Paperclip className="w-5 h-5 text-zinc-400" />
               </div>
               <div>
                 <h2 className="text-lg font-semibold text-white">Comprovante</h2>
                 <p className="text-xs text-zinc-400">Anexo da despesa</p>
               </div>
            </div>
            
            <div className="bg-[#141416] border border-[#27272A] rounded-2xl overflow-hidden flex flex-col items-center justify-center min-h-[250px] mb-4 relative group">
               {viewingReceipt.comprovanteUrl ? (
                 <img src={viewingReceipt.comprovanteUrl} alt="Comprovante" className="w-full h-auto object-contain max-h-[300px]" />
               ) : (
                 <img src={`https://picsum.photos/seed/${viewingReceipt.id}/400/600`} alt="Comprovante Mock" className="w-full h-auto object-contain max-h-[300px]" />
               )}
               {/* Hover overlay with edit options */}
               <div className="absolute inset-0 bg-black/60 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <label className="bg-[#27272A] hover:bg-[#3f3f46] text-white p-3 rounded-full cursor-pointer transition-colors" title="Trocar anexo">
                    <Edit2 className="w-5 h-5" />
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*,.pdf" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            const newUrl = reader.result as string;
                            const updatedDespesa = { ...viewingReceipt, comprovanteUrl: newUrl, comp: true };
                            setDespesas(despesas.map(d => d.id === viewingReceipt.id ? updatedDespesa : d));
                            setViewingReceipt(updatedDespesa);
                            showToast('Anexo atualizado.', 'success');
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  <button 
                    onClick={() => {
                      const updatedDespesa = { ...viewingReceipt, comprovanteUrl: null, comp: false };
                      setDespesas(despesas.map(d => d.id === viewingReceipt.id ? updatedDespesa : d));
                      setViewingReceipt(null);
                      showToast('Anexo removido.', 'success');
                    }}
                    className="bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white p-3 rounded-full transition-colors" 
                    title="Excluir anexo"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
               </div>
            </div>
            
            <button onClick={() => showToast('Download iniciado', 'success')} className="w-full flex items-center justify-center gap-2 bg-[#27272A] hover:bg-[#3f3f46] text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
               <Download className="w-4 h-4" /> Baixar arquivo
            </button>
          </div>
        </div>
      )}

      {/* MODAL: RELATÓRIO MENSAL (DRE) */}
      {isModalDREOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto hide-scrollbar">
            <button onClick={() => setIsModalDREOpen(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors bg-[#141416] p-1.5 rounded-full">
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 mb-6">
               <div className="w-12 h-12 rounded-full bg-[#FFDE21]/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-[#FFDE21]" />
               </div>
               <div>
                 <h2 className="text-xl font-bold text-white">DRE Simulada</h2>
                 <p className="text-sm text-zinc-400">Demonstrativo do Resultado do Exercício</p>
               </div>
            </div>

            <div className="space-y-4">
                <div className="bg-[#141416] border border-[#27272A] rounded-2xl p-4">
                    <h3 className="text-sm font-semibold text-white mb-3">Receitas Operacionais</h3>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center py-1 border-b border-[#27272A]/50">
                            <span className="text-sm text-zinc-400">Receitas com Aulas/Pacotes</span>
                            <span className="text-sm font-medium text-white">{computedStats[0].value}</span>
                        </div>
                        <div className="flex justify-between items-center py-1 border-b border-[#27272A]/50">
                            <span className="text-sm text-zinc-400">- Reembolsos/Cancelamentos</span>
                            <span className="text-sm font-medium text-red-400">R$ 0,00</span>
                        </div>
                    </div>
                </div>

                <div className="bg-[#141416] border border-[#27272A] rounded-2xl p-4">
                    <h3 className="text-sm font-semibold text-white mb-3">Custos e Despesas</h3>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center py-1 border-b border-[#27272A]/50">
                            <span className="text-sm text-zinc-400">Custos Operacionais</span>
                            <span className="text-sm font-medium text-white">{computedStats[2].value}</span>
                        </div>
                        <div className="flex justify-between items-center py-1 border-b border-[#27272A]/50">
                            <span className="text-sm text-zinc-400">Despesas Administrativas</span>
                            <span className="text-sm font-medium text-white">R$ 0,00</span>
                        </div>
                    </div>
                </div>

                <div className="bg-[#27272A] rounded-2xl p-4 flex justify-between items-center">
                    <span className="text-base font-bold text-white">Resultado Líquido do Exercício</span>
                    <span className={`text-xl font-black ${lucroLiquido >= 0 ? 'text-[#FFDE21]' : 'text-red-400'}`}>
                        {lucroLiquido >= 0 ? '+' : '-'} {computedStats[3].value}
                    </span>
                </div>
            </div>

            <div className="mt-6 flex justify-end">
                <button onClick={() => { setIsModalDREOpen(false); showToast('DRE exportada com sucesso!', 'success'); }} className="flex items-center gap-2 bg-white hover:bg-zinc-200 text-black px-5 py-2.5 rounded-full text-sm font-semibold transition-colors">
                    <Download className="w-4 h-4" /> Exportar PDF
                </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}

