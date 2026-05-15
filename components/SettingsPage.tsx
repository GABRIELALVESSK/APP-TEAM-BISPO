"use client";

import { useState } from 'react';
import { Camera, Pencil, Trash2, Plus, Save, X, Check, Search } from 'lucide-react';

const initialBelts = [
  { id: 'branca', label: 'Branca', color: 'bg-zinc-300' },
  { id: 'azul', label: 'Azul', color: 'bg-blue-500' },
  { id: 'roxa', label: 'Roxa', color: 'bg-purple-600' },
  { id: 'marrom', label: 'Marrom', color: 'bg-amber-900' },
  { id: 'preta', label: 'Preta', color: 'bg-zinc-800' },
  { id: 'verde', label: 'Verde', color: 'bg-emerald-500' },
];

const initialUsers = [
  { id: 1, name: 'Gabriel Alves', email: 'gabriel@escola.com', role: 'Administrador', status: 'Ativo', added: '01/01/2026', avatar: 'https://i.pravatar.cc/150?u=gabriel' },
  { id: 2, name: 'Lucas Mendes', email: 'lucas@escola.com', role: 'Professor', status: 'Ativo', added: '15/02/2026', avatar: 'https://i.pravatar.cc/150?u=lucas' },
  { id: 3, name: 'Ana Silva', email: 'ana@escola.com', role: 'Recepcionista', status: 'Pendente', added: '04/05/2026', avatar: null },
];

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState('Perfil da Escola');

  // Success messages
  const [successMessage, setSuccessMessage] = useState('');

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // Perfil state
  const [schoolProfile, setSchoolProfile] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('schoolProfile');
      if (saved) return JSON.parse(saved);
    }
    return {
      name: 'Teambispo',
      phone: '(11) 99999-9999',
      email: 'contato@teambispo.com',
      address: 'Av. da Praia, 1000 - Centro',
      openTime: '06:00',
      closeTime: '20:00',
      logo: ''
    };
  });

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSchoolProfile({ ...schoolProfile, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('schoolProfile', JSON.stringify(schoolProfile));
      window.dispatchEvent(new Event('schoolProfileUpdated'));
    }
    showSuccess('Perfil atualizado com sucesso!');
  };

  // Agendamento state
  const [scheduleSettings, setScheduleSettings] = useState({
    defaultClassDuration: 60,
    maxStudentsPerClass: 4,
    cancelationDeadlineHours: 24,
    bookingDeadlineHours: 2,
  });

  const handleSaveSchedule = () => showSuccess('Regras de agendamento salvas!');

  // Pagamentos state
  const [paymentSettings, setPaymentSettings] = useState({
    pixKey: '00.000.000/0001-00',
    pixType: 'cnpj',
    gatewayToken: '**********',
    enableCreditCard: true,
  });

  const handleSavePayments = () => showSuccess('Configurações de pagamento salvas!');

  // Faixas state
  const [belts, setBelts] = useState(initialBelts);
  const [isBeltModalOpen, setIsBeltModalOpen] = useState(false);
  const [editingBelt, setEditingBelt] = useState<any>(null);
  const [beltForm, setBeltForm] = useState({ label: '', color: 'bg-zinc-300' });

  const handleSaveBelt = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBelt) {
      setBelts(belts.map(b => b.id === editingBelt.id ? { ...b, label: beltForm.label, color: beltForm.color } : b));
    } else {
      const newBelt = {
        id: Date.now().toString(),
        label: beltForm.label,
        color: beltForm.color
      };
      setBelts([...belts, newBelt]);
    }
    setIsBeltModalOpen(false);
    showSuccess(editingBelt ? 'Faixa atualizada!' : 'Faixa adicionada!');
  };

  const handleEditBelt = (belt: any) => {
    setEditingBelt(belt);
    setBeltForm({ label: belt.label, color: belt.color });
    setIsBeltModalOpen(true);
  };

  const handleDeleteBelt = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta faixa?')) {
      setBelts(belts.filter(b => b.id !== id));
      showSuccess('Faixa excluída!');
    }
  };

  const openNewBeltModal = () => {
    setEditingBelt(null);
    setBeltForm({ label: '', color: 'bg-zinc-300' });
    setIsBeltModalOpen(true);
  };

  // Notificações state
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [msg25Days, setMsg25Days] = useState('Olá [Nome], sentimos sua falta! Volte a surfar essa semana! 🏄');
  const [msg55Days, setMsg55Days] = useState('Olá [Nome], temos uma oferta especial para sua volta! 15% de desconto no próximo pacote.');
  const [msgClassReminder, setMsgClassReminder] = useState('Olá [Nome]! Sua aula está confirmada para amanhã às [Horário]. Não esqueça o protetor solar!');
  const [msgPackageExpiring, setMsgPackageExpiring] = useState('Olá [Nome], seu pacote vence em 5 dias! Acesse o app para renovar antes que expire.');

  const handleSaveNotifications = () => {
    showSuccess('Mensagens de notificação salvas com sucesso!');
  };

  // Usuários state
  const [users, setUsers] = useState(initialUsers);
  const [searchUserTerm, setSearchUserTerm] = useState('');
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', role: 'Professor', password: '', status: 'Ativo', avatar: '' });

  const handleUserAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserForm(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchUserTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchUserTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchUserTerm.toLowerCase())
  );

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      setUsers(users.map(u => u.id === editingUser.id ? { ...u, name: userForm.name, email: userForm.email, role: userForm.role, status: userForm.status, avatar: userForm.avatar } : u));
    } else {
      const newUser = {
        id: Date.now(),
        name: userForm.name,
        email: userForm.email,
        role: userForm.role,
        status: userForm.status,
        added: new Date().toLocaleDateString('pt-BR'),
        avatar: userForm.avatar || null
      };
      setUsers([...users, newUser]);
    }
    setIsUserModalOpen(false);
    showSuccess(editingUser ? 'Usuário atualizado!' : 'Usuário cadastrado com sucesso!');
  };

  const handleEditUser = (user: any) => {
    setEditingUser(user);
    setUserForm({ name: user.name, email: user.email, role: user.role, password: '', status: user.status || 'Ativo', avatar: user.avatar || '' });
    setIsUserModalOpen(true);
  };

  const handleDeleteUser = (id: number) => {
    if (confirm('Tem certeza que deseja excluir este usuário?')) {
      setUsers(users.filter(u => u.id !== id));
      showSuccess('Usuário excluído!');
    }
  };

  const openNewUserModal = () => {
    setEditingUser(null);
    setUserForm({ name: '', email: '', role: 'Professor', password: '', status: 'Ativo', avatar: '' });
    setIsUserModalOpen(true);
  };

  const [currentUserRole, setCurrentUserRole] = useState<'Administrador' | 'Professor' | 'Aluno'>('Administrador');

  const rolePermissions = {
    Administrador: {
      tabs: ['Perfil da Escola', 'Agendamento', 'Pagamentos', 'Faixas', 'Notificações', 'Usuários'],
      canEditProfile: true,
      canEditPaymentStats: true,
      canAddBelt: true,
      canEditMessages: true,
      canManageUsers: true
    },
    Professor: {
      tabs: ['Perfil da Escola', 'Faixas', 'Notificações'],
      canEditProfile: false,
      canEditPaymentStats: false,
      canAddBelt: false,
      canEditMessages: false,
      canManageUsers: false
    },
    Aluno: {
      tabs: ['Perfil da Escola'],
      canEditProfile: false,
      canEditPaymentStats: false,
      canAddBelt: false,
      canEditMessages: false,
      canManageUsers: false
    }
  };

  const permissions = rolePermissions[currentUserRole];
  const tabs = permissions.tabs;

  const colorOptions = [
    { value: 'bg-zinc-300', label: 'Branca' },
    { value: 'bg-blue-500', label: 'Azul' },
    { value: 'bg-purple-600', label: 'Roxa' },
    { value: 'bg-amber-900', label: 'Marrom' },
    { value: 'bg-zinc-800', label: 'Preta' },
    { value: 'bg-emerald-500', label: 'Verde' },
  ];

  return (
    <div className="max-w-[1000px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20 relative">
      
      {successMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#FFDE21] text-black px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-in slide-in-from-right-8 duration-300">
          <Check className="w-5 h-5" />
          <span className="font-semibold text-sm">{successMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 mb-1">Configurações</h1>
          <p className="text-sm text-zinc-500">Gerencie as preferências e informações do sistema</p>
        </div>
        <div className="flex gap-2 p-1 bg-[#121214] rounded-xl border border-[#1C1C1F]">
          {(['Administrador', 'Professor', 'Aluno'] as const).map(role => (
            <button
              key={role}
              onClick={() => {
                setCurrentUserRole(role);
                if (!rolePermissions[role].tabs.includes(activeTab)) {
                  setActiveTab(rolePermissions[role].tabs[0]);
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-all ${
                currentUserRole === role 
                  ? 'bg-[#1C1C1F] text-zinc-100 shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="flex space-x-1 mb-8 bg-[#121214] p-1 rounded-2xl border border-[#1C1C1F] overflow-x-auto hide-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap flex-1 ${
              activeTab === tab
                ? 'bg-[#1C1C1F] text-zinc-100 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#1C1C1F]/50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Perfil da Escola' && (
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1 space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Nome da escola</label>
                <input 
                  type="text" 
                  disabled={!permissions.canEditProfile}
                  value={schoolProfile.name}
                  onChange={(e) => setSchoolProfile({...schoolProfile, name: e.target.value})}
                  className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Telefone</label>
                <input 
                  type="text" 
                  disabled={!permissions.canEditProfile}
                  value={schoolProfile.phone}
                  onChange={(e) => setSchoolProfile({...schoolProfile, phone: e.target.value})}
                  className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">E-mail</label>
                <input 
                  type="email" 
                  disabled={!permissions.canEditProfile}
                  value={schoolProfile.email}
                  onChange={(e) => setSchoolProfile({...schoolProfile, email: e.target.value})}
                  className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Endereço</label>
                <input 
                  type="text" 
                  disabled={!permissions.canEditProfile}
                  value={schoolProfile.address}
                  onChange={(e) => setSchoolProfile({...schoolProfile, address: e.target.value})}
                  className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Horário de abertura</label>
                  <input 
                    type="time" 
                    disabled={!permissions.canEditProfile}
                    value={schoolProfile.openTime}
                    onChange={(e) => setSchoolProfile({...schoolProfile, openTime: e.target.value})}
                    className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors [color-scheme:dark] disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Horário de fechamento</label>
                  <input 
                    type="time" 
                    value={schoolProfile.closeTime}
                    onChange={(e) => setSchoolProfile({...schoolProfile, closeTime: e.target.value})}
                    className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>
            
            <div className="w-full md:w-64 flex flex-col items-center">
              <label className="block text-sm font-medium text-zinc-400 mb-4 w-full md:text-center">Logo da escola</label>
              <div 
                className={`w-48 h-48 rounded-3xl bg-[#121214] border-2 border-dashed border-[#27272A] flex flex-col items-center justify-center group relative overflow-hidden transition-colors ${permissions.canEditProfile ? 'hover:border-[#FFDE21] cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}
                onClick={() => { if(permissions.canEditProfile) document.getElementById('logo-upload')?.click() }}
              >
                {schoolProfile.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={schoolProfile.logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Camera className="w-8 h-8 text-zinc-500 mb-2" />
                    <span className="text-xs text-zinc-500">Alterar logo</span>
                  </>
                )}
                <input 
                  id="logo-upload"
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  disabled={!permissions.canEditProfile}
                  onChange={handleLogoUpload}
                />
              </div>
            </div>
          </div>
          
          {permissions.canEditProfile && (
            <div className="mt-8 pt-6 border-t border-[#1C1C1F] flex justify-end">
              <button 
                onClick={handleSaveProfile}
                className="flex items-center gap-2 px-6 h-12 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors"
              >
                <Save className="w-4 h-4" />
                Salvar alterações
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'Agendamento' && (
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 md:p-8 animate-in fade-in zoom-in-95 duration-200">
          <div className="mb-8 pb-6 border-b border-[#1C1C1F]">
            <h2 className="text-zinc-100 font-medium mb-1">Regras e Agendamento</h2>
            <p className="text-sm text-zinc-500">Configure as regras padrão para agendamentos e cancelamentos de aulas.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Duração Padrão da Aula (minutos)</label>
                <div className="flex bg-[#121214] border border-[#27272A] rounded-xl overflow-hidden focus-within:border-[#FFDE21] transition-colors">
                  <input 
                    type="number" 
                    value={scheduleSettings.defaultClassDuration}
                    onChange={(e) => setScheduleSettings({...scheduleSettings, defaultClassDuration: parseInt(e.target.value) || 0})}
                    className="flex-1 h-12 bg-transparent px-4 text-zinc-100 focus:outline-none"
                  />
                  <div className="flex items-center px-4 bg-[#1C1C1F] text-zinc-500 text-sm border-l border-[#27272A]">min</div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Máximo de Alunos (Padrão por Classe)</label>
                <div className="flex bg-[#121214] border border-[#27272A] rounded-xl overflow-hidden focus-within:border-[#FFDE21] transition-colors">
                  <input 
                    type="number" 
                    value={scheduleSettings.maxStudentsPerClass}
                    onChange={(e) => setScheduleSettings({...scheduleSettings, maxStudentsPerClass: parseInt(e.target.value) || 0})}
                    className="flex-1 h-12 bg-transparent px-4 text-zinc-100 focus:outline-none"
                  />
                  <div className="flex items-center px-4 bg-[#1C1C1F] text-zinc-500 text-sm border-l border-[#27272A]">alunos</div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Prazo LIMITE para Cancelamento</label>
                <div className="flex bg-[#121214] border border-[#27272A] rounded-xl overflow-hidden focus-within:border-[#FFDE21] transition-colors">
                  <input 
                    type="number" 
                    value={scheduleSettings.cancelationDeadlineHours}
                    onChange={(e) => setScheduleSettings({...scheduleSettings, cancelationDeadlineHours: parseInt(e.target.value) || 0})}
                    className="flex-1 h-12 bg-transparent px-4 text-zinc-100 focus:outline-none"
                  />
                  <div className="flex items-center px-4 bg-[#1C1C1F] text-zinc-500 text-sm border-l border-[#27272A]">horas antes</div>
                </div>
                <p className="text-xs text-zinc-500 mt-2">Após este prazo, o aluno perde o crédito da aula se cancelar.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Prazo mínimo de antecedência para Agendamento</label>
                <div className="flex bg-[#121214] border border-[#27272A] rounded-xl overflow-hidden focus-within:border-[#FFDE21] transition-colors">
                  <input 
                    type="number" 
                    value={scheduleSettings.bookingDeadlineHours}
                    onChange={(e) => setScheduleSettings({...scheduleSettings, bookingDeadlineHours: parseInt(e.target.value) || 0})}
                    className="flex-1 h-12 bg-transparent px-4 text-zinc-100 focus:outline-none"
                  />
                  <div className="flex items-center px-4 bg-[#1C1C1F] text-zinc-500 text-sm border-l border-[#27272A]">horas antes</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-[#1C1C1F] flex justify-end">
            <button 
              onClick={handleSaveSchedule}
              className="flex items-center gap-2 px-6 h-12 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors"
            >
              <Save className="w-4 h-4" />
              Salvar regras
            </button>
          </div>
        </div>
      )}

      {activeTab === 'Pagamentos' && (
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 md:p-8 animate-in fade-in zoom-in-95 duration-200">
          <div className="mb-8 pb-6 border-b border-[#1C1C1F] flex justify-between items-center">
            <div>
              <h2 className="text-zinc-100 font-medium mb-1">Pagamentos</h2>
              <p className="text-sm text-zinc-500">Configure suas chaves para recebimento de alunos.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h3 className="text-[#FFDE21] font-medium text-sm flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#FFDE21]"></div> Recebimento via Pix</h3>
              <div className="space-y-4 bg-[#121214] border border-[#1C1C1F] p-5 rounded-2xl">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Tipo de Chave</label>
                  <select 
                    value={paymentSettings.pixType}
                    onChange={(e) => setPaymentSettings({...paymentSettings, pixType: e.target.value})}
                    className="w-full h-12 bg-[#1C1C1F] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
                  >
                    <option value="cnpj">CNPJ</option>
                    <option value="cpf">CPF</option>
                    <option value="email">E-mail</option>
                    <option value="telefone">Telefone</option>
                    <option value="aleatoria">Chave Aleatória</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Chave Pix</label>
                  <input 
                    type="text" 
                    value={paymentSettings.pixKey}
                    onChange={(e) => setPaymentSettings({...paymentSettings, pixKey: e.target.value})}
                    className="w-full h-12 bg-[#1C1C1F] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
                  />
                  <p className="text-xs text-zinc-500 mt-2">Esta chave será exibida como QRCode ou Copia e Cola aos alunos.</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <h3 className="text-blue-400 font-medium text-sm flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-400"></div> Gateway (Cartão de Crédito)</h3>
              <div className="space-y-4 bg-[#121214] border border-[#1C1C1F] p-5 rounded-2xl">
                <div className="flex items-center justify-between">
                   <label className="text-sm font-medium text-zinc-300">Habilitar Cartão de Crédito</label>
                   <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={paymentSettings.enableCreditCard}
                        onChange={(e) => setPaymentSettings({...paymentSettings, enableCreditCard: e.target.checked})}
                      />
                      <div className="w-11 h-6 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                   </label>
                </div>
                
                <div className={`${!paymentSettings.enableCreditCard ? 'opacity-30 pointer-events-none' : ''} pt-2`}>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">API Token (Stripe/MercadoPago)</label>
                  <input 
                    type="password" 
                    value={paymentSettings.gatewayToken}
                    onChange={(e) => setPaymentSettings({...paymentSettings, gatewayToken: e.target.value})}
                    className="w-full h-12 bg-[#1C1C1F] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors text-xl font-mono tracking-widest"
                  />
                  <p className="text-xs text-blue-400/70 mt-2">Necessário para processamento automático do cartão.</p>
                </div>
              </div>
            </div>
          </div>
          
          {permissions.canEditPaymentStats && (
            <div className="mt-8 pt-6 border-t border-[#1C1C1F] flex justify-end">
              <button 
                onClick={handleSavePayments}
                className="flex items-center gap-2 px-6 h-12 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors"
              >
                <Save className="w-4 h-4" />
                Salvar pagamentos
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'Faixas' && (
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-zinc-100 font-medium">Faixas (Técnicas)</h2>
            {permissions.canAddBelt && (
              <button 
                onClick={openNewBeltModal}
                className="flex items-center gap-2 px-4 h-10 border border-[#FFDE21]/20 bg-[#FFDE21]/10 text-[#FFDE21] rounded-xl text-sm font-medium hover:bg-[#FFDE21]/20 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Nova faixa
              </button>
            )}
          </div>
          
          <div className="space-y-3">
            {belts.map(belt => (
              <div key={belt.id} className="flex items-center justify-between p-4 rounded-xl bg-[#121214] border border-[#1C1C1F] hover:border-[#27272A] transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-4 h-4 rounded-full ${belt.color}`}></div>
                  <span className="text-zinc-200 font-medium">{belt.label}</span>
                </div>
                {permissions.canAddBelt && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEditBelt(belt)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-[#1C1C1F] transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteBelt(belt.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'Notificações' && (
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 md:p-8">
          <div className="flex justify-between items-center mb-8 pb-6 border-b border-[#1C1C1F]">
            <div>
              <h2 className="text-zinc-100 font-medium mb-1">Notificações automáticas</h2>
              <p className="text-sm text-zinc-500">Envio automático de mensagens via WhatsApp para alunos inativos.</p>
            </div>
            
            <label className={`relative inline-flex items-center ${permissions.canEditMessages ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}>
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={notificationsEnabled}
                onChange={(e) => { if(permissions.canEditMessages) setNotificationsEnabled(e.target.checked) }}
                disabled={!permissions.canEditMessages}
              />
              <div className="w-14 h-7 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#FFDE21]"></div>
            </label>
          </div>
          
          <div className={`space-y-6 ${!notificationsEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Mensagem para 25 dias sem aula</label>
              <textarea 
                disabled={!permissions.canEditMessages}
                value={msg25Days}
                onChange={(e) => setMsg25Days(e.target.value)}
                className="w-full h-24 bg-[#121214] border border-[#27272A] rounded-xl p-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-zinc-500 mt-2">Dica: Use [Nome] para inserir o nome do aluno automaticamente.</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Mensagem para 55 dias sem aula</label>
              <textarea 
                disabled={!permissions.canEditMessages}
                value={msg55Days}
                onChange={(e) => setMsg55Days(e.target.value)}
                className="w-full h-24 bg-[#121214] border border-[#27272A] rounded-xl p-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <div className="pt-4 border-t border-[#1C1C1F]">
              <label className="block text-sm font-medium text-zinc-400 mb-2 mt-4">Mensagem de Lembrete de Aula (1 dia antes)</label>
              <textarea 
                disabled={!permissions.canEditMessages}
                value={msgClassReminder}
                onChange={(e) => setMsgClassReminder(e.target.value)}
                className="w-full h-24 bg-[#121214] border border-[#27272A] rounded-xl p-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-zinc-500 mt-2">Dica: Use [Nome] e [Horário] para personalizar.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Aviso de Pacote Próximo do Vencimento (5 dias)</label>
              <textarea 
                disabled={!permissions.canEditMessages}
                value={msgPackageExpiring}
                onChange={(e) => setMsgPackageExpiring(e.target.value)}
                className="w-full h-24 bg-[#121214] border border-[#27272A] rounded-xl p-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>
          
          {permissions.canEditMessages && (
            <div className="mt-8 pt-6 border-t border-[#1C1C1F] flex justify-end">
              <button 
                onClick={handleSaveNotifications}
                className="flex items-center gap-2 px-6 h-12 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors"
              >
                <Save className="w-4 h-4" />
                Salvar mensagens
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'Usuários' && (
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 md:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 className="text-zinc-100 font-medium">Gestão de Usuários</h2>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Search Bar */}
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Buscar usuário..."
                  value={searchUserTerm}
                  onChange={(e) => setSearchUserTerm(e.target.value)}
                  className="w-full h-10 bg-[#121214] border border-[#27272A] rounded-xl pl-10 pr-4 text-sm text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
                />
              </div>
              <button 
                onClick={openNewUserModal}
                className="flex items-center justify-center gap-2 px-4 h-10 border border-[#FFDE21]/20 bg-[#FFDE21]/10 text-[#FFDE21] rounded-xl text-sm font-medium hover:bg-[#FFDE21]/20 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Novo usuário
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto w-full pb-4 hide-scrollbar">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-[#1C1C1F]">
                  <th className="pb-4 pl-4 pr-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Usuário</th>
                  <th className="pb-4 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Cargo</th>
                  <th className="pb-4 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
                  <th className="pb-4 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Cadastrado em</th>
                  <th className="pb-4 pr-4 pl-4 text-xs font-semibold text-zinc-500 text-right uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-zinc-500 text-sm">
                      Nenhum usuário encontrado.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-[#1C1C1F]/50 hover:bg-[#121214] transition-colors group">
                      <td className="py-4 pl-4 pr-4">
                        <div className="flex items-center gap-3">
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-[#1C1C1F] flex items-center justify-center text-sm font-bold text-zinc-400 border border-[#27272A]">
                              {user.name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-zinc-200 whitespace-nowrap">{user.name}</p>
                            <p className="text-xs text-zinc-500 whitespace-nowrap">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-[10px] px-2.5 py-1 rounded-md font-bold uppercase tracking-wider ${
                          user.role === 'Administrador' 
                            ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                            : user.role === 'Professor'
                              ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                              : 'bg-[#1C1C1F] text-zinc-400 border border-[#27272A]'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${
                            user.status === 'Ativo' ? 'bg-emerald-500' : user.status === 'Inativo' ? 'bg-red-500' : 'bg-yellow-500'
                          }`}></span>
                          <span className="text-xs font-medium text-zinc-400">
                            {user.status || 'Ativo'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                         <p className="text-xs font-medium text-zinc-400">{user.added || '01/01/2026'}</p>
                      </td>
                      <td className="py-4 pr-4 pl-4 text-right">
                        <div className="flex justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => {
                              const newStatus = user.status === 'Ativo' ? 'Inativo' : 'Ativo';
                              setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
                              showSuccess(`Usuário ${newStatus === 'Ativo' ? 'ativado' : 'desativado'} com sucesso!`);
                            }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-[#1C1C1F] transition-colors"
                            title={user.status === 'Ativo' ? 'Desativar usuário' : 'Ativar usuário'}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line></svg>
                          </button>
                          <button 
                            onClick={() => handleEditUser(user)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-[#1C1C1F] transition-colors"
                            title="Editar usuário"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(user.id)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                            title="Excluir usuário"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL FAIXA */}
      {isBeltModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsBeltModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center">
              <h2 className="text-xl font-semibold text-zinc-100">{editingBelt ? 'Editar Faixa' : 'Nova Faixa'}</h2>
              <button 
                onClick={() => setIsBeltModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSaveBelt} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Nome da faixa</label>
                <input 
                  type="text" 
                  required
                  value={beltForm.label}
                  onChange={(e) => setBeltForm({...beltForm, label: e.target.value})}
                  className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Cor ({colorOptions.find(o => o.value === beltForm.color)?.label})</label>
                <div className="flex flex-wrap gap-3">
                  {colorOptions.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setBeltForm({...beltForm, color: opt.value})}
                      className={`w-8 h-8 rounded-full ${opt.value} transition-transform ${beltForm.color === opt.value ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0A0A0C] scale-110' : 'hover:scale-110'}`}
                      title={opt.label}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsBeltModalOpen(false)}
                  className="flex-1 h-12 bg-[#121214] border border-[#1C1C1F] text-zinc-300 rounded-xl text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 h-12 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors"
                >
                  {editingBelt ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL USUÁRIO */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsUserModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center">
              <h2 className="text-xl font-semibold text-zinc-100">{editingUser ? 'Editar Usuário' : 'Novo Usuário'}</h2>
              <button 
                onClick={() => setIsUserModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              <div className="flex flex-col items-center mb-6">
                <label className="block text-sm font-medium text-zinc-400 mb-2 w-full text-center">Foto de Perfil</label>
                <div 
                  className="w-24 h-24 rounded-full bg-[#121214] border-2 border-dashed border-[#27272A] hover:border-[#FFDE21] transition-colors flex flex-col items-center justify-center cursor-pointer group relative overflow-hidden"
                  onClick={() => document.getElementById('user-avatar-upload')?.click()}
                >
                  {userForm.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={userForm.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-zinc-500 group-hover:text-[#FFDE21] transition-colors" />
                  )}
                  <input 
                    id="user-avatar-upload"
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleUserAvatarUpload}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Nome</label>
                <input 
                  type="text" 
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                  className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">E-mail</label>
                <input 
                  type="email" 
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                  className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Cargo</label>
                  <select
                    required
                    value={userForm.role}
                    onChange={(e) => setUserForm({...userForm, role: e.target.value})}
                    className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors appearance-none"
                  >
                    <option value="Administrador">Administrador</option>
                    <option value="Professor">Professor</option>
                    <option value="Recepcionista">Recepcionista</option>
                    <option value="Aluno">Aluno</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Status</label>
                  <select
                    required
                    value={userForm.status}
                    onChange={(e) => setUserForm({...userForm, status: e.target.value})}
                    className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors appearance-none"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Inativo">Inativo</option>
                    <option value="Pendente">Pendente</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Senha {!editingUser && '*'}</label>
                <input 
                  type="password" 
                  required={!editingUser}
                  value={userForm.password}
                  onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                  placeholder={editingUser ? "Deixe em branco para não alterar" : ""}
                  className="w-full h-12 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="flex-1 h-12 bg-[#121214] border border-[#1C1C1F] text-zinc-300 rounded-xl text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 h-12 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
