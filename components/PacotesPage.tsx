import React, { useState } from 'react';
import { Package, Plus, MoreHorizontal, Edit2, Trash2, ChevronDown, Check, X, Users, History, TrendingUp } from 'lucide-react';

interface Pacote {
  id: number;
  name: string;
  price: string;
  validity: number;
  credits: number;
  active: boolean;
  desc: string;
}

export function PacotesPage() {
  const [pacotes, setPacotes] = useState<Pacote[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('@escola-surf:pacotes');
      if (saved) return JSON.parse(saved);
    }
    return [
      { id: 1, name: 'Aula Avulsa', price: '130.00', validity: 30, credits: 1, active: true, desc: 'Ideal para experimentar ou aulas pontuais.' },
      { id: 2, name: 'Pacote 5 Aulas', price: '550.00', validity: 30, credits: 5, active: true, desc: 'Pacote econômico para alunos regulares.' },
      { id: 3, name: 'Pacote 10 Aulas', price: '1000.00', validity: 60, credits: 10, active: true, desc: 'Melhor custo benefício da escola.' },
      { id: 4, name: 'Aula Particular', price: '260.00', validity: 30, credits: 1, active: true, desc: 'Atenção 100% exclusiva do instrutor.' },
    ];
  });

  // Save to localStorage whenever pacotes change
  React.useEffect(() => {
    localStorage.setItem('@escola-surf:pacotes', JSON.stringify(pacotes));
    // Dispatch an event to notify other components
    window.dispatchEvent(new Event('pacotesUpdated'));
  }, [pacotes]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    validity: 30,
    credits: 1,
    active: true,
    desc: ''
  });

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedPacote, setSelectedPacote] = useState<any>(null);

  const [packageToDelete, setPackageToDelete] = useState<number | null>(null);

  const resetForm = () => {
    setFormData({ name: '', price: '', validity: 30, credits: 1, active: true, desc: '' });
    setEditingId(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pacote: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData({
      name: pacote.name,
      price: pacote.price,
      validity: pacote.validity,
      credits: pacote.credits,
      active: pacote.active,
      desc: pacote.desc
    });
    setEditingId(pacote.id);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setPackageToDelete(id);
  };

  const confirmDelete = () => {
    if (packageToDelete !== null) {
        setPacotes(pacotes.filter(p => p.id !== packageToDelete));
        setPackageToDelete(null);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setPacotes(pacotes.map(p => p.id === editingId ? { ...formData, id: editingId } : p));
    } else {
      setPacotes([...pacotes, { ...formData, id: Date.now() }]);
    }
    setIsModalOpen(false);
  };

  const toggleStatus = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setPacotes(pacotes.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  const handleOpenDetails = (pacote: any) => {
    setSelectedPacote({
        ...pacote,
        alunosAtivos: Math.floor(Math.random() * 20),
        creditosConsumidos: Math.floor(Math.random() * 50),
        vendasMes: Math.floor(Math.random() * 10) + 1
    });
    setIsDetailsModalOpen(true);
  };

  return (
    <div className="flex flex-col w-full min-h-full pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Pacotes</h1>
          <p className="text-sm text-zinc-500 mt-1">Gerencie os planos e pacotes de aulas da escola</p>
        </div>
        
        <div className="flex items-center gap-3">
            <button 
              onClick={handleOpenCreate}
              className="bg-[#FFDE21] hover:bg-[#FFDE21]/90 text-black px-5 py-2.5 rounded-full text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Criar Pacote
            </button>
        </div>
      </div>

      {/* Grid de Pacotes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pacotes.map((pacote) => (
          <div 
            key={pacote.id} 
            onClick={() => handleOpenDetails(pacote)}
            className="bg-[#1C1C1F]/50 border border-[#27272A] p-6 rounded-[32px] flex flex-col justify-between hover:border-[#3f3f46] transition-colors cursor-pointer group relative"
          >
            <div className="flex justify-between items-start mb-4">
                <div className="flex flex-col gap-1">
                    <h2 className="text-lg font-semibold text-white group-hover:text-[#FFDE21] transition-colors">{pacote.name}</h2>
                    <span className="text-2xl font-bold text-white">R$ {parseFloat(pacote.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                <button 
                  onClick={(e) => toggleStatus(pacote.id, e)}
                  title={pacote.active ? "Clique para inativar" : "Clique para ativar"}
                  className={`text-[10px] font-bold px-3 py-1 rounded-full border transition-colors cursor-pointer ${pacote.active ? 'bg-[#FFDE21]/10 text-[#FFDE21] border-[#FFDE21]/20 hover:bg-[#FFDE21]/20' : 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20'}`}>
                    {pacote.active ? 'ATIVO' : 'INATIVO'}
                </button>
            </div>

            <p className="text-sm text-zinc-400 mb-6 flex-1">{pacote.desc || 'Sem descrição.'}</p>

            <div className="flex flex-col gap-3 bg-[#141416] p-4 rounded-3xl border border-[#27272A] mb-4">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-500">Validade</span>
                    <span className="font-medium text-white">{pacote.validity} dias</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-500">Créditos</span>
                    <span className="font-medium text-white">{pacote.credits} {pacote.credits === 1 ? 'aula' : 'aulas'}</span>
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#27272A]">
                <button 
                  onClick={(e) => handleOpenEdit(pacote, e)}
                  className="w-10 h-10 rounded-full bg-[#141416] border border-[#27272A] flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                  title="Editar pacote"
                >
                    <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={(e) => handleDeleteClick(pacote.id, e)}
                  className="w-10 h-10 rounded-full bg-[#141416] border border-[#27272A] flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-zinc-800 transition-colors"
                  title="Excluir pacote"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
          </div>
        ))}
      </div>

      {/* modal de criar/editar pacote */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto hide-scrollbar animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <h2 className="text-xl font-semibold text-white mb-2">{editingId ? 'Editar Pacote' : 'Nova Pacote'}</h2>
            <p className="text-sm text-zinc-400 mb-6">Defina as regras e valores deste pacote.</p>
            
            <form onSubmit={handleSave} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Nome do Pacote</label>
                    <input 
                        required
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Ex: Pacote 10 Aulas" 
                        className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full transition-colors" 
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Preço (R$)</label>
                        <input 
                            required
                            type="number" 
                            step="0.01"
                            value={formData.price}
                            onChange={(e) => setFormData({...formData, price: e.target.value})}
                            placeholder="0.00" 
                            className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full transition-colors" 
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Qtd. Créditos</label>
                        <input 
                            required
                            type="number" 
                            min="1"
                            value={formData.credits}
                            onChange={(e) => setFormData({...formData, credits: parseInt(e.target.value) || 0})}
                            placeholder="Ex: 5" 
                            className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full transition-colors" 
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-zinc-300">Validade (dias)</label>
                        <input 
                            required
                            type="number" 
                            min="1"
                            value={formData.validity}
                            onChange={(e) => setFormData({...formData, validity: parseInt(e.target.value) || 0})}
                            placeholder="Ex: 30" 
                            className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full transition-colors" 
                        />
                    </div>
                    <div className="flex flex-col gap-1.5 justify-center mt-6">
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <div className={`w-10 h-6 rounded-full transition-colors relative ${formData.active ? 'bg-[#FFDE21]' : 'bg-[#27272A]'}`}>
                                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${formData.active ? 'left-5' : 'left-1'}`}></div>
                            </div>
                            <span className="text-sm font-medium text-white group-hover:text-[#FFDE21] transition-colors">{formData.active ? 'Ativo' : 'Inativo'}</span>
                            <input 
                                type="checkbox" 
                                className="hidden"
                                checked={formData.active}
                                onChange={(e) => setFormData({...formData, active: e.target.checked})}
                            />
                        </label>
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-300">Descrição (opcional)</label>
                    <textarea 
                        value={formData.desc}
                        onChange={(e) => setFormData({...formData, desc: e.target.value})}
                        placeholder="Benefícios e avisos deste pacote..." 
                        rows={3}
                        className="px-3 py-2 bg-[#141416] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-[#4f4f5a] w-full resize-none transition-colors" 
                    />
                </div>

                <div className="mt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2 text-sm font-medium text-zinc-300 hover:text-white bg-[#141416] border border-[#27272A] rounded-full transition-colors">Cancelar</button>
                    <button type="submit" className="bg-[#FFDE21] hover:bg-[#FFDE21]/90 text-black px-5 py-2 rounded-full text-sm font-semibold transition-colors">Salvar Pacote</button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal DETALHES DO PACOTE */}
      {isDetailsModalOpen && selectedPacote && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
          <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsDetailsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-[#27272A] rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
            <div className="mb-6 flex gap-4 items-center">
                <div className="w-16 h-16 rounded-full bg-[#141416] border border-[#27272A] flex items-center justify-center text-[#FFDE21]">
                    <Package className="w-8 h-8" />
                </div>
                <div>
                    <h2 className="text-2xl font-semibold text-white">{selectedPacote.name}</h2>
                    <span className="text-lg text-zinc-400">R$ {parseFloat(selectedPacote.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
            </div>
            
            <h3 className="text-sm font-medium text-zinc-400 mb-3 border-b border-[#27272A] pb-2">Estatísticas do Pacote</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-[#141416] p-4 rounded-2xl border border-[#27272A] flex flex-col gap-1">
                    <span className="text-xs text-zinc-500 flex items-center gap-2"><Users className="w-3 h-3"/> Alunos Ativos</span>
                    <span className="text-xl font-bold text-white">{selectedPacote.alunosAtivos}</span>
                </div>
                <div className="bg-[#141416] p-4 rounded-2xl border border-[#27272A] flex flex-col gap-1">
                    <span className="text-xs text-zinc-500 flex items-center gap-2"><History className="w-3 h-3"/> Créditos Consumidos</span>
                    <span className="text-xl font-bold text-[#FFDE21]">{selectedPacote.creditosConsumidos}</span>
                </div>
                <div className="bg-[#141416] p-4 rounded-2xl border border-[#27272A] flex flex-col gap-1">
                    <span className="text-xs text-zinc-500 flex items-center gap-2"><TrendingUp className="w-3 h-3"/> Vendas (Mês)</span>
                    <span className="text-xl font-bold text-white">{selectedPacote.vendasMes}</span>
                </div>
            </div>

            <h3 className="text-sm font-medium text-zinc-400 mb-3 border-b border-[#27272A] pb-2">Histórico Recente de Compras</h3>
            
            <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col gap-2 -mx-2 px-2">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-[#141416]/50 rounded-xl border border-[#27272A]/50 hover:bg-[#141416] transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-zinc-800 overflow-hidden shrink-0">
                                <img src={`https://i.pravatar.cc/150?img=${i * 10 + 5}`} alt="Avatar" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-white">Aluno Teste {i + 1}</span>
                                <span className="text-xs text-zinc-500">Há {i + 1} dias</span>
                            </div>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-medium text-[#FFDE21]">Ativo</span>
                            <span className="text-xs text-zinc-500">{selectedPacote.credits} créditos rest.</span>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="mt-6 flex justify-end">
                <button type="button" onClick={() => setIsDetailsModalOpen(false)} className="bg-[#27272A] hover:bg-[#3f3f46] text-white px-6 py-2.5 rounded-full text-sm font-medium transition-colors">Fechar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {packageToDelete !== null && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
            <div className="bg-[#1C1C1F] border border-[#27272A] rounded-3xl p-6 w-full max-w-sm shadow-2xl relative animate-in zoom-in-95 duration-200">
                <h2 className="text-xl font-semibold text-white mb-2">Excluir pacote</h2>
                <p className="text-sm text-zinc-400 mb-6">Tem certeza que deseja excluir este pacote? Esta ação não pode ser desfeita e fará com que o pacote não esteja mais disponível para venda.</p>
                <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => setPackageToDelete(null)} className="px-5 py-2 text-sm font-medium text-zinc-300 hover:text-white bg-[#141416] border border-[#27272A] rounded-full transition-colors">Cancelar</button>
                    <button type="button" onClick={confirmDelete} className="bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 px-5 py-2 rounded-full text-sm font-medium transition-colors">Excluir</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
