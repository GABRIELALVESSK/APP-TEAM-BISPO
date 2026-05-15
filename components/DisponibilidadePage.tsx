"use client";

import { useState, useEffect } from 'react';
import { Calendar, Plus, Save, Clock, ChevronDown, Check, X, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

// Tipos
type Slot = {
  id: string;
  day: string;
  period: string; // '06:30', etc.
  type?: string;
  isAvailable: boolean;
  capacity: number;
};


const daysOfWeek = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const initialPeriods = [
  { id: '06:30', label: '06:30', type: 'Manhã' },
  { id: '07:30', label: '07:30', type: 'Manhã' },
  { id: '08:30', label: '08:30', type: 'Manhã' },
  { id: '09:30', label: '09:30', type: 'Manhã' },
  { id: '10:30', label: '10:30', type: 'Manhã' },
  { id: '15:30', label: '15:30', type: 'Tarde' },
  { id: '16:30', label: '16:30', type: 'Tarde' }
];

const generateInitialSlots = (): Slot[] => {
  const slots: Slot[] = [];
  daysOfWeek.forEach(day => {
    initialPeriods.forEach(period => {
      const isAvailable = Math.random() > 0.3;
      const capacity = isAvailable ? Math.floor(Math.random() * 3) + 1 : 3;
      
      slots.push({
        id: `${day}-${period.id}`,
        day,
        period: period.id,
        type: period.type,
        isAvailable,
        capacity,
      });
    });
  });
  return slots;
};

export function DisponibilidadePage() {
  const [currentPeriods, setCurrentPeriods] = useState<any[]>(initialPeriods);
  const [currentSlots, setCurrentSlots] = useState<Slot[]>(generateInitialSlots());
  const [successMessage, setSuccessMessage] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [selectedDays, setSelectedDays] = useState<string[]>([daysOfWeek[0]]);
  const [newSlotTime, setNewSlotTime] = useState('');
  const [newSlotCapacity, setNewSlotCapacity] = useState('3');

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  const showError = (msg: string) => {
    setSuccessMessage(`Erro: ${msg}`);
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data: basePeriods, error: periodsError } = await supabase
        .from('horarios_base')
        .select('*');

      if (periodsError) throw periodsError;

      const { data: availabilities, error: availabilitiesError } = await supabase
        .from('disponibilidade')
        .select('*');

      if (availabilitiesError) throw availabilitiesError;

      let periods = currentPeriods;
      if (basePeriods && basePeriods.length > 0) {
        periods = basePeriods.map(p => ({
          id: p.hora.substring(0, 5),
          label: p.hora.substring(0, 5),
          type: p.turno || 'Manhã'
        })).sort((a, b) => a.id.localeCompare(b.id));
        setCurrentPeriods(periods);
      }

      // Preencher grid completa com false caso não tenha no DB
      let fullSlots: Slot[] = [];
      periods.forEach(p => {
        daysOfWeek.forEach(day => {
          const dbSlot = availabilities?.find(a => a.dia === day && a.hora.substring(0, 5) === p.id);
          fullSlots.push({
            id: `${day}-${p.id}`,
            day: day,
            period: p.id,
            type: p.type,
            isAvailable: dbSlot ? dbSlot.is_available : false,
            capacity: dbSlot ? dbSlot.capacity : 3,
          });
        });
      });
      setCurrentSlots(fullSlots);
    } catch (error) {
      console.error("Erro ao carregar dados do Supabase:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleAvailability = (slotId: string) => {
    let updatedSlots = currentSlots.map(slot => {
      if (slot.id === slotId) {
        return { ...slot, isAvailable: !slot.isAvailable };
      }
      return slot;
    });
    setCurrentSlots(updatedSlots);
    saveData(currentPeriods, updatedSlots);
  };

  const handleCapacityChange = (slotId: string, newCapacity: number) => {
    if (newCapacity < 1) return;
    let updatedSlots = currentSlots.map(slot => {
      if (slot.id === slotId) {
        return { ...slot, capacity: newCapacity };
      }
      return slot;
    });
    setCurrentSlots(updatedSlots);
    saveData(currentPeriods, updatedSlots);
  };

  const handleDeletePeriod = async (periodId: string) => {
    try {
      const { error: error1 } = await supabase.from('disponibilidade').delete().eq('hora', `${periodId}:00`);
      if (error1) throw error1;
      
      const { error: error2 } = await supabase.from('horarios_base').delete().eq('hora', `${periodId}:00`);
      if (error2) throw error2;
      
      setCurrentPeriods(currentPeriods.filter(p => p.id !== periodId));
      setCurrentSlots(currentSlots.filter(s => s.period !== periodId));
      showSuccess('Horário removido com sucesso!');
    } catch (error: any) {
      console.error("Erro ao remover horário", error);
      showError(error.message || "Erro ao remover.");
    }
  };

  const saveData = async (periods: any[], slots: any[]) => {
    try {
      // 1. Sync horarios_base
      const periodsToUpsert = periods.map(p => ({
        hora: `${p.id}:00`,
        turno: p.type || 'Manhã',
      }));
      if (periodsToUpsert.length > 0) {
        const { error: pError } = await supabase.from('horarios_base').upsert(periodsToUpsert, { onConflict: 'hora' });
        if (pError) throw pError;
      }

      // 2. Sync disponibilidade
      const slotsToUpsert = slots.map(slot => ({
        dia: slot.day,
        hora: `${slot.period}:00`,
        turno: slot.type || 'Manhã',
        is_available: slot.isAvailable,
        capacity: slot.capacity,
      }));
      if (slotsToUpsert.length > 0) {
        const { error: sError } = await supabase.from('disponibilidade').upsert(slotsToUpsert, { onConflict: 'dia,hora' });
        if (sError) throw sError;
      }

      showSuccess('Alterações salvas com sucesso!');
    } catch (error: any) {
      console.error("Erro ao salvar", error);
      showError(error.message || "Erro ao salvar no Supabase. Verifique se você executou o SQL.");
    }
  };

  const handleAddSubmit = () => {
    if (!newSlotTime) return;

    const timeLabel = newSlotTime;
    let updatedPeriods = [...currentPeriods];
    let updatedSlots = [...currentSlots];
    
    if (!updatedPeriods.some(p => p.id === timeLabel)) {
      const hour = parseInt(timeLabel.split(':')[0], 10);
      const type = hour < 12 ? 'Manhã' : hour < 18 ? 'Tarde' : 'Noite';
      updatedPeriods.push({ id: timeLabel, label: timeLabel, type });
      updatedPeriods.sort((a, b) => a.id.localeCompare(b.id));
      setCurrentPeriods(updatedPeriods);
      
      const addedSlots = daysOfWeek.map(day => ({
        id: `${day}-${timeLabel}`,
        day,
        period: timeLabel,
        type,
        isAvailable: selectedDays.includes(day),
        capacity: selectedDays.includes(day) ? parseInt(newSlotCapacity, 10) : 3,
      }));
      updatedSlots = [...currentSlots, ...addedSlots];
      setCurrentSlots(updatedSlots);
    } else {
      updatedSlots = currentSlots.map(slot => {
        if (selectedDays.includes(slot.day) && slot.period === timeLabel) {
          return { ...slot, isAvailable: true, capacity: parseInt(newSlotCapacity, 10) };
        }
        return slot;
      });
      setCurrentSlots(updatedSlots);
    }

    setIsAddModalOpen(false);
    setNewSlotTime('');
    setSelectedDays([daysOfWeek[0]]);
    setNewSlotCapacity('3');
    
    // Use directly the new data to save, bypassing closure snapshot issue
    saveData(updatedPeriods, updatedSlots);
  };

  const handleSave = async () => {
    saveData(currentPeriods, currentSlots);
  };

  const getStatusBadge = (slot: Slot) => {
    if (!slot.isAvailable) {
      return (
        <span className="flex items-center gap-1 text-[10px] font-bold text-red-500 uppercase tracking-wider">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
          FECHADO
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 uppercase tracking-wider">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
        ATIVO
      </span>
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20 relative font-sans">
      
      {successMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#FFDE21] text-black px-5 py-3.5 rounded-2xl shadow-[0_8px_30px_rgba(228,217,96,0.15)] flex items-center gap-3 animate-in slide-in-from-right-8 duration-300 font-medium">
          <div className="w-6 h-6 rounded-full bg-black/10 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" />
          </div>
          {successMessage}
        </div>
      )}

      {/* Top Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 mt-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 mb-1">Disponibilidade</h1>
          <p className="text-sm text-zinc-500">
            Gerencie os horários e vagas da escola
          </p>
        </div>
        
        <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
            <>
              <button 
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2 px-4 h-11 border border-[#FFDE21]/20 bg-[#FFDE21]/10 text-[#FFDE21] rounded-xl text-sm font-medium hover:bg-[#FFDE21]/20 transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar horário</span>
              </button>

              <button 
                onClick={handleSave}
                className="flex items-center gap-2 px-6 h-11 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors shrink-0"
              >
                <Check className="w-4 h-4 text-black" />
                <span>Salvar alterações</span>
              </button>
            </>
        </div>
      </div>

      {/* Grid de Horários Moderna */}
      <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto hide-scrollbar">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-[#121214] border-b border-[#1C1C1F]">
                <th className="p-2 w-16 border-r border-[#1C1C1F] text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-center sticky left-0 bg-[#121214] z-20 shadow-[2px_0_4px_rgba(0,0,0,0.1)]">Horário</th>
                {daysOfWeek.map(day => (
                  <th key={day} className="p-2 text-[10px] font-bold text-zinc-400 text-center border-r border-[#1C1C1F] min-w-[110px] last:border-r-0 uppercase tracking-wider">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentPeriods.map((period, index) => (
                <tr key={period.id} className={`border-b border-[#1C1C1F] last:border-b-0 ${index % 2 === 0 ? 'bg-[#0A0A0C]' : 'bg-[#0F0F11]'}`}>
                  <td className="p-1 border-r border-[#1C1C1F] bg-[#121214] align-middle sticky left-0 z-10 shadow-[2px_0_4px_rgba(0,0,0,0.1)]">
                    <div className="flex flex-col items-center text-center gap-0.5 group relative px-1 py-2">
                      <Clock className="w-3 h-3 text-zinc-600 mb-0.5" />
                      <span className="text-[11px] font-bold text-zinc-300 tracking-tight">{period.label}</span>
                        <button 
                          onClick={() => handleDeletePeriod(period.id)}
                          className="absolute -right-1 top-0 opacity-0 group-hover:opacity-100 hover:text-red-500 text-zinc-500 p-0.5 bg-[#121214] border border-[#1C1C1F] rounded-full shadow-sm transition-all"
                          title="Remover horário"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                    </div>
                  </td>
                  
                  {daysOfWeek.map(day => {
                    const slot = currentSlots.find(s => s.day === day && s.period === period.id);
                    if (!slot) return <td key={`${day}-${period.id}`} className="p-1 border-r border-[#1C1C1F]"></td>;

                    return (
                      <td key={slot.id} className="p-1.5 border-r border-[#1C1C1F] last:border-r-0 align-top">
                        <div className={`p-2 rounded-lg border transition-all duration-200 h-full flex flex-col gap-1.5 group ${
                          !slot.isAvailable 
                            ? 'border-transparent bg-[#121214]/40 opacity-50 hover:opacity-80' 
                            : 'border-[#27272A] bg-[#121214] hover:border-[#FFDE21]/30'
                        }`}>
                          
                          <div className="flex justify-between items-center gap-1">
                            {getStatusBadge(slot)}
                            
                            <label className="relative inline-flex items-center cursor-pointer scale-[0.6] origin-right ml-auto">
                              <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={slot.isAvailable}
                                onChange={() => handleToggleAvailability(slot.id)}
                              />
                              <div className="w-9 h-5 bg-[#27272A] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-black after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-300 after:border-gray-100 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#FFDE21] peer-checked:after:bg-black shadow-inner"></div>
                            </label>
                          </div>

                          {slot.isAvailable && (
                            <div className="mt-auto flex items-center justify-between border-t border-[#1C1C1F] pt-1.5">
                              <span className="text-[9px] font-medium text-zinc-500 uppercase tracking-widest">Cap:</span>
                              <div className="flex items-center bg-[#0A0A0C] border border-[#1C1C1F] rounded overflow-hidden">
                                <button 
                                  onClick={() => handleCapacityChange(slot.id, slot.capacity - 1)}
                                  className="w-5 h-5 flex items-center justify-center text-zinc-500 hover:text-white hover:bg-[#27272A] transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                                  disabled={slot.capacity <= 1}
                                >-</button>
                                <span className="text-[10px] font-bold text-zinc-200 w-4 text-center">{slot.capacity}</span>
                                <button 
                                  onClick={() => handleCapacityChange(slot.id, slot.capacity + 1)}
                                  className="w-5 h-5 flex items-center justify-center text-zinc-500 hover:text-white hover:bg-[#27272A] transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                                >+</button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legenda */}
      <div className="flex flex-wrap gap-4 mt-6 p-5 bg-[#0A0A0C] border border-[#1C1C1F] rounded-[24px] shadow-sm">
        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest w-full mb-1">Status</h4>
        <div className="flex flex-wrap gap-4">
          <div className="bg-[#121214] border border-[#27272A] px-4 py-2.5 rounded-xl flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
            <span className="text-sm font-medium text-zinc-300">Ativo</span>
          </div>
          <div className="bg-[#121214] border border-[#27272A] px-4 py-2.5 rounded-xl flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
            <span className="text-sm font-medium text-zinc-300">Fechado</span>
          </div>
        </div>
      </div>

      {/* Modal: Adicionar Horário */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={() => setIsAddModalOpen(false)}>
          <div 
            className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-[24px] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#121214]">
              <h2 className="text-xl font-bold text-zinc-100 tracking-tight">Adicionar Horário</h2>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#1C1C1F] hover:bg-[#27272A] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-zinc-400 mb-2">Dias da Semana</label>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        if (selectedDays.includes(d)) {
                          setSelectedDays(selectedDays.filter(day => day !== d));
                        } else {
                          setSelectedDays([...selectedDays, d]);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        selectedDays.includes(d) 
                          ? 'bg-[#FFDE21] text-black' 
                          : 'bg-[#121214] text-zinc-400 border border-[#27272A] hover:text-zinc-200'
                      }`}
                    >
                      {d.substring(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-zinc-400 mb-2">Horário</label>
                <input 
                  type="time" 
                  value={newSlotTime}
                  onChange={(e) => setNewSlotTime(e.target.value)}
                  className="w-full h-11 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors text-sm [color-scheme:dark]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-400 mb-2">Capacidade</label>
                <input 
                  type="number" 
                  min="1" 
                  value={newSlotCapacity}
                  onChange={(e) => setNewSlotCapacity(e.target.value)}
                  className="w-full h-11 bg-[#121214] border border-[#27272A] rounded-xl px-4 text-zinc-100 focus:outline-none focus:border-[#FFDE21] transition-colors text-sm"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 h-11 bg-[#1C1C1F] border border-[#27272A] text-zinc-300 hover:text-white rounded-xl text-sm font-medium hover:bg-[#27272A] transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleAddSubmit}
                  className="flex-1 h-11 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
