"use client";

import { useState } from 'react';
import { Calendar, Users, Clock, Check, X, ChevronLeft, ChevronRight, Plus, MapPin, Search, ChevronDown, Calendar as CalendarIcon, Info, Trash2, AlertCircle } from 'lucide-react';

// Tipos
type Student = {
  name: string;
  status: 'Confirmado' | 'Cancelado';
  present?: boolean;
  isCurrentUser?: boolean;
  belt?: string;
};

type ClassSlot = {
  id: string;
  time: string;
  isAvailable: boolean;
  capacity: number;
  students: Student[];
};

const daysOfWeek = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
const mockNames = ['João Silva', 'Maria Santos', 'Pedro Costa', 'Ana Clara', 'Lucas Mendes'];

const mockStudentsInfo: Record<string, string> = {
  'João Silva': 'Branca',
  'Maria Santos': 'Azul',
  'Pedro Costa': 'Amarela',
  'Ana Clara': 'Roxa',
  'Lucas Mendes': 'Preta',
  'Carlos Silva': 'Azul',
  'Fernanda Souza': 'Branca',
  'Roberto Almeida': 'Marrom',
  'Você': 'Verde'
};

const getBeltColor = (belt?: string) => {
  switch(belt?.toLowerCase()) {
    case 'branca': return 'bg-[#1C1C1F] text-zinc-300 border-[#27272A]';
    case 'azul': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    case 'amarela': return 'bg-yellow-500/10 text-[#FFDE21] border-yellow-500/20';
    case 'roxa': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    case 'marrom': return 'bg-amber-700/10 text-amber-500 border-amber-700/20';
    case 'preta': return 'bg-black text-zinc-300 border-zinc-800';
    case 'verde': return 'bg-green-500/10 text-green-400 border-green-500/20';
    default: return 'bg-[#1C1C1F] text-zinc-300 border-[#27272A]';
  }
};

// Map Javascript getDay() (0-6) to Supabase 'dia_semana' values
const dayIndexToName = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

import { supabase } from '@/lib/supabase';
import { useEffect } from 'react';

export function CalendarioPage() {
  const [currentUserRole, setCurrentUserRole] = useState<'Administrador' | 'Professor' | 'Aluno'>('Administrador');
  const [currentDateObj, setCurrentDateObj] = useState(new Date()); // Começa no mês atual
  
  const currentMonth = currentDateObj.getMonth();
  const currentYear = currentDateObj.getFullYear();
  const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  
  const [monthData, setMonthData] = useState<{ date: Date; slots: ClassSlot[] }[]>([]);
  const [selectedDate, setSelectedDate] = useState<{ date: Date, slots: ClassSlot[] } | null>(null);
  
  // Aluno state
  const [studentCredits, setStudentCredits] = useState(4);
  const [studentNotifications, setStudentNotifications] = useState<string[]>([]);
  
  const loadMonthData = async (year: number, month: number) => {
    try {
      const { data: availabilities, error } = await supabase
        .from('disponibilidade')
        .select('*');

      if (error) throw error;

      const dates: { date: Date; slots: ClassSlot[] }[] = [];
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      
      for (let i = 1; i <= daysInMonth; i++) {
        const slots: ClassSlot[] = [];
        const date = new Date(year, month, i);
        const dayOfWeekIndex = date.getDay();
        const dayName = dayIndexToName[dayOfWeekIndex];
        
        // Obter configurações para este dia da semana que estão disponíveis e ativas
        const configsForDay = availabilities?.filter(a => a.dia === dayName && a.is_available) || [];

        configsForDay.forEach((conf, j) => {
          const time = conf.hora.substring(0, 5); // Ex: '06:30:00' -> '06:30'
          const capacity = conf.capacity || 3;
          
          // Mantendo mock students por agora para testar visualmente - em um cenário real seriam buscados de 'agendamentos'
          const enrolled = Math.floor(Math.random() * (capacity + 1));
          
          const students: Student[] = [];
          for(let k=0; k<enrolled; k++) {
             const studentName = mockNames[Math.floor(Math.random() * mockNames.length)];
             students.push({
                name: studentName,
                status: 'Confirmado',
                present: false,
                belt: mockStudentsInfo[studentName] || 'Branca'
             });
          }
          
          slots.push({
            id: `class-${i}-${time.replace(':','-')}`,
            time,
            isAvailable: true, // Já filtramos por a.is_available acima
            capacity,
            students
          });
        });

        // Ordenar por horário
        slots.sort((a, b) => a.time.localeCompare(b.time));
        
        dates.push({
          date,
          slots
        });
      }
      
      setMonthData(dates);
      
      // Update selected date if one is open to show the new slots
      if (selectedDate) {
        const newSelectedData = dates.find(d => d.date.getDate() === selectedDate.date.getDate());
        if (newSelectedData) {
          setSelectedDate({
             date: newSelectedData.date,
             slots: newSelectedData.slots
          });
        }
      }
    } catch (e) {
      console.error("Erro ao puxar dados no calendário:", e);
    }
  };

  useEffect(() => {
    loadMonthData(currentYear, currentMonth);

    // Subscribe to real-time changes on the disponibilidade table
    const subscription = supabase
      .channel('disponibilidade_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'disponibilidade' }, 
        () => {
          loadMonthData(currentYear, currentMonth);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [currentYear, currentMonth]);
  
  // View mode
  const [calendarView, setCalendarView] = useState<'Dia' | 'Semana' | 'Mês'>('Mês');
  
  // Confirmation Modal & Admin Scheduling
  const [dateToCancelAll, setDateToCancelAll] = useState<Date | null>(null);
  const [isAgendarModalOpen, setIsAgendarModalOpen] = useState(false);
  const [newScheduleData, setNewScheduleData] = useState({ date: 1, time: '06:30', studentName: '' });

  // Professional Popups
  const [notificationPopup, setNotificationPopup] = useState<{
    title: string;
    description: string;
    type: 'success' | 'error' | 'warning';
  } | null>(null);

  const showNotification = (title: string, description: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setNotificationPopup({ title, description, type });
  };

  const showSuccess = (msg: string) => {
    showNotification('Sucesso', msg, 'success');
  };

  const handlePrevMonth = () => {
    const newDate = new Date(currentYear, currentMonth - 1, 1);
    setCurrentDateObj(newDate);
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentYear, currentMonth + 1, 1);
    setCurrentDateObj(newDate);
    setSelectedDate(null);
  };
  
  const handleGoToToday = () => {
    const newDate = new Date();
    setCurrentDateObj(newDate);
    setSelectedDate(null);
  };

  const handleAdminSchedule = () => {
     if(!newScheduleData.studentName) {
        alert("Preencha o nome do aluno");
        return;
     }
     const dateIndex = newScheduleData.date - 1;
     
     const newMonthData = [...monthData];
     const dayData = newMonthData[dateIndex];
     
     if (!dayData) {
         showSuccess('Dia inválido.');
         return;
     }

     let targetSlotIndex = dayData.slots.findIndex(s => s.time === newScheduleData.time);
     if(targetSlotIndex === -1) {
        // create new slot
        dayData.slots.push({
           id: `class-${dateIndex}-${Date.now()}`,
           time: newScheduleData.time,
           isAvailable: true,
           capacity: 5,
           students: [{ name: newScheduleData.studentName, status: 'Confirmado', present: false, isCurrentUser: false, belt: mockStudentsInfo[newScheduleData.studentName] || 'Branca' }]
        });
        dayData.slots.sort((a, b) => a.time.localeCompare(b.time));
     } else {
        if(dayData.slots[targetSlotIndex].students.filter(s => s.status !== 'Cancelado').length >= dayData.slots[targetSlotIndex].capacity) {
             dayData.slots[targetSlotIndex].capacity += 1;
        }
        dayData.slots[targetSlotIndex].students.push({
            name: newScheduleData.studentName,
            status: 'Confirmado',
            present: false,
            isCurrentUser: false,
            belt: mockStudentsInfo[newScheduleData.studentName] || 'Branca'
        });
     }
     setMonthData(newMonthData);
     setIsAgendarModalOpen(false);
     showSuccess('Aula agendada pelo admin com sucesso!');
     setNewScheduleData({ date: 1, time: '06:30', studentName: '' });
  };

  // Preencher grid do calendário principal
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  // 0=DOM, 1=SEG ... 6=SAB
  // Se quisermos que a semana comece na segunda, 0=SEG, 6=DOM
  const startingEmptyDays = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; 
  const blankCells = Array(startingEmptyDays).fill(null);

  const handleBookClass = (dateIndex: number, slotId: string) => {
    if (studentCredits <= 0) {
       showNotification('Créditos Insuficientes', 'Você não possui créditos para agendar esta aula.', 'error');
       return;
    }

    const classDate = new Date(currentYear, currentMonth, dateIndex + 1);
    const deadline = new Date(classDate);
    deadline.setDate(deadline.getDate() - 1);
    deadline.setHours(0, 0, 0, 0);
    
    if (new Date() >= deadline) {
       showNotification(
         'Aviso Importante', 
         'O agendamento para esta aula já está encerrado. As vagas se encerram às 00:00 do dia anterior à aula.', 
         'warning'
       );
       return;
    }
    
    const newMonthData = [...monthData];
    const dayData = newMonthData[dateIndex];
    const slotIndex = dayData.slots.findIndex(s => s.id === slotId);
    
    if (slotIndex !== -1 && dayData.slots[slotIndex].students.filter(s => s.status !== 'Cancelado').length < dayData.slots[slotIndex].capacity) {
      dayData.slots[slotIndex].students.push({
        name: 'Você',
        status: 'Confirmado',
        present: false,
        isCurrentUser: true,
        belt: mockStudentsInfo['Você']
      });
      setStudentCredits(prev => prev - 1);
      setMonthData(newMonthData);
      
      const classTimeString = dayData.slots[slotIndex].time;
      showNotification(
        'Aula Agendada!', 
        `Sua presença está confirmada para o dia ${dateIndex + 1} de ${monthNames[currentMonth]} às ${classTimeString}.`, 
        'success'
      );
    }
  };

  const handleCancelClass = (dateIndex: number, slotId: string, studentIndex: number, isSelf: boolean) => {
    const newMonthData = [...monthData];
    const dayData = newMonthData[dateIndex];
    const slotIndex = dayData.slots.findIndex(s => s.id === slotId);
    
    if (slotIndex !== -1) {
      if (isSelf) {
        // Regra: para desmarcar é permitida até as 17:00 do dia anterior.
        // Simulando a data atual como um "Agora" para verificação.
        const classDate = new Date(currentYear, currentMonth, dateIndex + 1);
        const deadline = new Date(classDate);
        deadline.setDate(deadline.getDate() - 1);
        deadline.setHours(17, 0, 0, 0);
        
        // Em um sistema real seria 'new Date()', mas aqui estamos usando o mock de Maio 2026. 
        // Vamos usar a data local mas respeitar a data da aula
        const tryDate = new Date();
        const nowMs = tryDate.getTime();
        
        // Apenas como demonstração visual, se o dia da aula for menor que o dia simulado (HOJE simulado em currentObj+algo), bloqueia.
        // Mas a regra deve rodar.
        if (tryDate > deadline) {
           showNotification(
             'Aviso Importante', 
             'Você só pode desmarcar uma aula até as 17:00 do dia anterior.', 
             'warning'
           );
           return;
        }
      }

      const student = dayData.slots[slotIndex].students[studentIndex];
      student.status = 'Cancelado';
      student.present = false;
      
      setMonthData(newMonthData);
      const classTimeString = dayData.slots[slotIndex].time;
      
      if (isSelf) {
        setStudentCredits(prev => prev + 1);
        showNotification(
          'Aula Cancelada', 
          `Sua aula do dia ${dateIndex + 1} às ${classTimeString} foi cancelada. Seu crédito foi retornado!`, 
          'success'
        );
      } else {
        setStudentNotifications(prev => [`Sua aula do dia ${dateIndex + 1} de ${monthNames[currentMonth]} às ${dayData.slots[slotIndex].time} foi cancelada pelo administrador.`, ...prev]);
        showNotification(
          'Cancelamento pelo Administrador', 
          `A aula do aluno foi cancelada com sucesso. Uma notificação foi enviada a ele.`, 
          'success'
        );
      }
    }
  };

  const handleRemoveStudent = (dateIndex: number, slotId: string, studentIndex: number) => {
    const newMonthData = [...monthData];
    const dayData = newMonthData[dateIndex];
    const slotIndex = dayData.slots.findIndex(s => s.id === slotId);
    
    if (slotIndex !== -1) {
      dayData.slots[slotIndex].students.splice(studentIndex, 1);
      setMonthData(newMonthData);
      showSuccess('Registro do aluno excluído permanentemente.');
    }
  };

  const handleCancelAllForDay = (date: Date) => {
    setDateToCancelAll(date);
  };

  const handleConfirmCancelAllForDay = () => {
    if (dateToCancelAll) {
      const dateIndex = dateToCancelAll.getDate() - 1;
      const newMonthData = [...monthData];
      const dayData = newMonthData[dateIndex];
      
      if (dayData) {
        let canceledCount = 0;
        const newSlots = dayData.slots.map(slot => {
          const newStudents = slot.students.map(student => {
            if (student.status !== 'Cancelado') {
              setStudentNotifications(prev => [`Sua aula do dia ${dateIndex + 1} de ${monthNames[currentMonth]} às ${slot.time} foi cancelada pelo administrador.`, ...prev]);
              canceledCount++;
              return { ...student, status: 'Cancelado' as const, present: false };
            }
            return student;
          });
          return { ...slot, students: newStudents, isAvailable: false };
        });
        newMonthData[dateIndex] = { ...dayData, slots: newSlots };
        setMonthData(newMonthData);
        setSelectedDate({ date: dateToCancelAll, slots: newSlots });
        showSuccess(`${canceledCount} agendamento(s) cancelado(s) neste dia. As aulas foram marcadas como indisponíveis.`);
      }
      setDateToCancelAll(null);
    }
  };

  const handleMarkPresence = (dateIndex: number, slotId: string, studentIndex: number) => {
    const newMonthData = [...monthData];
    const dayData = newMonthData[dateIndex];
    const slotIndex = dayData.slots.findIndex(s => s.id === slotId);
    
    if (slotIndex !== -1) {
      const st = dayData.slots[slotIndex].students[studentIndex];
      st.present = !st.present;
      setMonthData(newMonthData);
      showSuccess(st.present ? 'Presença confirmada!' : 'Presença removida.');
    }
  };

  const userHasBooked = (slot: ClassSlot) => {
     return slot.students.some(s => s.isCurrentUser || s.name === 'Você');
  };

  // Render do dot baseado no status
  const getSlotDot = (slot: ClassSlot) => {
    const isClosed = !slot.isAvailable;
    const activeCount = slot.students.filter(s => s.status !== 'Cancelado').length;
    const isFull = activeCount >= slot.capacity;
    
    if (isClosed) return "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]";
    if (isFull) return "bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]";
    return "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]";
  };

  return (
    <div className="max-w-[1400px] mx-auto h-[calc(100vh-100px)] overflow-hidden flex flex-col pt-4">
      
      {notificationPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm shadow-2xl transition-all" onClick={() => setNotificationPopup(null)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 fade-in duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`p-6 flex flex-col items-center text-center border-b border-[#1C1C1F] ${
              notificationPopup.type === 'success' ? 'bg-emerald-500/5' : 
              notificationPopup.type === 'warning' ? 'bg-yellow-500/5' : 'bg-red-500/5'
            }`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                notificationPopup.type === 'success' ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' : 
                notificationPopup.type === 'warning' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' : 
                'bg-red-500/20 text-red-500 border border-red-500/30'
              }`}>
                {notificationPopup.type === 'success' && <Check className="w-8 h-8" />}
                {notificationPopup.type === 'warning' && <AlertCircle className="w-8 h-8" />}
                {notificationPopup.type === 'error' && <X className="w-8 h-8" />}
              </div>
              <h2 className="text-xl font-bold text-zinc-100 mb-1">{notificationPopup.title}</h2>
              <p className="text-sm text-zinc-400 font-medium">
                {notificationPopup.description}
              </p>
            </div>
            <div className="p-4 bg-[#121214]">
              <button 
                onClick={() => setNotificationPopup(null)}
                className="w-full flex items-center justify-center h-12 bg-[#1C1C1F] text-zinc-300 hover:text-white hover:bg-[#27272A] rounded-2xl text-sm font-bold transition-all"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header & Role Switcher */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 shrink-0 gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 mb-1">Calendário</h1>
          <p className="text-sm text-zinc-500">Agende aulas e gerencie presenças</p>
        </div>
        
        <div className="flex space-x-2 bg-[#121214] p-1 rounded-xl w-fit border border-[#1C1C1F]">
          {['Administrador', 'Professor', 'Aluno'].map((role) => (
            <button
              key={role}
              onClick={() => {
                setCurrentUserRole(role as any);
                setSelectedDate(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                currentUserRole === role 
                  ? 'bg-zinc-800 text-white shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {currentUserRole === 'Aluno' && studentNotifications.length > 0 && (
        <div className="mb-6 space-y-2 shrink-0">
          {studentNotifications.map((notif, index) => (
            <div key={index} className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center shrink-0 text-red-500">
                  <X className="w-4 h-4" />
                </div>
                {notif}
              </div>
              <button onClick={() => setStudentNotifications(prev => prev.filter((_, i) => i !== index))} className="p-2 text-red-500/50 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6 flex-1 min-h-0">
        
        {/* LEFT COLUMN (25%) */}
        <div className="w-full md:w-1/4 flex flex-col gap-6 overflow-y-auto hide-scrollbar pb-6 pr-2">
          
          {(currentUserRole === 'Administrador' || currentUserRole === 'Professor') && (
            <button 
              onClick={() => setIsAgendarModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 h-12 bg-[#FFDE21] hover:bg-[#d4ca50] text-black rounded-xl font-bold transition-all shadow-sm"
            >
              <Plus className="w-5 h-5" />
              Agendar Aula
            </button>
          )}

          {/* Mini Calendar (Apenas visualização do mês) */}
          <div className="bg-[#0A0A0C] border border-[#1C1C1F] p-4 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-zinc-200">{monthNames[currentMonth]} {currentYear}</span>
              <div className="flex gap-1">
                <button onClick={handlePrevMonth} className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#1C1C1F] text-zinc-400"><ChevronLeft className="w-3 h-3" /></button>
                <button onClick={handleNextMonth} className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#1C1C1F] text-zinc-400"><ChevronRight className="w-3 h-3" /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center mb-1">
              {['S','T','Q','Q','S','S','D'].map((d, i) => <div key={i} className="text-[9px] font-bold text-zinc-500">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {blankCells.map((_, i) => <div key={`blank-${i}`} className="h-6"></div>)}
              {Array.from({length: new Date(currentYear, currentMonth + 1, 0).getDate()}).map((_, i) => {
                const dateData = monthData[i]?.date;
                const displaySlots = monthData[i]?.slots || [];
                const isClosed = displaySlots.length === 0;
                
                return (
                  <button 
                    key={i} 
                    onClick={() => {
                        if (dateData && !isClosed) setSelectedDate({ date: dateData, slots: currentUserRole === 'Aluno' ? displaySlots.filter(s => s.isAvailable) : displaySlots });
                    }}
                    className={`h-6 w-6 mx-auto flex items-center justify-center rounded-full text-xs transition-colors ${
                      dateData && dateData.getDate() === new Date().getDate() && dateData.getMonth() === new Date().getMonth() && dateData.getFullYear() === new Date().getFullYear() 
                      ? 'bg-[#FFDE21]/20 text-[#FFDE21] font-bold hover:bg-[#FFDE21]/30 cursor-pointer' 
                      : isClosed 
                        ? 'text-zinc-600 cursor-not-allowed opacity-50' 
                        : 'text-zinc-400 hover:bg-[#1C1C1F] hover:text-white cursor-pointer'
                    }`}
                  >
                    {i+1}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Student Credit */}
          {currentUserRole === 'Aluno' && (
            <div className="bg-[#121214] border border-[#27272A] p-5 rounded-2xl relative overflow-hidden">
               <div className="absolute -right-4 -bottom-4 opacity-5">
                 <CalendarIcon className="w-24 h-24" />
               </div>
               <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1 block relative">Meu Crédito</span>
               <div className="text-3xl font-bold text-[#FFDE21] relative">{studentCredits} <span className="text-sm font-medium text-zinc-400 normal-case">aulas restantes</span></div>
            </div>
          )}

          {/* Próximas Aulas List */}
          <div className="flex flex-col">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">Próximas aulas</h3>
            <div className="flex flex-col gap-2">
              {currentUserRole === 'Aluno' ? (
                 <>
                   {[1, 2].map((i) => (
                     <div key={i} className="bg-[#0A0A0C] border border-[#1C1C1F] p-3 rounded-xl flex items-center gap-3">
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                       <div className="flex flex-col">
                         <span className="text-sm font-semibold text-zinc-200">Ter, 08:30</span>
                         <span className="text-xs text-zinc-500">Jiu Jitsu - Todos Níveis</span>
                       </div>
                     </div>
                   ))}
                 </>
              ) : (
                <>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-[#0A0A0C] border border-[#1C1C1F] p-3 rounded-xl flex justify-between items-center group cursor-pointer hover:border-[#27272A] transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-zinc-300 w-10">10:30</span>
                        <div className="flex flex-col">
                          <span className="text-sm text-zinc-400">Lucas Mendes</span>
                        </div>
                      </div>
                      <Check className="w-4 h-4 text-emerald-500 opacity-50 group-hover:opacity-100" />
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
          
        </div>

        {/* RIGHT COLUMN (75%) */}
        <div className="w-full md:w-3/4 flex flex-col bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl overflow-hidden shadow-xl">
          
          {/* Header do Calendário */}
          <div className="flex items-center justify-between p-4 border-b border-[#1C1C1F] bg-[#121214]">
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-[#1C1C1F] border border-[#27272A] rounded-lg">
                <button onClick={handlePrevMonth} className="p-1.5 text-zinc-400 hover:text-white transition-colors border-r border-[#27272A]">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={handleNextMonth} className="p-1.5 text-zinc-400 hover:text-white transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-lg font-semibold text-zinc-100">{monthNames[currentMonth]} {currentYear}</h2>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-[#1C1C1F] border border-[#27272A] rounded-lg p-0.5">
                {(['Dia', 'Semana', 'Mês'] as const).map(view => (
                  <button 
                    key={view}
                    onClick={() => setCalendarView(view)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${calendarView === view ? 'bg-[#27272A] text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    {view}
                  </button>
                ))}
              </div>
              <button onClick={handleGoToToday} className="px-4 py-1.5 bg-[#1C1C1F] border border-[#27272A] text-zinc-300 hover:text-white rounded-lg text-sm font-medium transition-colors">
                Hoje
              </button>
            </div>
          </div>

          {/* Grid de Dias da Semana */}
          <div className={`grid border-b border-[#1C1C1F] bg-[#0A0A0C] ${calendarView === 'Dia' ? 'grid-cols-1' : 'grid-cols-7'}`}>
            {(() => {
              let displayDaysOfWeek = daysOfWeek;
              if (calendarView === 'Dia') {
                const targetDateObj = selectedDate ? selectedDate.date : (monthData[0]?.date || currentDateObj);
                const dayIndex = targetDateObj.getDay();
                const mapDayToLocal = dayIndex === 0 ? 6 : dayIndex - 1;
                displayDaysOfWeek = [daysOfWeek[mapDayToLocal]];
              }
              return displayDaysOfWeek.map((day, i) => (
                <div key={`${day}-${i}`} className="py-2.5 text-center text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-r border-[#1C1C1F] last:border-r-0">
                  {day}
                </div>
              ));
            })()}
          </div>

          {/* Grade de Dias */}
          <div className={`grid flex-1 auto-rows-fr overflow-y-auto hide-scrollbar bg-[#0A0A0C] ${calendarView === 'Dia' ? 'grid-cols-1' : 'grid-cols-7'}`}>
            {(() => {
              const allCells = [
                ...blankCells.map((_, i) => ({ isBlank: true, id: `blank-${i}`, data: null })),
                ...monthData.map((d, i) => ({ isBlank: false, id: `day-${i}`, data: d }))
              ];

              let gridCells = allCells;
              if (calendarView === 'Semana') {
                const targetDateObj = selectedDate ? selectedDate.date : (monthData[0]?.date || currentDateObj);
                const targetRowIndex = Math.floor((blankCells.length + targetDateObj.getDate() - 1) / 7);
                gridCells = allCells.slice(targetRowIndex * 7, targetRowIndex * 7 + 7);
              } else if (calendarView === 'Dia') {
                 const targetDateObj = selectedDate ? selectedDate.date : (monthData[0]?.date || currentDateObj);
                 const index = targetDateObj.getDate() - 1;
                 const dayData = monthData[index] || { date: targetDateObj, slots: [] };
                 gridCells = [{ isBlank: false, id: `day-${index}`, data: dayData }];
              }

              return gridCells.map((cell) => {
                if (cell.isBlank) {
                  return <div key={cell.id} className="border-r border-b border-[#1C1C1F] bg-[#121214]/30 pointer-events-none p-2 min-h-[100px]"></div>;
                }

                const data = cell.data!;
                const date = data.date;
                const today = new Date();
                const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
                
                // Filtrar slots de acordo com Role
                let displaySlots = data.slots;
                if (currentUserRole === 'Aluno') {
                  displaySlots = data.slots.filter(s => s.isAvailable);
                }
                
                const isClosed = displaySlots.length === 0;
                
                return (
                  <div 
                    key={cell.id} 
                    onClick={() => {
                    if (isClosed) return;
                    setSelectedDate({ date, slots: displaySlots });
                  }}
                  className={`border-r border-b border-[#1C1C1F] p-1.5 md:p-2.5 group transition-colors min-h-[100px] flex flex-col relative ${
                    isClosed ? 'bg-[#121214]/50 opacity-70 cursor-not-allowed' : 'hover:bg-[#121214] cursor-pointer'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-semibold ${
                      isToday ? 'bg-[#FFDE21] text-black' : isClosed ? 'text-zinc-600' : 'text-zinc-400 group-hover:text-zinc-200'
                    }`}>
                      {date.getDate()}
                    </span>
                    {isClosed && <span className="text-[8px] font-bold text-red-500/50 uppercase tracking-widest mt-1 mr-1">Fechado</span>}
                  </div>

                  {!isClosed && (
                    <div className="flex flex-col gap-1 overflow-hidden flex-1">
                      {(() => {
                        const maxVisibleSlots = calendarView === 'Mês' ? 3 : displaySlots.length;
                        const visibleSlots = displaySlots.slice(0, maxVisibleSlots);
                        const hiddenSlotsCount = displaySlots.length - maxVisibleSlots;
                        
                        return (
                          <>
                            {visibleSlots.map((slot, i) => {
                              const isStudentBooked = currentUserRole === 'Aluno' && userHasBooked(slot);
                              
                              return (
                                <div 
                                  key={slot.id} 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDate({ date, slots: displaySlots });
                                  }}
                                  className={`flex items-center gap-1.5 p-1 px-1.5 rounded transition-all overflow-hidden ${
                                    !slot.isAvailable 
                                      ? 'opacity-50 grayscale hover:bg-[#1C1C1F] border border-transparent bg-[#1C1C1F]' 
                                      : 'bg-[#1C1C1F] hover:bg-[#27272A] border border-transparent hover:border-[#3f3f46]'
                                  } ${
                                    isStudentBooked && slot.isAvailable ? 'border-[#FFDE21]/30 bg-[#FFDE21]/5' : ''
                                  }`}
                                  title={slot.students.map(s => s.name).join(', ')}
                                >
                                  <div className={`w-1.5 h-1.5 shrink-0 rounded-full ${getSlotDot(slot)}`}></div>
                                  <span className={`text-[10px] sm:text-xs font-medium truncate ${!slot.isAvailable ? 'line-through text-zinc-500' : 'text-zinc-300'}`}>
                                    {slot.time}
                                  </span>
                                  {!slot.isAvailable && <X className="w-2.5 h-2.5 text-zinc-500 ml-auto" />}
                                  {isStudentBooked && slot.isAvailable && <Check className="w-2.5 h-2.5 text-[#FFDE21] ml-auto" />}
                                </div>
                              )
                            })}
                            {hiddenSlotsCount > 0 && (
                              <div className="text-[10px] font-semibold text-zinc-500 pl-1 mt-1">
                                +{hiddenSlotsCount} mais
                              </div>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  )}
                </div>
              );
            });
          })()}
          </div>
        </div>
      </div>

      {/* MODAL / SIDEBAR DETALHES DO DIA */}
      {selectedDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm" onClick={() => setSelectedDate(null)}>
          <div 
            className="bg-[#0A0A0C] border-l border-[#1C1C1F] w-full max-w-md h-full shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-[#1C1C1F] flex justify-between items-start bg-[#121214]">
              <div>
                <h2 className="text-xl font-bold text-zinc-100 tracking-tight">
                  <span className="mr-2 text-zinc-500">{daysOfWeek[selectedDate.date.getDay() === 0 ? 6 : selectedDate.date.getDay() - 1]},</span>
                  {selectedDate.date.getDate()} de {monthNames[currentMonth]}
                </h2>
                <div className="flex items-center gap-1 mt-1 text-sm text-zinc-500 font-medium">
                   {selectedDate.slots.length} aulas programadas
                </div>
              </div>
              <div className="flex gap-2 items-center">
                {currentUserRole === 'Administrador' && selectedDate.slots.some(s => s.students.filter(st => st.status !== 'Cancelado').length > 0) && (
                   <button 
                     onClick={() => handleCancelAllForDay(selectedDate.date)}
                     className="px-3 py-1.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg text-sm font-bold transition-colors border border-red-500/20"
                   >
                     Cancelar Tudo
                   </button>
                )}
                <button 
                  onClick={() => setSelectedDate(null)}
                  className="w-8 h-8 rounded-full bg-[#1C1C1F] hover:bg-[#27272A] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer border border-[#27272A]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              
              {selectedDate.slots.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
                  <CalendarIcon className="w-12 h-12 mb-3 text-zinc-700" />
                  <p className="text-sm font-medium mb-4">Nenhuma aula neste dia.</p>
                  {(currentUserRole === 'Administrador' || currentUserRole === 'Professor') && (
                    <button 
                      onClick={() => {
                        setNewScheduleData({ date: selectedDate.date.getDate(), time: '06:30', studentName: '' });
                        setIsAgendarModalOpen(true);
                      }}
                      className="px-4 py-2 flex items-center justify-center gap-2 bg-[#FFDE21] text-black hover:bg-[#d4ca50] rounded-xl text-sm font-bold shadow-sm transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      Agendar Aula Manual
                    </button>
                  )}
                </div>
              ) : (
                selectedDate.slots.map((slot) => {
                  const isClosed = !slot.isAvailable;
                  const activeCount = slot.students.filter(s => s.status !== 'Cancelado').length;
                  const isFull = activeCount >= slot.capacity;
                  const isStudentBooked = currentUserRole === 'Aluno' && userHasBooked(slot);
                  const dateIndex = selectedDate.date.getDate() - 1; // índice base 0 no array monthData

                  return (
                    <div key={slot.id} className="bg-[#121214] border border-[#1C1C1F] rounded-2xl overflow-hidden hover:border-[#27272A] transition-colors">
                      {/* Cabecalho da aula */}
                      <div className="flex items-center justify-between p-4 border-b border-[#1C1C1F]">
                        <div className="flex items-center gap-3">
                          <div className={`w-2.5 h-2.5 rounded-full ${getSlotDot(slot)}`}></div>
                          <div>
                            <div className="text-sm font-bold text-zinc-200">{slot.time}</div>
                            <div className="text-xs text-zinc-500 mt-0.5">{slot.students.filter(s => s.status !== 'Cancelado').length}/{slot.capacity} alunos</div>
                          </div>
                        </div>
                        
                        {(currentUserRole === 'Administrador' || currentUserRole === 'Professor') && (
                          <div className="flex items-center">
                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                               {isClosed ? 'Fechado' : isFull ? 'Lotado' : 'Aberto'}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Lista de Alunos na Aula */}
                      <div className="p-2 space-y-1 bg-[#0A0A0C]/50">
                        {slot.students.length === 0 && (
                          <div className="p-3 text-center text-xs text-zinc-600 font-medium font-style: italic">
                            Nenhum aluno agendado
                          </div>
                        )}

                        {slot.students.map((student, sIdx) => (
                           <div key={sIdx} className={`flex items-center justify-between p-2 rounded-xl group hover:bg-[#1C1C1F] ${student.status === 'Cancelado' ? 'opacity-60 grayscale' : ''}`}>
                             <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-full bg-[#1C1C1F] border border-[#27272A] flex items-center justify-center text-zinc-300 text-xs font-bold">
                                 {student.name.charAt(0)}
                               </div>
                               <div>
                                 <div className={`text-sm font-medium ${student.isCurrentUser && student.status !== 'Cancelado' ? 'text-[#FFDE21]' : (student.status === 'Cancelado' ? 'text-zinc-500 line-through' : 'text-zinc-300')}`}>
                                   {student.name}
                                 </div>
                                 <div className="flex gap-2 items-center mt-1">
                                   {student.status === 'Cancelado' && (
                                     <span className="text-[10px] font-bold text-red-500 border border-red-500/20 bg-red-500/10 px-1.5 py-[2px] rounded uppercase">Cancelado</span>
                                   )}
                                   {student.status === 'Confirmado' && student.present && (
                                     <span className="text-[10px] font-bold text-emerald-500 border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-[2px] rounded uppercase">Presente</span>
                                   )}
                                   {student.status === 'Confirmado' && !student.present && (
                                     <span className="text-[10px] font-bold text-[#FFDE21] border border-[#FFDE21]/20 bg-[#FFDE21]/10 px-1.5 py-[2px] rounded uppercase">Confirmado</span>
                                   )}
                                   {student.belt && (
                                     <span className={`text-[10px] font-medium border px-2 py-0.5 rounded-full capitalize ${getBeltColor(student.belt)}`}>
                                       {student.belt}
                                     </span>
                                   )}
                                 </div>
                               </div>
                             </div>

                             {/* Ações por Perfil */}
                             {(currentUserRole === 'Administrador' || currentUserRole === 'Professor') && (
                               <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                 {student.status === 'Confirmado' && (
                                   <>
                                     <button 
                                       onClick={() => handleMarkPresence(dateIndex, slot.id, sIdx)}
                                       className={`p-1.5 rounded-lg border flex items-center gap-1 ${
                                         student.present 
                                         ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 hover:bg-emerald-500 hover:text-white' 
                                         : 'bg-[#121214] border-[#27272A] text-zinc-500 hover:text-emerald-500 hover:border-emerald-500/50'
                                       } transition-all`}
                                       title={student.present ? "Presença marcada. Desmarcar?" : "Marcar Presença"}
                                     >
                                       <Check className="w-3.5 h-3.5" />
                                     </button>
                                     <button 
                                       onClick={() => handleCancelClass(dateIndex, slot.id, sIdx, false)}
                                       className="p-1.5 rounded-lg bg-[#121214] border border-[#27272A] text-zinc-500 hover:text-red-500 hover:border-red-500/50 transition-all"
                                       title="Cancelar Aluno"
                                     >
                                       <X className="w-3.5 h-3.5" />
                                     </button>
                                   </>
                                 )}
                                 {student.status === 'Cancelado' && currentUserRole === 'Administrador' && (
                                    <button 
                                      onClick={() => handleRemoveStudent(dateIndex, slot.id, sIdx)}
                                      className="p-1.5 rounded-lg bg-[#121214] border border-[#27272A] text-zinc-500 hover:text-red-500 hover:border-red-500/50 transition-all"
                                      title="Excluir Registro Permanente"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                 )}
                               </div>
                             )}

                             {currentUserRole === 'Aluno' && student.isCurrentUser && (
                               <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                 {student.status === 'Confirmado' && (
                                   <button 
                                     onClick={() => handleCancelClass(dateIndex, slot.id, sIdx, true)}
                                      className="p-1.5 bg-[#121214] border border-[#27272A] rounded-lg text-zinc-500 hover:text-red-500 hover:border-red-500/30 transition-all"
                                      title="Cancelar agenda"
                                   >
                                     <X className="w-3.5 h-3.5" />
                                   </button>
                                 )}
                               </div>
                             )}
                           </div>
                        ))}
                      </div>

                      {/* Botão de Agendar (Apenas Aluno) */}
                      {currentUserRole === 'Aluno' && !isClosed && (
                        <div className="p-3 border-t border-[#1C1C1F]">
                          {!isStudentBooked && !isFull && (
                            <button 
                              onClick={() => handleBookClass(dateIndex, slot.id)}
                              className="w-full h-10 flex items-center justify-center gap-2 bg-[#FFDE21] text-black hover:bg-[#d4ca50] rounded-xl text-sm font-semibold transition-all shadow-sm"
                            >
                              <Check className="w-4 h-4" /> Agendar vaga
                            </button>
                          )}
                          {!isStudentBooked && isFull && (
                            <button disabled className="w-full h-10 bg-[#121214] border border-[#27272A] text-zinc-500 rounded-xl text-sm font-medium cursor-not-allowed">
                              Vagas esgotadas
                            </button>
                          )}
                        </div>
                      )}

                      {/* Botão de Add Aluno (Admin/Prof) */}
                      {(currentUserRole === 'Administrador' || currentUserRole === 'Professor') && !isFull && (
                        <div className="p-3 border-t border-[#1C1C1F]">
                          <button 
                             onClick={() => {
                               setNewScheduleData({ date: dateIndex + 1, time: slot.time, studentName: '' });
                               setIsAgendarModalOpen(true);
                             }}
                             className="w-full h-9 flex items-center justify-center gap-2 border border-dashed border-[#27272A] hover:border-[#FFDE21]/50 hover:bg-[#FFDE21]/5 hover:text-[#FFDE21] rounded-xl text-xs font-semibold text-zinc-500 transition-all"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Inscrever aluno
                          </button>
                        </div>
                      )}

                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADMIN AGENDAR AULA */}
      {isAgendarModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={() => setIsAgendarModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#1C1C1F] flex justify-between items-center bg-[#121214]">
              <h2 className="text-lg font-bold text-zinc-100">Agendar Aula Manual</h2>
              <button onClick={() => setIsAgendarModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Dia ({monthNames[currentMonth]})</label>
                <input 
                  type="number"
                  min={1} 
                  max={31}
                  value={newScheduleData.date}
                  onChange={(e) => setNewScheduleData({...newScheduleData, date: parseInt(e.target.value) || 1})}
                  className="w-full bg-[#121214] border border-[#27272A] rounded-xl p-3 text-zinc-200 focus:outline-none focus:border-[#FFDE21]/50"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Horário</label>
                <select
                  value={newScheduleData.time}
                  onChange={(e) => setNewScheduleData({...newScheduleData, time: e.target.value})}
                  className="w-full bg-[#121214] border border-[#27272A] rounded-xl p-3 text-zinc-200 focus:outline-none focus:border-[#FFDE21]/50"
                >
                  <option value="06:30">06:30</option>
                  <option value="07:30">07:30</option>
                  <option value="08:30">08:30</option>
                  <option value="09:30">09:30</option>
                  <option value="10:30">10:30</option>
                  <option value="15:30">15:30</option>
                  <option value="16:30">16:30</option>
                  <option value="17:30">17:30</option>
                  <option value="18:30">18:30</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Aluno</label>
                <select
                  value={newScheduleData.studentName}
                  onChange={(e) => setNewScheduleData({...newScheduleData, studentName: e.target.value})}
                  className="w-full bg-[#121214] border border-[#27272A] rounded-xl p-3 text-zinc-200 focus:outline-none focus:border-[#FFDE21]/50"
                >
                  <option value="" disabled>Selecione um aluno</option>
                  {mockNames.map((name, i) => (
                    <option key={i} value={name}>{name}</option>
                  ))}
                  <option value="Carlos Silva">Carlos Silva</option>
                  <option value="Fernanda Souza">Fernanda Souza</option>
                  <option value="Roberto Almeida">Roberto Almeida</option>
                </select>
              </div>
              
              <div className="pt-4">
                <button 
                  onClick={handleAdminSchedule}
                  className="w-full flex items-center justify-center gap-2 h-11 bg-[#FFDE21] text-black hover:bg-[#d4ca50] rounded-xl text-sm font-bold transition-all shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  Confirmar Agendamento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRM CANCEL ALL */}
      {dateToCancelAll && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={() => setDateToCancelAll(null)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#1C1C1F] bg-[#121214]">
              <h2 className="text-lg font-bold text-zinc-100 text-center">Cancelar todas as aulas?</h2>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-zinc-400 text-center">
                Tem certeza que deseja cancelar <strong className="text-red-400">TODAS</strong> as aulas do dia {dateToCancelAll.getDate()} de {monthNames[currentMonth]}? Os alunos inscritos serão notificados.
              </p>
              
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setDateToCancelAll(null)}
                  className="flex-1 flex items-center justify-center h-11 bg-[#1C1C1F] text-zinc-300 hover:bg-[#27272A] rounded-xl text-sm font-bold transition-all"
                >
                  Voltar
                </button>
                <button 
                  onClick={handleConfirmCancelAllForDay}
                  className="flex-1 flex items-center justify-center h-11 bg-red-500/20 text-red-500 hover:bg-red-500/30 border border-red-500/20 rounded-xl text-sm font-bold transition-all"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
