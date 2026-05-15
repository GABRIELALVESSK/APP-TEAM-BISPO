"use client";

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Check,
  Send,
  Calendar as CalendarIcon,
  X,
  Users,
  Bell,
  MoreVertical,
  BarChart2
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import { useNotifications } from '@/lib/store';

interface Comunicado {
  id: string;
  title: string;
  message: string;
  priority: 'alta' | 'media' | 'baixa';
  recipients: string;
  status: string;
  createdAt: string;
  scheduledFor?: string;
  readByCurrent?: boolean;
}

const initialComunicados: Comunicado[] = [
  {
    id: '1',
    title: 'Alteração de horário - Feriado',
    message: 'Informamos que no dia 01/05 (feriado) não haverá aulas.\nAs atividades retornam normalmente no dia 02/05.\n\nAtenciosamente,\nEquipe TEAMBISPO',
    priority: 'alta',
    recipients: 'todos',
    status: 'enviado',
    createdAt: '2026-04-28T10:00:00Z',
    readByCurrent: false,
  },
  {
    id: '2',
    title: 'Nova turma avançada disponível',
    message: 'Abrimos novas vagas para a turma de surf avançado nas terças e quintas às 08h.',
    priority: 'media',
    recipients: 'alunos',
    status: 'enviado',
    createdAt: '2026-04-25T14:30:00Z',
    readByCurrent: true,
  }
];

export function ComunicadosPage() {
  const { addNotification } = useNotifications();
  const [currentUserRole, setCurrentUserRole] = useState<'Administrador' | 'Professor/Aluno'>('Administrador');
  const [comunicados, setComunicados] = useState<Comunicado[]>(initialComunicados);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Settings State
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);

  // Stats State
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [currentStatsComunicado, setCurrentStatsComunicado] = useState<Comunicado | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formRecipients, setFormRecipients] = useState('todos');
  const [formPriority, setFormPriority] = useState<'alta' | 'media' | 'baixa'>('media');
  const [formSchedule, setFormSchedule] = useState('now'); // 'now' or 'scheduled'
  const [formScheduleDate, setFormScheduleDate] = useState('');
  const [formSendPush, setFormSendPush] = useState(true);
  const [simulatedPush, setSimulatedPush] = useState<{title: string, message: string} | null>(null);

  useEffect(() => {
    // Attempt to fetch from Supabase
    const fetchComunicados = async () => {
      try {
        const { data, error } = await supabase
          .from('comunicados')
          .select('*')
          .order('criado_em', { ascending: false });

        if (data && data.length > 0) {
          const mapped = data.map(dbRow => ({
            id: dbRow.id,
            title: dbRow.titulo,
            message: dbRow.mensagem,
            priority: dbRow.prioridade || 'media',
            recipients: dbRow.destinatarios || 'todos',
            status: dbRow.status || 'enviado',
            createdAt: dbRow.criado_em,
            scheduledFor: dbRow.enviado_em,
            readByCurrent: currentUserRole === 'Administrador' // Simplified for demo
          }));
          setComunicados(mapped);
        }
      } catch (err) {
        console.warn('Supabase fetch failed, falling back to initial data', err);
      }
    };

    fetchComunicados();

    // Subscribe to new comunicados
    try {
      const channel = supabase
        .channel('schema-db-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'comunicados' }, (payload) => {
          console.log('Realtime Event:', payload);
          fetchComunicados(); // Refresh the list
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch {
      // Ignore if Supabase is missing credentials
    }
  }, [currentUserRole]);

  const handleTemplateChange = (template: string) => {
    if (template === 'feriado') {
      setFormTitle('Alteração de horário - Feriado');
      setFormMessage('Informamos que no próximo feriado não haverá aulas.\nAs atividades retornam normalmente no dia seguinte.\n\nAtenciosamente,\nEquipe TEAMBISPO');
      setFormPriority('alta');
    } else if (template === 'chuva') {
      setFormTitle('Cancelamento de aula - Condições climáticas');
      setFormMessage('Devido às fortes chuvas e condições do mar, as aulas de hoje estão canceladas para a segurança de todos. Entre em contato para reagendamento.\n\nEquipe TEAMBISPO');
      setFormPriority('alta');
    } else if (template === 'promocao') {
      setFormTitle('Promoção Especial de Renovação');
      setFormMessage('Aproveite 15% de desconto na renovação do seu pacote até o fim desta semana! Entre em contato com a recepção para garantir o seu.\n\nEquipe TEAMBISPO');
      setFormPriority('baixa');
    }
  };
  
  const filteredComunicados = comunicados.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPriorityColors = (priority: string) => {
    switch (priority) {
      case 'alta': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'media': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'baixa': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      default: return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20';
    }
  };

  const getStatusColors = (status: string) => {
    switch (status) {
      case 'enviado': return 'text-emerald-500';
      case 'pendente': return 'text-yellow-500';
      case 'falhou': return 'text-red-500';
      default: return 'text-zinc-500';
    }
  };

  const openNewModal = () => {
    setEditingId(null);
    setFormTitle('');
    setFormMessage('');
    setFormRecipients('todos');
    setFormPriority('media');
    setFormSchedule('now');
    setFormScheduleDate('');
    setIsModalOpen(true);
  };

  const openEditModal = (comunicado: Comunicado) => {
    setEditingId(comunicado.id);
    setFormTitle(comunicado.title);
    setFormMessage(comunicado.message);
    setFormRecipients(comunicado.recipients);
    setFormPriority(comunicado.priority);
    setFormSchedule(comunicado.scheduledFor ? 'scheduled' : 'now');
    setFormScheduleDate(comunicado.scheduledFor ? comunicado.scheduledFor.substring(0, 16) : '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este comunicado?')) {
      // Optimistic update
      setComunicados(comunicados.filter(c => c.id !== id));
      try {
        await supabase.from('comunicados').delete().eq('id', id);
      } catch (err) {
        console.warn('Exclusão local, Supabase offline.', err);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (editingId) {
        setComunicados(comunicados.map(c => c.id === editingId ? {
          ...c,
          title: formTitle,
          message: formMessage,
          recipients: formRecipients,
          priority: formPriority as any,
          status: formSchedule === 'scheduled' ? 'pendente' : 'enviado',
          scheduledFor: formSchedule === 'scheduled' ? formScheduleDate : undefined,
        } : c));
        
        // Simulating Supabase UPDATE for now (to avoid immediate crashing without keys)
        try {
          await supabase.from('comunicados').update({
            titulo: formTitle,
            mensagem: formMessage,
            destinatarios: formRecipients,
            prioridade: formPriority,
            status: formSchedule === 'scheduled' ? 'pendente' : 'enviado',
            enviado_em: formSchedule === 'scheduled' ? formScheduleDate : new Date().toISOString()
          }).eq('id', editingId);
        } catch (err) {
          console.warn('Supabase not configured or failed', err);
        }

      } else {
        const newId = Date.now().toString();
        const newComunicado: Comunicado = {
          id: newId,
          title: formTitle,
          message: formMessage,
          recipients: formRecipients,
          priority: formPriority as any,
          status: formSchedule === 'scheduled' ? 'pendente' : 'enviado',
          createdAt: new Date().toISOString(),
          scheduledFor: formSchedule === 'scheduled' ? formScheduleDate : undefined,
          readByCurrent: currentUserRole === 'Administrador', // Admin already read it since they created it
        };
        setComunicados([newComunicado, ...comunicados]);
        
        if (formSendPush) {
          setSimulatedPush({ title: formTitle, message: formMessage });
          setTimeout(() => setSimulatedPush(null), 5000); // Hide after 5 seconds
        }

        addNotification({
           type: 'comunicado',
           message: `Novo comunicado: ${formTitle}`
        });

        // Simulating Supabase INSERT
        try {
          // 1. Inserir comunicado
          const { data } = await supabase.from('comunicados').insert({
            titulo: formTitle,
            mensagem: formMessage,
            destinatarios: formRecipients,
            prioridade: formPriority,
            status: formSchedule === 'scheduled' ? 'pendente' : 'enviado',
            enviado_em: formSchedule === 'scheduled' ? formScheduleDate : new Date().toISOString()
          }).select().single();
          
          if (data) {
            newComunicado.id = data.id; // Update with real UUID if successful
            // Note: Edge Function call would go here
            /*
            await supabase.functions.invoke('send-push-notification', {
              body: { comunicadoId: data.id }
            });
            */
          }
        } catch (err) {
          console.warn('Supabase not configured or failed', err);
        }
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar o comunicado.');
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    setComunicados(comunicados.map(c => c.id === id ? { ...c, readByCurrent: true } : c));
    try {
      // In a real scenario we'd need user.id
      // await supabase.from('comunicados_entregas').update({ visualizado_em: new Date().toISOString() }).eq('comunicado_id', id).eq('usuario_id', user.id);
    } catch (err) {
      console.warn('Network issue', err);
    }
  };

  const markAllAsRead = async () => {
    setComunicados(comunicados.map(c => ({ ...c, readByCurrent: true })));
    try {
      // API call to mark all logic
    } catch (err) {
      console.warn('Network issue', err);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-6xl mx-auto w-full animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 mb-1">Comunicados</h1>
          <p className="text-sm text-zinc-500">Envie e gerencie comunicados para todos os alunos e professores</p>
        </div>
        
        {/* Role Toggle for demonstration */}
        <div className="flex gap-2 p-1 bg-[#121214] rounded-xl border border-[#1C1C1F]">
          {(['Administrador', 'Professor/Aluno'] as const).map(role => (
            <button
              key={role}
              onClick={() => setCurrentUserRole(role)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all ${
                currentUserRole === role 
                  ? 'bg-[#1C1C1F] text-zinc-100 shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Visão: {role}
            </button>
          ))}
        </div>
      </div>

      {currentUserRole === 'Administrador' ? (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Buscar comunicados..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl pl-11 pr-4 text-sm text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
              />
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                onClick={() => setIsSettingsModalOpen(true)}
                className="w-12 h-12 flex items-center justify-center border border-[#27272A] bg-[#121214] text-zinc-300 rounded-xl hover:bg-[#1C1C1F] transition-colors"
                title="Configurações de Comunicados"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
              <button 
                onClick={openNewModal}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 h-12 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors shadow-[0_0_15px_rgba(255,222,33,0.15)] hover:shadow-[0_0_20px_rgba(255,222,33,0.25)]"
              >
                <Plus className="w-4 h-4" />
                Novo Comunicado
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredComunicados.map((comunicado) => (
              <div key={comunicado.id} className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl p-6 transition-all hover:border-[#27272A] relative group">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                       <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getPriorityColors(comunicado.priority)}`}>
                         {comunicado.priority}
                       </span>
                       <h3 className="text-zinc-100 font-medium text-lg">{comunicado.title}</h3>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span className="flex items-center gap-1.5">
                        <CalendarIcon className="w-3.5 h-3.5" />
                        {new Date(comunicado.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        Enviado para {comunicado.recipients === 'todos' ? 'Todos' : comunicado.recipients === 'alunos' ? 'Alunos' : 'Professores'}
                      </span>
                      <span className={`flex items-center gap-1.5 font-medium px-2 py-0.5 rounded-full bg-black/40 border border-[#1C1C1F] ${getStatusColors(comunicado.status)}`}>
                        {comunicado.status === 'enviado' ? <CheckCircle2 className="w-3.5 h-3.5" /> : comunicado.status === 'pendente' ? <Clock className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {comunicado.status.charAt(0).toUpperCase() + comunicado.status.slice(1)}
                        {comunicado.scheduledFor && ` (${new Date(comunicado.scheduledFor).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })})`}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute right-6 top-6 sm:relative sm:top-0 sm:right-0">
                    <button 
                      onClick={() => {
                        setCurrentStatsComunicado(comunicado);
                        setIsStatsModalOpen(true);
                      }}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-[#FFDE21] hover:bg-[#FFDE21]/10 transition-colors" title="Ver Estatísticas">
                      <BarChart2 className="w-4 h-4" />
                    </button>
                    {comunicado.status === 'pendente' && (
                      <button 
                        onClick={() => openEditModal(comunicado)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-[#1C1C1F] transition-colors"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    <button 
                      onClick={() => handleDelete(comunicado.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="bg-[#121214] rounded-xl p-4 border border-[#1C1C1F]">
                  <p className="text-sm text-zinc-400 whitespace-pre-line leading-relaxed">{comunicado.message}</p>
                </div>
              </div>
            ))}
            {filteredComunicados.length === 0 && (
              <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl p-12 text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-[#121214] flex items-center justify-center mb-4">
                  <Send className="w-8 h-8 text-zinc-600" />
                </div>
                <h3 className="text-zinc-100 font-medium mb-2">Nenhum comunicado encontrado</h3>
                <p className="text-zinc-500 text-sm">Crie um novo comunicado para enviar aos seus alunos e professores.</p>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Buscar em seus comunicados..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl pl-11 pr-4 text-sm text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
              />
            </div>
            
            <button 
              onClick={markAllAsRead}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 h-12 border border-[#27272A] bg-[#121214] text-zinc-300 rounded-xl text-sm font-medium hover:bg-[#1C1C1F] transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Marcar todos como lidos
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredComunicados.map((comunicado) => (
              <div 
                key={comunicado.id} 
                className={`bg-[#0A0A0C] border rounded-2xl p-6 transition-all relative ${
                  !comunicado.readByCurrent 
                    ? 'border-[#FFDE21]/30 shadow-[0_0_15px_rgba(255,222,33,0.05)]' 
                    : 'border-[#1C1C1F]'
                }`}
              >
                {!comunicado.readByCurrent && (
                  <div className="absolute top-0 right-6 -translate-y-1/2 bg-[#FFDE21] text-black text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                    Novo
                  </div>
                )}
                
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                       <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getPriorityColors(comunicado.priority)}`}>
                         {comunicado.priority}
                       </span>
                       <h3 className={`font-medium text-lg ${!comunicado.readByCurrent ? 'text-[#FFDE21]' : 'text-zinc-100'}`}>
                         {comunicado.title}
                       </h3>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span className="flex items-center gap-1.5">
                        <CalendarIcon className="w-3.5 h-3.5" />
                        {new Date(comunicado.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  
                  {!comunicado.readByCurrent && (
                    <button 
                      onClick={() => markAsRead(comunicado.id)}
                      className="shrink-0 flex items-center justify-center gap-2 px-4 h-9 border border-[#FFDE21]/20 bg-[#FFDE21]/10 text-[#FFDE21] rounded-xl text-xs font-medium hover:bg-[#FFDE21]/20 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Marcar como lido
                    </button>
                  )}
                </div>
                
                <div className={`rounded-xl p-5 border ${!comunicado.readByCurrent ? 'bg-[#FFDE21]/5 border-[#FFDE21]/10' : 'bg-[#121214] border-[#1C1C1F]'}`}>
                  <p className="text-sm text-zinc-300 whitespace-pre-line leading-relaxed">{comunicado.message}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modal Novo/Editar Comunicado */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center shrink-0">
              <h2 className="text-xl font-semibold text-zinc-100">
                {editingId ? 'Editar Comunicado' : 'Novo Comunicado'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#1C1C1F] text-zinc-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-6 overflow-y-auto">
              <div className="space-y-4">
                <div className="flex justify-end mb-2">
                  <select 
                    onChange={(e) => handleTemplateChange(e.target.value)}
                    className="h-9 bg-[#1C1C1F] border border-[#27272A] rounded-lg px-3 text-xs text-zinc-300 focus:outline-none focus:border-[#FFDE21] transition-colors appearance-none"
                  >
                    <option value="">Carregar Template Rápido...</option>
                    <option value="feriado">Feriado</option>
                    <option value="chuva">Aviso de Chuva/Cancelamento</option>
                    <option value="promocao">Promoção</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Título do comunicado</label>
                  <input 
                    type="text" 
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
                    placeholder="Ex: Aviso importante sobre feriado"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Mensagem</label>
                  <textarea 
                    required
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    className="w-full h-40 bg-[#121214] border border-[#27272A] rounded-xl p-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors resize-none"
                    placeholder="Digite seu comunicado aqui..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Destinatários</label>
                    <select
                      value={formRecipients}
                      onChange={(e) => setFormRecipients(e.target.value)}
                      className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors appearance-none"
                    >
                      <option value="todos">Todos os alunos e professores</option>
                      <option value="alunos">Todos os alunos</option>
                      <option value="professores">Todos os professores</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Prioridade</label>
                    <select
                      value={formPriority}
                      onChange={(e) => setFormPriority(e.target.value as any)}
                      className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors appearance-none"
                    >
                      <option value="alta">🔴 Alta</option>
                      <option value="media">🟡 Média</option>
                      <option value="baixa">🟢 Baixa</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Agendamento</label>
                  <div className="flex items-center gap-4 mb-4">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <div className="relative flex items-center justify-center w-5 h-5">
                        <input 
                          type="radio" 
                          name="schedule" 
                          checked={formSchedule === 'now'}
                          onChange={() => setFormSchedule('now')}
                          className="peer sr-only" 
                        />
                        <div className="w-5 h-5 rounded-full border-2 border-[#27272A] peer-checked:border-[#FFDE21] flex items-center justify-center transition-colors">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#FFDE21] opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Enviar agora</span>
                    </label>
                    
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <div className="relative flex items-center justify-center w-5 h-5">
                        <input 
                          type="radio" 
                          name="schedule" 
                          checked={formSchedule === 'scheduled'}
                          onChange={() => setFormSchedule('scheduled')}
                          className="peer sr-only" 
                        />
                        <div className="w-5 h-5 rounded-full border-2 border-[#27272A] peer-checked:border-[#FFDE21] flex items-center justify-center transition-colors">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#FFDE21] opacity-0 peer-checked:opacity-100 transition-opacity"></div>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Agendar envio</span>
                    </label>
                  </div>

                  {formSchedule === 'scheduled' && (
                    <div className="animate-in slide-in-from-top-2 duration-200 fade-in border-t border-[#1C1C1F] pt-4 mt-2">
                      <input 
                        type="datetime-local" 
                        required
                        value={formScheduleDate}
                        onChange={(e) => setFormScheduleDate(e.target.value)}
                        className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors [color-scheme:dark]"
                      />
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-4 p-4 mt-4 rounded-xl border border-[#1C1C1F] bg-[#121214]/50">
                    <div>
                      <h3 className="text-zinc-200 font-medium text-sm mb-1">Notificação Push (App)</h3>
                      <p className="text-xs text-zinc-500">Enviar alerta sonoro e notificação no celular dos alunos (estilo WhatsApp).</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={formSendPush}
                        onChange={(e) => setFormSendPush(e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                    </label>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-sm font-medium text-zinc-400 mb-2 mt-4">Anexo (opcional)</label>
                  <input 
                    type="file" 
                    className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#1C1C1F] file:text-zinc-300 hover:file:bg-zinc-800 file:transition-colors text-sm text-zinc-500 hover:text-zinc-400 cursor-pointer border border-[#27272A] rounded-xl bg-[#121214] pl-2 h-12 flex flex-col justify-center"
                    accept="image/*,.pdf"
                  />
                  <p className="text-xs text-zinc-600 mt-2">Imagens (JPG, PNG) ou documentos (PDF).</p>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-[#1C1C1F]">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-12 rounded-xl font-medium border border-[#27272A] text-zinc-300 hover:bg-[#1C1C1F] hover:text-zinc-100 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 h-12 bg-[#FFDE21] text-black rounded-xl font-semibold hover:bg-[#d4ca50] transition-colors flex items-center justify-center gap-2"
                >
                  {formSchedule === 'scheduled' ? <Clock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                  {formSchedule === 'scheduled' ? 'Agendar Comunicado' : 'Enviar Comunicado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Settings */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#121214]">
              <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#FFDE21]" /> Configurações de Notificação
              </h2>
              <button 
                onClick={() => setIsSettingsModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#1C1C1F] text-zinc-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-start justify-between gap-4 p-5 rounded-2xl border border-[#1C1C1F] bg-[#121214]">
                <div>
                  <h3 className="text-zinc-100 font-medium mb-1">Notificações Push no Celular</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Ativa o envio de notificações push via aplicativo para todos os usuários quando um novo comunicado importante for criado.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer mt-1">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={pushEnabled}
                    onChange={(e) => setPushEnabled(e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                </label>
              </div>

              <div className="p-5 rounded-2xl border border-[#1C1C1F] bg-[#121214]">
                <h3 className="text-zinc-100 font-medium mb-1">Teste de Envio</h3>
                <p className="text-xs text-zinc-500 mb-4">
                  Envie um comunicado de teste apenas para você para verificar a notificação no celular.
                </p>
                <button 
                  onClick={() => {
                    alert('Notificação de teste enviada! Verifique seu aparelho.');
                    setIsSettingsModalOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 h-10 border border-[#27272A] bg-[#1C1C1F] text-zinc-200 rounded-xl text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Enviar Teste
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {isStatsModalOpen && currentStatsComunicado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#121214]">
              <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-[#FFDE21]" /> Estatísticas de Leitura
              </h2>
              <button 
                onClick={() => {
                  setIsStatsModalOpen(false);
                  setCurrentStatsComunicado(null);
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#1C1C1F] text-zinc-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="mb-6">
                <h3 className="text-zinc-100 font-medium mb-1">{currentStatsComunicado.title}</h3>
                <p className="text-sm text-zinc-500 line-clamp-2">{currentStatsComunicado.message}</p>
              </div>
              
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Visualizações</h4>
                <span className="text-sm font-medium text-zinc-300">
                  {currentStatsComunicado.status === 'pendente' ? 'Agendado' : '3 alunos leram'}
                </span>
              </div>

              {currentStatsComunicado.status === 'pendente' ? (
                <div className="p-8 text-center text-zinc-500 border border-[#1C1C1F] rounded-2xl bg-[#121214]">
                  O comunicado ainda não foi enviado.
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    { name: 'João Silva', time: 'Hoje às 10:15', avatar: 'https://i.pravatar.cc/150?u=joao' },
                    { name: 'Maria Santos', time: 'Hoje às 09:30', avatar: 'https://i.pravatar.cc/150?u=maria' },
                    { name: 'Pedro Alves', time: 'Ontem às 18:45', avatar: 'https://i.pravatar.cc/150?u=pedro' }
                  ].map((viewer, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-3 rounded-xl border border-[#1C1C1F] bg-[#121214]">
                      <img src={viewer.avatar} alt={viewer.name} className="w-10 h-10 rounded-full border border-[#27272A]" />
                      <div>
                        <div className="text-zinc-200 font-medium text-sm">{viewer.name}</div>
                        <div className="text-zinc-500 text-xs">Visto {viewer.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Simulated WhatsApp/App Push Notification Toast */}
      {simulatedPush && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 sm:top-6 sm:right-6 sm:left-auto sm:-translate-x-0 z-[100] w-[340px] bg-[#222E35] border border-[#2A3942] rounded-2xl shadow-2xl p-4 flex gap-3 animate-in fade-in slide-in-from-top-10 duration-300">
           <div className="w-12 h-12 rounded-full bg-[#111B21] flex items-center justify-center shrink-0 border border-[#2A3942] overflow-hidden">
             <div className="bg-[#FFDE21] w-full h-full flex items-center justify-center">
               <Bell className="w-6 h-6 text-black" />
             </div>
           </div>
           <div className="flex-1 overflow-hidden pt-0.5">
             <div className="flex items-center justify-between mb-1">
               <span className="text-[#E9EDEF] text-[13px] font-semibold truncate">Teambispo App</span>
               <span className="text-[#8696A0] text-[11px]">agora</span>
             </div>
             <p className="text-[#E9EDEF] text-[15px] font-medium mb-0.5 truncate">{simulatedPush.title}</p>
             <p className="text-[#8696A0] text-[14px] truncate">{simulatedPush.message}</p>
           </div>
        </div>
      )}
    </div>
  );
}
