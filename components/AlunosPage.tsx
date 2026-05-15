"use client";

import { useState, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  Plus, 
  Minus,
  Download, 
  Filter, 
  MoreHorizontal, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  X,
  MessageCircle,
  Mail,
  Upload,
  CheckCircle2,
  Pencil,
  AlertCircle,
  AlertTriangle,
  UserPlus,
  Gift,
  Settings,
  Megaphone,
  Check
} from 'lucide-react';
import Image from 'next/image';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { useNotifications } from '@/lib/store';

const metricsSemestral = [
  { label: 'Total de Alunos', value: '248', percent: '+12 vs mês anterior', percentColor: 'text-[#FFDE21]', iconBg: 'bg-[#FFDE21]/10', isPositive: true },
  { label: 'Alunos Ativos', value: '212', percent: '+8 vs mês anterior', percentColor: 'text-[#FFDE21]', iconBg: 'bg-[#FFDE21]/10', isPositive: true },
  { label: 'Taxa de Retenção', value: '94%', percent: '+2%', percentColor: 'text-[#FFDE21]', iconBg: 'bg-[#FFDE21]/10', isPositive: true },
  { label: 'Alunos Off', value: '18', description: 'alunos sem aula há +30 dias', percent: '+3 vs mês anterior', percentColor: 'text-zinc-500', iconBg: 'bg-[#1C1A1B]', isPositive: false },
];

const metricsAnual = [
  { label: 'Total de Alunos', value: '312', percent: '+28 vs mês anterior', percentColor: 'text-[#FFDE21]', iconBg: 'bg-[#FFDE21]/10', isPositive: true },
  { label: 'Alunos Ativos', value: '278', percent: '+22 vs mês anterior', percentColor: 'text-[#FFDE21]', iconBg: 'bg-[#FFDE21]/10', isPositive: true },
  { label: 'Taxa de Retenção', value: '91%', percent: '-1%', percentColor: 'text-red-500', iconBg: 'bg-[#1C1A1B]', isPositive: false },
  { label: 'Alunos Off', value: '25', description: 'alunos sem aula há +30 dias', percent: '+8 vs mês anterior', percentColor: 'text-zinc-500', iconBg: 'bg-[#1C1A1B]', isPositive: false },
];

const chartDataSemestral = [
  { name: 'Maio', ativos: 220, inativos: 18 },
  { name: 'Jun', ativos: 228, inativos: 16 },
  { name: 'Jul', ativos: 235, inativos: 15 },
  { name: 'Ago', ativos: 242, inativos: 14 },
  { name: 'Set', ativos: 248, inativos: 12 },
  { name: 'Out', ativos: 252, inativos: 10 },
];

const chartDataAnual = [
  { name: 'Jan', ativos: 190, inativos: 25 },
  { name: 'Fev', ativos: 195, inativos: 24 },
  { name: 'Mar', ativos: 200, inativos: 22 },
  { name: 'Abr', ativos: 208, inativos: 20 },
  { name: 'Mai', ativos: 215, inativos: 19 },
  { name: 'Jun', ativos: 222, inativos: 18 },
  { name: 'Jul', ativos: 230, inativos: 16 },
  { name: 'Ago', ativos: 238, inativos: 15 },
  { name: 'Set', ativos: 245, inativos: 13 },
  { name: 'Out', ativos: 252, inativos: 11 },
  { name: 'Nov', ativos: 258, inativos: 10 },
  { name: 'Dez', ativos: 265, inativos: 9 },
];

const techniques = [
  { id: 'branca', label: 'Branca', colorRing: 'ring-zinc-300', bgChecked: 'bg-zinc-300', textChecked: 'text-zinc-900', bgDot: 'bg-zinc-300', badgeClass: 'bg-zinc-200/10 text-zinc-300 border-zinc-300/30' },
  { id: 'azul', label: 'Azul', colorRing: 'ring-blue-500', bgChecked: 'bg-blue-500', textChecked: 'text-white', bgDot: 'bg-blue-500', badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  { id: 'roxa', label: 'Roxa', colorRing: 'ring-purple-600', bgChecked: 'bg-purple-600', textChecked: 'text-white', bgDot: 'bg-purple-600', badgeClass: 'bg-purple-600/10 text-purple-400 border-purple-600/30' },
  { id: 'marrom', label: 'Marrom', colorRing: 'ring-amber-800', bgChecked: 'bg-amber-800', textChecked: 'text-white', bgDot: 'bg-amber-800', badgeClass: 'bg-amber-800/20 text-amber-500 border-amber-800/30' },
  { id: 'preta', label: 'Preta', colorRing: 'ring-zinc-800', bgChecked: 'bg-zinc-800', textChecked: 'text-white', bgDot: 'bg-zinc-800', badgeClass: 'bg-zinc-800/80 text-zinc-300 border-zinc-700/50' },
  { id: 'verde', label: 'Verde', colorRing: 'ring-emerald-500', bgChecked: 'bg-emerald-500', textChecked: 'text-white', bgDot: 'bg-emerald-500', badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
];

const getBadgeClass = (plan: string) => {
  const t = techniques.find(x => x.label.toLowerCase() === plan?.toLowerCase());
  return t ? t.badgeClass : 'bg-[#121214] text-zinc-300 border-[#1C1C1F]';
};

const initialStudents = Array.from({ length: 15 }).map((_, i) => {
  const daysWithoutClassMock = [5, 12, 18, 25, 32, 45, 50, 65, 70, 8, 2, 40, 20, 61, 3][i];
  const lastClassDateObj = new Date();
  lastClassDateObj.setDate(lastClassDateObj.getDate() - daysWithoutClassMock);
  const lastClassDate = lastClassDateObj.toLocaleDateString('pt-BR');
  
  let status = 'Ativo';
  if (daysWithoutClassMock >= 60) status = 'Off';
  else if (daysWithoutClassMock >= 30) status = 'Inativo';
  else if (daysWithoutClassMock >= 16) status = 'Atenção';

  return {
    id: i,
    name: `Aluno Exemplo ${i + 1}`,
    email: `aluno${i + 1}@exemplo.com`,
    phone: '(11) 98765-4321',
    whatsapp: '(11) 98765-4321',
    cpf: '123.456.789-00',
    passport: '',
    birthDate: '1990-01-01',
    plan: techniques[i % 6].label,
    enrollmentDate: new Date(Date.now() - (i % 4) * 20 * 24 * 60 * 60 * 1000).toISOString(),
    dueDate: '15/11/2025',
    dueDateDay: '15',
    amount: 'R$ 199,00',
    status,
    daysWithoutClass: daysWithoutClassMock,
    lastClassDate,
    remainingClasses: Math.floor(Math.random() * 12),
    lastAccess: `Há ${daysWithoutClassMock} dias`,
    avatar: `https://picsum.photos/seed/${i + 100}/40/40`,
    turma: 'manha',
    notes: 'Aluno evoluindo bem na postura, precisa focar na remada. Recomendado aumentar frequência de treinos nos próximos meses focado em resistência.'
  };
});

const aulasAVencerList = [
  { id: 101, name: "Lucas Fernandes", type: "Pacote 10 aulas", remaining: 3, daysToExpiration: 5, phone: "5511999990001" },
  { id: 102, name: "Marina Costa", type: "Aula avulsa", remaining: 1, daysToExpiration: 2, phone: "5511999990002" },
  { id: 103, name: "Roberto Alves", type: "Pacote 5 aulas", remaining: 2, daysToExpiration: 8, phone: "5511999990003" },
];

const aniversariantesList = [
  { id: 201, name: "Ana Paula", birthDate: "12/10", phone: "5511999990004" },
  { id: 202, name: "Carlos Eduardo", birthDate: "15/10", phone: "5511999990005" },
];

const inativosList = [
  { id: 301, name: "Pedro Rocha", lastAccess: "10/08/2025", diasSemAula: 45, plan: "Preta", phone: "5511999990006" },
  { id: 302, name: "Juliana Silva", lastAccess: "20/07/2025", diasSemAula: 60, plan: "Branca", phone: "5511999990007" },
];

export function AlunosPage() {
  const [students, setStudents] = useState<any[]>(initialStudents);
  const [currentDateString, setCurrentDateString] = useState('');
  
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    timeoutId = setTimeout(() => {
      const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      const now = new Date();
      setCurrentDateString(`${months[now.getMonth()]} ${now.getFullYear()}`);
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  const [chartPeriod, setChartPeriod] = useState('Semestral');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [techniqueFilter, setTechniqueFilter] = useState('');
  const [datePeriodFilter, setDatePeriodFilter] = useState('');

  const [actionDropdownId, setActionDropdownId] = useState<number | null>(null);

  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [isNewStudentModalOpen, setIsNewStudentModalOpen] = useState(false);
  const [newStudentPlan, setNewStudentPlan] = useState('Branca');
  const [isNewStudentTechniquesOpen, setIsNewStudentTechniquesOpen] = useState(false);
  const [isEditStudentModalOpen, setIsEditStudentModalOpen] = useState(false);
  const [isEditStudentTechniquesOpen, setIsEditStudentTechniquesOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [newStudentDocType, setNewStudentDocType] = useState<'cpf' | 'passaporte'>('cpf');
  const [editStudentDocType, setEditStudentDocType] = useState<'cpf' | 'passaporte'>('cpf');
  const [successMessage, setSuccessMessage] = useState(false);
  
  const [isAulasAVencerModalOpen, setIsAulasAVencerModalOpen] = useState(false);
  const [isAniversariantesModalOpen, setIsAniversariantesModalOpen] = useState(false);
  const [isInativosModalOpen, setIsInativosModalOpen] = useState(false);
  
  // Settings modal
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [autoDeleteOffices, setAutoDeleteOffices] = useState(false);
  const [autoDeleteOfficesDays, setAutoDeleteOfficesDays] = useState('30');
  const [requireEmergencyContact, setRequireEmergencyContact] = useState(false);
  const [hideInactiveByDefault, setHideInactiveByDefault] = useState(false);
  const [enableBirthdayBonus, setEnableBirthdayBonus] = useState(false);
  const [birthdayBonusMessage, setBirthdayBonusMessage] = useState('Parabéns pelo seu dia! Você acaba de ganhar 1 aula bônus para curtir o dia surfando. Boas ondas! 🎉🏄‍♂️');

  const [isAddCreditosModalOpen, setIsAddCreditosModalOpen] = useState(false);
  const [studentForCreditos, setStudentForCreditos] = useState<any>(null);
  const [qtdCreditos, setQtdCreditos] = useState('');

  const handleAdicionarCreditos = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentForCreditos && qtdCreditos) {
      const added = parseInt(qtdCreditos) || 0;
      const updatedStudents = students.map(s => {
        if (s.id === studentForCreditos.id) {
          return {
            ...s,
            remainingClasses: s.remainingClasses + added
          };
        }
        return s;
      });
      setStudents(updatedStudents);
      
      if (selectedStudent && selectedStudent.id === studentForCreditos.id) {
        setSelectedStudent({
          ...selectedStudent,
          remainingClasses: selectedStudent.remainingClasses + added
        });
      }
    }
    
    setIsAddCreditosModalOpen(false);
    setQtdCreditos('');
    setStudentForCreditos(null);
  };

  const handleAdjustClasses = (studentId: number, adjustment: number) => {
    const updatedStudents = students.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          remainingClasses: Math.max(0, s.remainingClasses + adjustment)
        };
      }
      return s;
    });
    setStudents(updatedStudents);
    
    if (selectedStudent && selectedStudent.id === studentId) {
      setSelectedStudent({
        ...selectedStudent,
        remainingClasses: Math.max(0, selectedStudent.remainingClasses + adjustment)
      });
    }
  };


  const handleWhatsApp = (phone: string, message: string) => {
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };
  const activeCount = students.filter(s => s.status === 'Ativo').length;
  const inativoCount = students.filter(s => s.status === 'Inativo').length;
  const offCount = students.filter(s => s.status === 'Off').length;

  const currentMetrics = [
    { label: 'Total de Alunos', value: students.length.toString(), percent: '+12 vs mês anterior', percentColor: 'text-[#FFDE21]' },
    { label: 'Alunos Ativos (0-15 dias)', value: activeCount.toString(), percent: '+8 vs mês anterior', percentColor: 'text-[#FFDE21]' },
    { label: 'Inativos (30-59 dias)', value: inativoCount.toString(), percent: '+2 vs mês anterior', percentColor: 'text-amber-500' },
    { label: 'Off (60+ dias)', value: offCount.toString(), description: 'alunos sem aula há +60 dias', percent: '+3 vs mês anterior', percentColor: 'text-zinc-500' }
  ];
  
  const currentChartData = chartPeriod === 'Anual' ? chartDataAnual : chartDataSemestral;

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setIsNewStudentModalOpen(false);
    setSuccessMessage(true);
    setTimeout(() => setSuccessMessage(false), 3000);
  };

  const handleEditStudent = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Update local students list
    setStudents(students.map(s => s.id === editingStudent.id ? editingStudent : s));
    
    // If the currently viewed student is the one being edited, update it
    if (selectedStudent && selectedStudent.id === editingStudent.id) {
      setSelectedStudent(editingStudent);
    }

    setIsEditStudentModalOpen(false);
    setSuccessMessage(true);
    setTimeout(() => setSuccessMessage(false), 3000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ativo': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'Atenção': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'Inativo': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Off': return 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20';
      default: return 'text-zinc-400 bg-[#1C1C1F] border-[#27272A]';
    }
  };

  const filteredStudents = students.filter(student => {
    // Busca (Nome, CPF, Passaporte ou telefone)
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = student.name?.toLowerCase().includes(q);
      const matchCpf = student.cpf?.includes(q);
      const matchPhone = student.phone?.includes(q);
      const matchPassport = student.passport?.includes(q); 
      if (!matchName && !matchCpf && !matchPhone && !matchPassport) return false;
    }
    
    // Status
    if (statusFilter && statusFilter !== '') {
      if (student.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
    } else if (hideInactiveByDefault) {
      // Se a configuração estiver ativa e não houver filtro específico, oculta os inativos e 'Off'
      if (student.status === 'Inativo' || student.status === 'Off') {
        return false;
      }
    }

    // Técnica
    if (techniqueFilter && techniqueFilter !== '') {
      if (student.plan.toLowerCase() !== techniqueFilter.toLowerCase()) return false;
    }

    // Data de matrícula
    if (datePeriodFilter && datePeriodFilter !== '') {
      if (student.enrollmentDate) {
        const days = parseInt(datePeriodFilter);
        const enrollment = new Date(student.enrollmentDate);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - enrollment.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > days) return false;
      }
    }

    return true;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('');
    setTechniqueFilter('');
    setDatePeriodFilter('');
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 mb-1">Gestão de Alunos</h1>
          <p className="text-sm text-zinc-500">{currentDateString || 'Carregando...'}</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 px-4 h-10 border border-[#1C1C1F] bg-[#121214] rounded-full text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Exportar Relatório</span>
          </button>
          <button 
            onClick={() => setIsNewStudentModalOpen(true)}
            className="flex items-center gap-2 px-4 h-10 bg-[#FFDE21] text-black rounded-full text-sm font-medium hover:bg-[#d4ca50] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Novo Aluno</span>
          </button>
          <button 
            onClick={() => setIsSettingsModalOpen(true)}
            className="w-10 h-10 rounded-full border border-[#1C1C1F] bg-[#121214] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
            title="Configurações de Alunos"
          >
            <Settings className="w-4 h-4" />
          </button>
          

        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {currentMetrics.map((kpi, i) => (
          <div key={i} className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-zinc-400 text-sm font-medium mb-4">{kpi.label}</h3>
              <p className="text-3xl font-semibold text-zinc-100 mb-2">{kpi.value}</p>
              {kpi.description && (
                <p className="text-xs text-zinc-500 mb-4">{kpi.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2 mt-auto">
              <span className={`text-xs font-medium ${kpi.percentColor}`}>{kpi.percent}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 mb-6">
        
        {/* MAIN CONTENT (CHART) */}
        <div className="xl:col-span-3 flex flex-col gap-6 min-w-0 order-1">
          
          {/* CHART */}
          <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-zinc-100 font-medium text-lg">Evolução de Alunos</h3>
              <div className="relative">
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-4 h-9 border border-[#1C1C1F] bg-[#121214] rounded-full text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  {chartPeriod}
                  <ChevronDown className="w-3 h-3 text-zinc-500" />
                </button>
                {dropdownOpen && (
                  <div className="absolute top-11 right-0 w-32 bg-[#121214] border border-[#1C1C1F] rounded-xl shadow-xl z-20 py-2">
                    {['Semestral', 'Anual'].map(p => (
                      <button 
                        key={p} 
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-zinc-800 transition-colors ${chartPeriod === p ? 'text-zinc-100' : 'text-zinc-400'}`}
                        onClick={() => { setChartPeriod(p); setDropdownOpen(false); }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentChartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAtivos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFDE21" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#FFDE21" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorInativos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#52525B" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#52525B" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1C1C1F" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#121214', borderColor: '#1C1C1F', borderRadius: '12px', color: '#F4F4F5' }}
                    itemStyle={{ color: '#F4F4F5' }}
                  />
                  <Area type="monotone" dataKey="ativos" stroke="#FFDE21" strokeWidth={3} fillOpacity={1} fill="url(#colorAtivos)" />
                  <Area type="monotone" dataKey="inativos" stroke="#52525B" strokeWidth={3} fillOpacity={1} fill="url(#colorInativos)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* FILTERS & TABLE */}
        <div className="xl:col-span-4 bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl min-w-0 overflow-hidden order-3">
          
          {/* Filters Row */}
            <div className="flex flex-col lg:flex-row gap-4 mb-4 relative z-10 w-full overflow-x-auto hide-scrollbar px-6 pt-6 pb-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="w-4 h-4 text-zinc-500 absolute left-9 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Nome, CPF ou telefone..." 
                  className="w-full h-10 bg-[#121214] border border-[#1C1C1F] rounded-xl pl-9 pr-8 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-700 transition-colors"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-300 focus:outline-none focus:border-zinc-700 min-w-[140px] appearance-none"
              >
                <option value="">Todos (Status)</option>
                <option value="Ativo">Ativo</option>
                <option value="Atenção">Atenção</option>
                <option value="Inativo">Inativo</option>
                <option value="Off">Off</option>
              </select>
              
              <select 
                value={techniqueFilter}
                onChange={(e) => setTechniqueFilter(e.target.value)}
                className="h-10 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-300 focus:outline-none focus:border-zinc-700 min-w-[140px] appearance-none"
              >
                <option value="">Todas (Técnica)</option>
                {techniques.map(t => (
                  <option key={t.id} value={t.label.toLowerCase()}>{t.label}</option>
                ))}
              </select>

              <select 
                value={datePeriodFilter}
                onChange={(e) => setDatePeriodFilter(e.target.value)}
                className="h-10 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-300 focus:outline-none focus:border-zinc-700 min-w-[160px] appearance-none"
              >
                <option value="">Todos (Data)</option>
                <option value="30">Últimos 30 dias</option>
                <option value="60">Últimos 60 dias</option>
                <option value="90">Últimos 90 dias</option>
              </select>

              {(searchQuery || statusFilter || techniqueFilter || datePeriodFilter) && (
                <button onClick={clearFilters} className="h-10 px-4 bg-[#121214] border border-[#1C1C1F] text-zinc-400 rounded-xl text-sm font-medium hover:text-zinc-200 hover:bg-[#1C1C1F] transition-colors min-w-[100px]">
                  Limpar
                </button>
              )}
            </div>

            <div className="mb-4 text-sm text-zinc-500 px-6">
              Mostrando {filteredStudents.length} de {students.length} alunos
            </div>

            {/* Table */}
            <div className="overflow-x-auto w-full pb-4 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
              <table className="w-full text-left border-collapse min-w-[1100px]">
                <thead>
                  <tr className="border-b border-[#1C1C1F]">
                    <th className="pb-4 pl-6 pr-4 text-xs font-medium text-zinc-500 min-w-[220px]">Aluno</th>
                    <th className="pb-4 px-4 text-xs font-medium text-zinc-500 min-w-[140px]">Contato</th>
                    <th className="pb-4 px-4 text-xs font-medium text-zinc-500 min-w-[120px]">Técnica</th>
                    <th className="pb-4 px-4 text-xs font-medium text-zinc-500 min-w-[120px]">Vencimento</th>
                    <th className="pb-4 px-4 text-xs font-medium text-zinc-500 min-w-[120px]">Status</th>
                    <th className="pb-4 px-4 text-xs font-medium text-zinc-500 min-w-[120px]">Última aula</th>
                    <th className="pb-4 px-4 text-xs font-medium text-zinc-500 min-w-[120px]">Dias s/ aula</th>
                    <th className="pb-4 pr-6 pl-4 text-xs font-medium text-zinc-500 min-w-[80px] text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="border-b border-[#1C1C1F]/50 hover:bg-[#121214]/50 transition-colors group cursor-pointer" onClick={() => setSelectedStudent(student)}>
                      <td className="py-4 pl-6 pr-4 flex-1">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#27272A] flex-shrink-0">
                            <Image src={student.avatar} alt={student.name} width={40} height={40} className="object-cover" />
                          </div>
                          <div className="overflow-hidden">
                            <p className="text-sm font-medium text-zinc-200 truncate">{student.name}</p>
                            <p className="text-xs text-zinc-500 truncate">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm text-zinc-300 truncate">{student.phone}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-sm px-3 py-1 rounded-full border ${getBadgeClass(student.plan)} whitespace-nowrap`}>{student.plan}</span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm font-medium text-zinc-200 whitespace-nowrap">{student.amount}</p>
                        <p className="text-xs text-zinc-500 whitespace-nowrap">{student.dueDate}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-xs px-3 py-1 rounded-full font-medium whitespace-nowrap ${getStatusColor(student.status)}`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm text-zinc-300 whitespace-nowrap">{student.lastClassDate}</p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm font-medium text-zinc-300 whitespace-nowrap">{student.daysWithoutClass} dias</p>
                      </td>
                      <td className="py-4 pr-6 pl-4 text-right">
                        <div className="flex justify-end gap-2 relative">
                          {(student.daysWithoutClass >= 25) && (
                            <button 
                              className="w-8 h-8 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 flex items-center justify-center transition-colors" 
                              title="Disparar aviso WhatsApp"
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                const phone = student.whatsapp ? student.whatsapp.replace(/\D/g, '') : student.phone.replace(/\D/g, '');
                                const message = `Olá, ${student.name}! Precebemos que já faz ${student.daysWithoutClass} dias desde a sua última aula. Sentimos sua falta aqui na escola de surf! Que tal marcar a próxima?`;
                                window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(message)}`, '_blank');
                              }}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            className="w-8 h-8 rounded-full hover:bg-[#1C1C1F] flex items-center justify-center text-zinc-500 transition-colors" 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setActionDropdownId(actionDropdownId === student.id ? null : student.id);
                            }}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {actionDropdownId === student.id && (
                            <div className="absolute top-10 right-0 w-40 bg-[#121214] border border-[#1C1C1F] rounded-xl shadow-xl z-50 py-1">
                              <button 
                                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedStudent(student);
                                  setActionDropdownId(null);
                                }}
                              >
                                Ver Detalhes
                              </button>
                              <button 
                                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingStudent(student);
                                  setIsEditStudentModalOpen(true);
                                  setActionDropdownId(null);
                                }}
                              >
                                Editar Aluno
                              </button>
                              <button 
                                className="w-full text-left px-4 py-2 text-sm text-[#FFDE21] hover:bg-zinc-800 transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setStudentForCreditos(student);
                                  setIsAddCreditosModalOpen(true);
                                  setActionDropdownId(null);
                                }}
                              >
                                Adicionar Créditos
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-6 border-t border-[#1C1C1F] gap-4">
              <span className="text-sm text-zinc-500">Mostrando 1 a 10 de 248 alunos</span>
              <div className="flex items-center gap-2">
                <button className="w-8 h-8 rounded-lg border border-[#1C1C1F] bg-[#121214] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors disabled:opacity-50">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="w-8 h-8 rounded-lg border border-[#FFDE21] bg-[#FFDE21]/10 flex items-center justify-center text-[#FFDE21] font-medium text-sm">
                  1
                </button>
                <button className="w-8 h-8 rounded-lg border border-[#1C1C1F] bg-[#121214] flex items-center justify-center text-zinc-400 hover:text-zinc-200 font-medium text-sm transition-colors">
                  2
                </button>
                <button className="w-8 h-8 rounded-lg border border-[#1C1C1F] bg-[#121214] flex items-center justify-center text-zinc-400 hover:text-zinc-200 font-medium text-sm transition-colors">
                  3
                </button>
                <span className="text-zinc-500 mx-1">...</span>
                <button className="w-8 h-8 rounded-lg border border-[#1C1C1F] bg-[#121214] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>

        {/* RIGHT SIDEBAR (MENU RÁPIDO LATERAL) */}
        <div className="xl:col-span-1 flex flex-col gap-6 order-2">
          <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6">
            <h3 className="text-zinc-100 font-medium mb-6">Menu Rápido</h3>
            
            <div className="space-y-4">
              <div 
                onClick={() => setIsAulasAVencerModalOpen(true)}
                className="p-4 rounded-2xl bg-[#1C1A1B] border border-red-900/30 flex items-start gap-3 cursor-pointer hover:bg-[#252224] transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 shrink-0 mt-0.5">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-zinc-200 mb-1">Aulas a Vencer</h4>
                  <p className="text-xs text-zinc-400">{aulasAVencerList.length} alunos com pacotes próximos do vencimento</p>
                </div>
              </div>

              <div 
                onClick={() => setIsAniversariantesModalOpen(true)}
                className="p-4 rounded-2xl bg-[#121214] border border-[#1C1C1F] flex items-start gap-3 cursor-pointer hover:bg-[#1C1C1F] transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#FFDE21]/10 flex items-center justify-center text-[#FFDE21] shrink-0 mt-0.5">
                  <Search className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-zinc-200 mb-1">Aniversariantes</h4>
                  <p className="text-xs text-zinc-400">5 alunos fazem aniversário este mês</p>
                </div>
              </div>

              <div 
                onClick={() => setIsInativosModalOpen(true)}
                className="p-4 rounded-2xl bg-[#121214] border border-[#1C1C1F] flex items-start gap-3 cursor-pointer hover:bg-[#1C1C1F] transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 shrink-0 mt-0.5">
                  <Search className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-zinc-200 mb-1">Inativos</h4>
                  <p className="text-xs text-zinc-400">3 alunos sem aula há +30 dias</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DETALHES */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedStudent(null)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#27272A] shrink-0">
                  <Image src={selectedStudent.avatar} alt={selectedStudent.name} width={64} height={64} className="object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-zinc-100">{selectedStudent.name}</h2>
                    <button 
                      onClick={() => {
                        setEditingStudent(selectedStudent);
                        setIsEditStudentModalOpen(true);
                      }}
                      className="text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-zinc-400">{selectedStudent.email} • {selectedStudent.phone}</p>
                  <div className="mt-2 flex gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(selectedStudent.status)}`}>
                      {selectedStudent.status}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border border-opacity-50 ${getBadgeClass(selectedStudent.plan)}`}>
                      Técnica {selectedStudent.plan}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedStudent(null)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                  <h4 className="text-sm font-medium text-zinc-500 mb-3 uppercase tracking-wider">Desempenho</h4>
                  <ul className="space-y-2">
                    <li className="flex justify-between items-center text-sm">
                      <span className="text-zinc-400">Aulas Restantes</span>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => handleAdjustClasses(selectedStudent.id, -1)}
                          className="w-6 h-6 rounded bg-[#27272A] hover:bg-[#3f3f46] flex items-center justify-center text-zinc-300 transition-colors"
                          title="Remover Aula"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-zinc-100 font-medium w-4 text-center">{selectedStudent.remainingClasses}</span>
                        <button 
                          onClick={() => handleAdjustClasses(selectedStudent.id, 1)}
                          className="w-6 h-6 rounded bg-[#27272A] hover:bg-[#3f3f46] flex items-center justify-center text-zinc-300 transition-colors"
                          title="Adicionar Aula"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </li>
                    <li className="flex justify-between text-sm">
                      <span className="text-zinc-400">Aulas Realizadas</span>
                      <span className="text-zinc-100 font-medium">42</span>
                    </li>
                    <li className="flex justify-between text-sm">
                      <span className="text-zinc-400">Último Acesso</span>
                      <span className="text-zinc-100 font-medium">{selectedStudent.lastAccess}</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-zinc-500 mb-3 uppercase tracking-wider">Financeiro</h4>
                  <ul className="space-y-2">
                    <li className="flex justify-between text-sm">
                      <span className="text-zinc-400">Próximo Vencimento</span>
                      <span className="text-zinc-100 font-medium">{selectedStudent.dueDate}</span>
                    </li>
                    <li className="flex justify-between text-sm">
                      <span className="text-zinc-400">Mensalidade</span>
                      <span className="text-zinc-100 font-medium">{selectedStudent.amount}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-zinc-500 mb-3 uppercase tracking-wider">Anotações</h4>
                <div className="bg-[#121214] border border-[#1C1C1F] rounded-xl p-4 text-sm text-zinc-300">
                  {selectedStudent.notes || "Nenhuma anotação registrada."}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[#1C1C1F] flex justify-end gap-3 bg-[#0A0A0C]">
              <button className="flex items-center gap-2 px-4 h-10 border border-[#1C1C1F] bg-[#121214] rounded-full text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors">
                <Mail className="w-4 h-4" />
                E-mail
              </button>
              <button 
                className="flex items-center gap-2 px-4 h-10 bg-[#FFDE21] text-black rounded-full text-sm font-medium hover:bg-[#d4c050] transition-colors"
                onClick={() => {
                  const phone = selectedStudent.whatsapp ? selectedStudent.whatsapp.replace(/\D/g, '') : selectedStudent.phone.replace(/\D/g, '');
                  window.open(`https://wa.me/55${phone}`, '_blank');
                }}
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL NOVO ALUNO */}
      {isNewStudentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsNewStudentModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200 hide-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center sticky top-0 bg-[#0A0A0C] z-10">
              <h2 className="text-xl font-semibold text-zinc-100">Novo Aluno</h2>
              <button 
                onClick={() => setIsNewStudentModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSaveStudent} className="p-6">
              
              <div className="flex flex-col md:flex-row gap-8 mb-8">
                {/* Photo Upload */}
                <div className="flex flex-col items-center gap-3 w-full md:w-auto shrink-0">
                  <div className="w-32 h-32 rounded-full bg-[#121214] border border-dashed border-[#27272A] flex flex-col items-center justify-center text-zinc-500 hover:text-zinc-300 hover:border-zinc-500 transition-colors cursor-pointer relative overflow-hidden group">
                    <Upload className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-medium">Adicionar Foto</span>
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                  </div>
                </div>

                {/* Basic Info */}
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Nome Completo *</label>
                    <input required type="text" placeholder="Ex: João da Silva" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-zinc-400 mb-2">Telefone *</label>
                      <input required type="tel" placeholder="(00) 00000-0000" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 mb-8">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">WhatsApp</label>
                  <input type="tel" placeholder="(00) 00000-0000" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-zinc-400">Documento</label>
                    <div className="flex items-center bg-[#121214] border border-[#1C1C1F] p-0.5 rounded-lg">
                      <button 
                        type="button"
                        onClick={() => setNewStudentDocType('cpf')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${newStudentDocType === 'cpf' ? 'bg-[#1C1C1F] text-zinc-200 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                      >
                        CPF
                      </button>
                      <button 
                        type="button"
                        onClick={() => setNewStudentDocType('passaporte')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${newStudentDocType === 'passaporte' ? 'bg-[#1C1C1F] text-zinc-200 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                      >
                        Passaporte
                      </button>
                    </div>
                  </div>
                  <input type="text" placeholder={newStudentDocType === 'cpf' ? '000.000.000-00' : 'Número do passaporte'} className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">E-mail *</label>
                  <input required type="email" placeholder="joao@exemplo.com" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">CEP</label>
                  <input type="text" placeholder="00000-000" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Data de Nascimento</label>
                  <input type="date" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors css-color-scheme-dark" style={{ colorScheme: 'dark' }} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Técnica</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsNewStudentTechniquesOpen(!isNewStudentTechniquesOpen)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#1C1C1F] bg-[#121214] text-sm font-medium hover:zinc-800 transition-all text-zinc-200"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full ${techniques.find(t => t.label === newStudentPlan)?.bgDot || 'bg-zinc-500'}`}></span>
                        {newStudentPlan}
                      </div>
                      <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${isNewStudentTechniquesOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {isNewStudentTechniquesOpen && (
                      <div className="absolute top-full left-0 right-0 mt-2 p-1.5 flex flex-col gap-1 bg-[#121214] border border-[#1C1C1F] rounded-xl shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-200">
                        {techniques.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setNewStudentPlan(t.label);
                              setIsNewStudentTechniquesOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${newStudentPlan === t.label ? `${t.colorRing} ring-1 bg-[#1C1C1F] text-zinc-100` : 'bg-transparent text-zinc-400 hover:text-zinc-200 hover:bg-[#1C1C1F]/50'}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-3 h-3 rounded-full ${t.bgDot}`}></span>
                              {t.label}
                            </div>
                            {newStudentPlan === t.label && (
                              <span className={`w-4 h-4 rounded-full flex items-center justify-center ${t.bgChecked}`}>
                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={t.textChecked} />
                                </svg>
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Data de Vencimento</label>
                  <select className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors appearance-none">
                    <option value="5">Dia 5</option>
                    <option value="10">Dia 10</option>
                    <option value="15">Dia 15</option>
                    <option value="20">Dia 20</option>
                  </select>
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-zinc-400 mb-2">Observações</label>
                <textarea rows={3} placeholder="Alergias, nível de experiência prévia, etc..." className="w-full bg-[#121214] border border-[#1C1C1F] rounded-xl p-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors resize-none"></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-[#1C1C1F]">
                <button 
                  type="button" 
                  onClick={() => setIsNewStudentModalOpen(false)}
                  className="px-6 h-11 border border-[#1C1C1F] bg-[#121214] rounded-full text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 h-11 bg-[#FFDE21] text-black rounded-full text-sm font-medium hover:bg-[#d4co50] transition-colors"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR ALUNO */}
      {isEditStudentModalOpen && editingStudent && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsEditStudentModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200 hide-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center sticky top-0 bg-[#0A0A0C] z-10">
              <h2 className="text-xl font-semibold text-zinc-100">Editar Aluno</h2>
              <button 
                onClick={() => setIsEditStudentModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleEditStudent} className="p-6">
              
              <div className="flex flex-col md:flex-row gap-8 mb-8">
                {/* Photo Upload */}
                <div className="flex flex-col items-center gap-3 w-full md:w-auto shrink-0">
                  <div className="w-32 h-32 rounded-full overflow-hidden bg-[#121214] border border-dashed border-[#27272A] flex flex-col items-center justify-center text-zinc-500 hover:text-zinc-300 hover:border-zinc-500 transition-colors cursor-pointer relative group">
                    {editingStudent.avatar ? (
                      <Image src={editingStudent.avatar} alt="Avatar" width={128} height={128} className="object-cover w-full h-full" />
                    ) : (
                      <>
                        <Upload className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-medium">Alterar Foto</span>
                      </>
                    )}
                    <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center">
                       <Pencil className="w-6 h-6 text-white" />
                    </div>
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                  </div>
                </div>

                {/* Basic Info */}
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Nome Completo *</label>
                    <input required type="text" value={editingStudent.name} onChange={(e) => setEditingStudent({...editingStudent, name: e.target.value})} placeholder="Ex: João da Silva" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-zinc-400 mb-2">Telefone *</label>
                      <input required type="tel" value={editingStudent.phone} onChange={(e) => setEditingStudent({...editingStudent, phone: e.target.value})} placeholder="(00) 00000-0000" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 mb-8">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">WhatsApp</label>
                  <input type="tel" value={editingStudent.whatsapp} onChange={(e) => setEditingStudent({...editingStudent, whatsapp: e.target.value})} placeholder="(00) 00000-0000" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-zinc-400">Documento</label>
                    <div className="flex items-center bg-[#121214] border border-[#1C1C1F] p-0.5 rounded-lg">
                      <button 
                        type="button"
                        onClick={() => setEditStudentDocType('cpf')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${editStudentDocType === 'cpf' ? 'bg-[#1C1C1F] text-zinc-200 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                      >
                        CPF
                      </button>
                      <button 
                        type="button"
                        onClick={() => setEditStudentDocType('passaporte')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${editStudentDocType === 'passaporte' ? 'bg-[#1C1C1F] text-zinc-200 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                      >
                        Passaporte
                      </button>
                    </div>
                  </div>
                  <input type="text" value={editingStudent.cpf} onChange={(e) => setEditingStudent({...editingStudent, cpf: e.target.value})} placeholder={editStudentDocType === 'cpf' ? '000.000.000-00' : 'Número do passaporte'} className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">E-mail *</label>
                  <input required type="email" value={editingStudent.email} onChange={(e) => setEditingStudent({...editingStudent, email: e.target.value})} placeholder="joao@exemplo.com" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">CEP</label>
                  <input type="text" value={editingStudent.cep || ''} onChange={(e) => setEditingStudent({...editingStudent, cep: e.target.value})} placeholder="00000-000" className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Data de Nascimento</label>
                  <input type="date" value={editingStudent.birthDate} onChange={(e) => setEditingStudent({...editingStudent, birthDate: e.target.value})} className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors css-color-scheme-dark" style={{ colorScheme: 'dark' }} />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Status</label>
                  <select value={editingStudent.status} onChange={(e) => setEditingStudent({...editingStudent, status: e.target.value})} className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors appearance-none">
                    <option value="Ativo">Ativo</option>
                    <option value="Inativo">Inativo</option>
                    <option value="Bloqueado">Bloqueado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Técnica</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsEditStudentTechniquesOpen(!isEditStudentTechniquesOpen)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[#1C1C1F] bg-[#121214] text-sm font-medium hover:zinc-800 transition-all text-zinc-200"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full ${techniques.find(t => t.label === editingStudent?.plan)?.bgDot || 'bg-zinc-500'}`}></span>
                        {editingStudent?.plan || 'Selecione'}
                      </div>
                      <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${isEditStudentTechniquesOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {isEditStudentTechniquesOpen && (
                      <div className="absolute top-full left-0 right-0 mt-2 p-1.5 flex flex-col gap-1 bg-[#121214] border border-[#1C1C1F] rounded-xl shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-200">
                        {techniques.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setEditingStudent({...editingStudent, plan: t.label});
                              setIsEditStudentTechniquesOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${editingStudent?.plan === t.label ? `${t.colorRing} ring-1 bg-[#1C1C1F] text-zinc-100` : 'bg-transparent text-zinc-400 hover:text-zinc-200 hover:bg-[#1C1C1F]/50'}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-3 h-3 rounded-full ${t.bgDot}`}></span>
                              {t.label}
                            </div>
                            {editingStudent?.plan === t.label && (
                              <span className={`w-4 h-4 rounded-full flex items-center justify-center ${t.bgChecked}`}>
                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={t.textChecked} />
                                </svg>
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Data de Vencimento</label>
                  <select value={editingStudent.dueDateDay || '15'} onChange={(e) => setEditingStudent({...editingStudent, dueDateDay: e.target.value, dueDate: `${e.target.value}/11/2025`})} className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors appearance-none">
                    <option value="5">Dia 5</option>
                    <option value="10">Dia 10</option>
                    <option value="15">Dia 15</option>
                    <option value="20">Dia 20</option>
                  </select>
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-zinc-400 mb-2">Observações / Anotações</label>
                <textarea value={editingStudent.notes} onChange={(e) => setEditingStudent({...editingStudent, notes: e.target.value})} rows={3} placeholder="Alergias, nível de experiência prévia, etc..." className="w-full bg-[#121214] border border-[#1C1C1F] rounded-xl p-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors resize-none"></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-[#1C1C1F]">
                <button 
                  type="button" 
                  onClick={() => setIsEditStudentModalOpen(false)}
                  className="px-6 h-11 border border-[#1C1C1F] bg-[#121214] rounded-full text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 h-11 bg-[#FFDE21] text-black rounded-full text-sm font-medium hover:bg-[#d4co50] transition-colors"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL AULAS A VENCER */}
      {isAulasAVencerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsAulasAVencerModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#0A0A0C] shrink-0">
              <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                  <AlertCircle className="w-4 h-4" />
                </div>
                Pacotes e aulas prestes a vencer ({aulasAVencerList.length})
              </h2>
              <button 
                onClick={() => setIsAulasAVencerModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="overflow-y-auto overflow-x-auto flex-1 relative bg-[#0C0C0E]">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead className="sticky top-0 bg-[#0C0C0E] z-10 border-b border-[#1C1C1F]">
                  <tr>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Nome</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Tipo de aula</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Aulas restantes</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Dias para vencer</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {aulasAVencerList.map((p) => (
                    <tr key={p.id} className="border-b border-[#1C1C1F]/50 hover:bg-[#121214]/50 transition-colors group">
                      <td className="py-4 px-6">
                        <p className="text-sm font-medium text-zinc-200">{p.name}</p>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-sm text-zinc-300">{p.type}</p>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-zinc-300 bg-[#121214] px-3 py-1 rounded-full border border-[#1C1C1F]">{p.remaining}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs text-red-500 bg-red-500/10 px-2 py-1 rounded-md font-medium border border-red-500/20">{p.daysToExpiration} dias</span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                          <button 
                            className="bg-[#1C1C1F] hover:bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-[#27272A]"
                            onClick={() => handleWhatsApp(p.phone, `Olá ${p.name}, suas ${p.remaining} aulas restantes vencem em ${p.daysToExpiration} dias! Agende suas aulas e não perca seu pacote. 🏄‍♂️`)}
                          >
                            Enviar lembrete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 border-t border-[#1C1C1F] bg-[#0A0A0C] shrink-0">
              <button 
                onClick={() => handleWhatsApp('5511000000000', 'Mensagem em massa...')}
                className="w-full flex items-center justify-center gap-2 px-4 h-11 bg-zinc-100 text-zinc-900 rounded-xl text-sm font-medium hover:bg-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar lembretes para todos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ANIVERSARIANTES */}
      {isAniversariantesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsAniversariantesModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#0A0A0C] shrink-0">
              <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FFDE21]/10 flex items-center justify-center text-[#FFDE21]">
                  <Gift className="w-4 h-4" />
                </div>
                Aniversariantes do Mês ({aniversariantesList.length})
              </h2>
              <button 
                onClick={() => setIsAniversariantesModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="overflow-y-auto overflow-x-auto flex-1 relative bg-[#0C0C0E]">
              <table className="w-full text-left border-collapse min-w-[400px]">
                <thead className="sticky top-0 bg-[#0C0C0E] z-10 border-b border-[#1C1C1F]">
                  <tr>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Nome</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Data</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {aniversariantesList.map((a) => (
                    <tr key={a.id} className="border-b border-[#1C1C1F]/50 hover:bg-[#121214]/50 transition-colors group">
                      <td className="py-4 px-6">
                        <p className="text-sm font-medium text-zinc-200">{a.name}</p>
                        <p className="text-xs text-zinc-500">{a.phone}</p>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-sm text-zinc-300 font-medium">{a.birthDate}</p>
                      </td>
                      <td className="py-4 px-6">
                        <button 
                          className="bg-[#FFDE21]/10 hover:bg-[#FFDE21]/20 text-[#FFDE21] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors border border-[#FFDE21]/20"
                          onClick={() => handleWhatsApp(a.phone, `🎂 Feliz aniversário, ${a.name}! A escola de surf E Teambispo deseja um dia incrível para você! 🏄‍♂️`)}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Enviar parabéns
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 border-t border-[#1C1C1F] bg-[#0A0A0C] shrink-0">
              <button className="w-full flex items-center justify-center gap-2 px-4 h-11 bg-[#FFDE21] text-black rounded-xl text-sm font-medium hover:bg-[#d4co50] transition-colors">
                <Gift className="w-4 h-4" />
                Enviar mensagem para todos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INATIVOS */}
      {isInativosModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsInativosModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#0A0A0C] shrink-0">
              <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                  <UserPlus className="w-4 h-4" />
                </div>
                Alunos Inativos (+30 dias)
              </h2>
              <button 
                onClick={() => setIsInativosModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="overflow-y-auto overflow-x-auto flex-1 relative bg-[#0C0C0E]">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead className="sticky top-0 bg-[#0C0C0E] z-10 border-b border-[#1C1C1F]">
                  <tr>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Nome</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Último acesso</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Dias Inativo</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Técnica</th>
                    <th className="py-4 px-6 text-xs font-medium text-zinc-500">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {inativosList.map((i) => (
                    <tr key={i.id} className="border-b border-[#1C1C1F]/50 hover:bg-[#121214]/50 transition-colors group">
                      <td className="py-4 px-6">
                        <p className="text-sm font-medium text-zinc-200">{i.name}</p>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-sm text-zinc-300">{i.lastAccess}</p>
                      </td>
                      <td className="py-4 px-6">
                         <span className="text-xs text-zinc-400 bg-zinc-800 px-2 py-1 rounded-md font-medium border border-zinc-700">{i.diasSemAula} dias</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`text-sm px-3 py-1 rounded-full border ${getBadgeClass(i.plan)}`}>{i.plan}</span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                           <button 
                            className="bg-[#1C1C1F] hover:bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center transition-colors border border-[#27272A]"
                            onClick={() => handleWhatsApp(i.phone, `Olá ${i.name}, sentimos sua falta nas aulas! Vamos reativar sua matrícula?`)}
                           >
                            Mensagem
                          </button>
                          <button className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-emerald-500/20">
                            Reativar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ADICIONAR CRÉDITOS */}
      {isAddCreditosModalOpen && studentForCreditos && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsAddCreditosModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#0A0A0C]">
              <h2 className="text-xl font-semibold text-zinc-100">Adicionar Aulas</h2>
              <button 
                onClick={() => setIsAddCreditosModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAdicionarCreditos} className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-zinc-400 mb-2">Aluno</label>
                <div className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 flex items-center text-sm text-zinc-500">
                  {studentForCreditos.name}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-zinc-400 mb-2">Quantidade de Aulas</label>
                <input 
                  required 
                  type="number" 
                  min="1"
                  value={qtdCreditos}
                  onChange={(e) => setQtdCreditos(e.target.value)}
                  placeholder="Ex: 5" 
                  className="w-full h-11 bg-[#121214] border border-[#1C1C1F] rounded-xl px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors" 
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#1C1C1F]">
                <button 
                  type="button" 
                  onClick={() => setIsAddCreditosModalOpen(false)}
                  className="px-6 h-11 border border-[#1C1C1F] bg-[#121214] rounded-full text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 h-11 bg-[#FFDE21] text-black rounded-full text-sm font-medium hover:bg-[#d4co50] transition-colors disabled:opacity-50"
                  disabled={!qtdCreditos}
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SETTINGS MODAL */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsSettingsModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#121214] rounded-t-3xl">
              <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#FFDE21]" /> Configurações de Alunos
              </h2>
              <button 
                onClick={() => setIsSettingsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121214] border border-[#1C1C1F] flex items-center justify-center text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              
              <div className="p-5 rounded-2xl border border-[#1C1C1F] bg-[#121214]">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h3 className="text-zinc-100 font-medium mb-1">Exclusão de Alunos Temporários/Avulsos</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      Ative para remover automaticamente alunos temporários do sistema após um período de inatividade.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer mt-1">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={autoDeleteOffices}
                      onChange={(e) => setAutoDeleteOffices(e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                  </label>
                </div>
                {autoDeleteOffices && (
                  <div className="animate-in fade-in slide-in-from-top-2 pt-4 border-t border-[#1C1C1F]">
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Excluir após (dias de inatividade)</label>
                    <select 
                      value={autoDeleteOfficesDays}
                      onChange={(e) => setAutoDeleteOfficesDays(e.target.value)}
                      className="w-full h-10 bg-[#0A0A0C] border border-[#27272A] rounded-xl px-3 text-sm text-zinc-300 focus:outline-none focus:border-[#FFDE21] mb-4"
                    >
                      <option value="15">15 dias</option>
                      <option value="30">30 dias</option>
                      <option value="60">60 dias</option>
                      <option value="90">90 dias</option>
                    </select>

                    <button 
                      onClick={() => {
                        const confirmacao = window.confirm(`Tem certeza que deseja forçar a limpeza de alunos inativos há mais de ${autoDeleteOfficesDays} dias agora?`);
                        if (confirmacao) {
                          setStudents(students.filter(s => s.status !== 'Off' && s.status !== 'Inativo'));
                          alert('Limpeza realizada com sucesso!');
                        }
                      }}
                      className="w-full h-10 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl text-sm font-medium hover:bg-red-500/20 transition-colors"
                    >
                      Executar Limpeza Manual Agora
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between gap-4 p-5 rounded-2xl border border-[#1C1C1F] bg-[#121214]">
                <div>
                  <h3 className="text-zinc-100 font-medium mb-1">Mudar para Inativo Automaticamente</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Muda automaticamente o status de alunos Ativos para Inativos caso não participem de aulas por mais de 30 dias.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer mt-1">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    defaultChecked={true}
                  />
                  <div className="w-11 h-6 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                </label>
              </div>

              <div className="flex items-start justify-between gap-4 p-5 rounded-2xl border border-[#1C1C1F] bg-[#121214]">
                <div>
                  <h3 className="text-zinc-100 font-medium mb-1">Contato de Emergência Obrigatório</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Exige o preenchimento de um contato de emergência ao cadastrar novos alunos.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer mt-1">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={requireEmergencyContact}
                    onChange={(e) => setRequireEmergencyContact(e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                </label>
              </div>

              <div className="flex items-start justify-between gap-4 p-5 rounded-2xl border border-[#1C1C1F] bg-[#121214]">
                <div>
                  <h3 className="text-zinc-100 font-medium mb-1">Ocultar Inativos por Padrão</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Alunos inativos não aparecerão na listagem principal a menos que o filtro esteja ativo.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer mt-1">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={hideInactiveByDefault}
                    onChange={(e) => setHideInactiveByDefault(e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                </label>
              </div>

              <div className="p-5 rounded-2xl border border-[#1C1C1F] bg-[#121214]">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h3 className="text-zinc-100 font-medium mb-1 flex items-center gap-2">
                      Bônus de Aniversário <Gift className="w-4 h-4 text-[#FFDE21]" />
                    </h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      Concede 1 aula bônus e envia um aviso para o aluno no dia do seu aniversário.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer mt-1">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={enableBirthdayBonus}
                      onChange={(e) => setEnableBirthdayBonus(e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-[#1C1C1F] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFDE21]"></div>
                  </label>
                </div>
                
                {enableBirthdayBonus && (
                  <div className="animate-in fade-in slide-in-from-top-2 pt-4 border-t border-[#1C1C1F]">
                    <label className="block text-sm font-medium text-zinc-400 mb-2">Mensagem do Comunicado</label>
                    <textarea 
                      value={birthdayBonusMessage}
                      onChange={(e) => setBirthdayBonusMessage(e.target.value)}
                      rows={3}
                      className="w-full bg-[#0A0A0C] border border-[#27272A] rounded-xl p-3 text-sm text-zinc-300 focus:outline-none focus:border-[#FFDE21] resize-none"
                    />
                    <div className="mt-2 text-xs text-zinc-500 bg-[#27272A]/30 p-2 rounded-lg border border-[#27272A]">
                      <strong>Implementação:</strong> Diariamente o sistema (Supabase via pg_cron às 00:00) verificará os alunos aniversariantes. Se ativado: <br/>
                      1. Adiciona +1 aula ao saldo de alunos Ativos. <br/>
                      2. Manda a mensagem configurada. Alunos Inativos/Off receberão apenas mensagem simples de parabéns.
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* SUCCESS TOAST */}
      {successMessage && (
        <div className="fixed bottom-8 right-8 bg-[#1C1A1B] border border-[#FFDE21]/30 text-[#FFDE21] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 fade-in duration-300 z-50">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-medium">Aluno cadastrado com sucesso!</span>
        </div>
      )}
    </div>
  );
}
