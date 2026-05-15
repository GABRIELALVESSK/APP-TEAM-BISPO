"use client";

import { useState, useEffect } from 'react';
import { 
  Waves, Thermometer, Wind, MapPin, Gauge, Sun, 
  CloudRain, Clock, CalendarDays, ExternalLink, 
  RefreshCw, Download, Navigation, ArrowRight, Cloud
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Chart } from 'react-chartjs-2';
import { supabase } from '@/lib/supabase';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PrevisaoDia {
  data: string;
  dia: string;
  onda_altura: number;
  onda_periodo: number;
  onda_direcao: string;
  mare_alta_horario: string;
  mare_alta_altura: number;
  mare_baixa_horario: string;
  mare_baixa_altura: number;
  vento_intensidade: number;
  vento_direcao: string;
  temperatura_agua: number;
  pressao: number;
  condicao: string;
  rating: 'excelente' | 'bom' | 'regular' | 'fraco';
}

interface WebhookData {
  atualizado_em: string;
  proxima_atualizacao: string;
  previsao: PrevisaoDia[];
}

const mockData: WebhookData = {
  atualizado_em: new Date().toISOString(),
  proxima_atualizacao: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
  previsao: [
    {
      data: "2026-05-07", dia: "Qua", onda_altura: 2.0, onda_periodo: 12, onda_direcao: "S",
      mare_alta_horario: "05:14/17:36", mare_alta_altura: 1.0, mare_baixa_horario: "08:36/21:00", mare_baixa_altura: 0.3,
      vento_intensidade: 14, vento_direcao: "NE", temperatura_agua: 24, pressao: 1012, condicao: "Ensolarado", rating: "bom"
    },
    {
      data: "2026-05-08", dia: "Qui", onda_altura: 1.8, onda_periodo: 10, onda_direcao: "SSE",
      mare_alta_horario: "05:15/20:09", mare_alta_altura: 1.1, mare_baixa_horario: "09:00/22:00", mare_baixa_altura: 0.2,
      vento_intensidade: 12, vento_direcao: "NE", temperatura_agua: 24, pressao: 1014, condicao: "Ensolarado", rating: "bom"
    },
    {
      data: "2026-05-09", dia: "Sex", onda_altura: 1.2, onda_periodo: 8, onda_direcao: "SE",
      mare_alta_horario: "06:00/18:30", mare_alta_altura: 0.9, mare_baixa_horario: "10:15/23:15", mare_baixa_altura: 0.4,
      vento_intensidade: 8, vento_direcao: "E", temperatura_agua: 23, pressao: 1015, condicao: "Parcialmente Nublado", rating: "regular"
    },
    {
      data: "2026-05-10", dia: "Sáb", onda_altura: 0.8, onda_periodo: 6, onda_direcao: "E",
      mare_alta_horario: "06:45/19:00", mare_alta_altura: 0.8, mare_baixa_horario: "11:30/23:45", mare_baixa_altura: 0.5,
      vento_intensidade: 16, vento_direcao: "SE", temperatura_agua: 23, pressao: 1010, condicao: "Chuva Leve", rating: "fraco"
    },
    {
      data: "2026-05-11", dia: "Dom", onda_altura: 2.5, onda_periodo: 14, onda_direcao: "S",
      mare_alta_horario: "07:30/19:45", mare_alta_altura: 1.2, mare_baixa_horario: "01:00/12:45", mare_baixa_altura: 0.1,
      vento_intensidade: 10, vento_direcao: "N", temperatura_agua: 22, pressao: 1008, condicao: "Ensolarado", rating: "excelente"
    },
    {
      data: "2026-05-12", dia: "Seg", onda_altura: 2.2, onda_periodo: 13, onda_direcao: "SSW",
      mare_alta_horario: "08:15/20:30", mare_alta_altura: 1.1, mare_baixa_horario: "02:00/13:30", mare_baixa_altura: 0.2,
      vento_intensidade: 12, vento_direcao: "NW", temperatura_agua: 22, pressao: 1009, condicao: "Poucas Nuvens", rating: "excelente"
    },
    {
      data: "2026-05-13", dia: "Ter", onda_altura: 1.6, onda_periodo: 9, onda_direcao: "SW",
      mare_alta_horario: "09:00/21:15", mare_alta_altura: 1.0, mare_baixa_horario: "02:45/14:15", mare_baixa_altura: 0.3,
      vento_intensidade: 18, vento_direcao: "SW", temperatura_agua: 21, pressao: 1012, condicao: "Nublado", rating: "regular"
    }
  ]
};

// Dados detalhados de maré para o gráfico suave (simulação intraday)
const mareDetalhada = [
  { time: '00:00', altura: 0.6 },
  { time: '03:00', altura: 0.8 },
  { time: '05:14', altura: 1.0, label: 'Preia-mar' },
  { time: '07:00', altura: 0.7 },
  { time: '08:36', altura: 0.5, label: 'Baixa-mar' },
  { time: '11:00', altura: 0.6 },
  { time: '14:00', altura: 0.8 },
  { time: '17:36', altura: 1.0, label: 'Preia-mar' },
  { time: '19:00', altura: 0.7 },
  { time: '21:00', altura: 0.3, label: 'Baixa-mar' },
  { time: '23:59', altura: 0.5 },
];

export function TabelaMaresPage() {
  const [data, setData] = useState<WebhookData>(mockData);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);

  useEffect(() => {
    const fetchLatestPrevisao = async () => {
      try {
        const { data: dbData, error } = await supabase
          .from('previsao_mares')
          .select('payload')
          .order('atualizado_em', { ascending: false })
          .limit(1)
          .single();

        if (dbData && dbData.payload) {
          setData(dbData.payload as WebhookData);
        }
      } catch (err) {
        console.warn('Usando dados simulados originais (Supabase offline/sem tabela)', err);
      }
    };

    fetchLatestPrevisao();

    // Inscricao em mudanças na tabela de previsao_mares para atualização real-time via Webhook n8n
    let channel: any;
    try {
      channel = supabase.channel('schema-db-changes')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'previsao_mares' }, (payload) => {
          console.log('Novo Webhook de Previsao Recebido!', payload.new);
          if (payload.new && payload.new.payload) {
            setData(payload.new.payload as WebhookData);
          }
        })
        .subscribe();
    } catch (e) {
      // ignore channel config errors when not set up completely
    }

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    // Simula requisição
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1500);
  };

  const getRatingBadge = (rating: string) => {
    switch(rating) {
      case 'excelente': return <span className="px-2 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-1">🟢 Excelente</span>;
      case 'bom': return <span className="px-2 py-1 bg-[#FFDE21]/10 text-[#FFDE21] border border-[#FFDE21]/20 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-1">🟡 Bom</span>;
      case 'regular': return <span className="px-2 py-1 bg-orange-500/10 text-orange-500 border border-orange-500/20 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-1">🟠 Regular</span>;
      case 'fraco': return <span className="px-2 py-1 bg-red-500/10 text-red-500 border border-red-500/20 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-1">🔴 Fraco</span>;
      default: return null;
    }
  };

  const getCondicaoIcon = (condicao: string) => {
    if (!condicao) return <Sun className="w-5 h-5 text-yellow-400" />;
    if (condicao.includes("Ensolarado")) return <Sun className="w-5 h-5 text-yellow-400" />;
    if (condicao.includes("Chuva")) return <CloudRain className="w-5 h-5 text-blue-400" />;
    if (condicao.includes("Nublado")) return <Cloud className="w-5 h-5 text-zinc-400" />;
    return <Sun className="w-5 h-5 text-yellow-400" />;
  };

  const currentDayInfo = data.previsao && data.previsao.length > 0 ? data.previsao[0] : mockData.previsao[0];

  return (
    <div className="flex flex-col h-full max-w-[1400px] mx-auto w-full animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 mb-1 flex items-center gap-2">
            <Waves className="w-6 h-6 text-[#FFDE21]" />
            Tabela de Marés e Previsão
          </h1>
          <p className="text-sm text-zinc-500 flex items-center gap-1.5">
            <MapPin className="w-4 h-4" /> Arpoador - Rio de Janeiro
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs text-zinc-500 bg-[#121214] px-3 py-1.5 rounded-lg border border-[#1C1C1F] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Atualizado: {new Date(data.atualizado_em).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
          </div>
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-[#121214] border border-[#27272A] text-zinc-300 rounded-xl text-sm font-medium hover:bg-[#1C1C1F] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
          <a 
            href="https://surfguru.com.br/previsao/brasil/rio-de-janeiro/rio-de-janeiro/praia-arpoador" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-[#FFDE21] text-black rounded-xl text-sm font-semibold hover:bg-[#d4ca50] transition-colors shadow-[0_0_15px_rgba(255,222,33,0.15)]"
          >
            <ExternalLink className="w-4 h-4" />
            Ver no SurfGuru
          </a>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl p-5 flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-colors"></div>
          <p className="text-sm text-zinc-400 font-medium flex items-center gap-1.5">
            <Thermometer className="w-4 h-4 text-blue-400" /> Temperatura da Água
          </p>
          <h3 className="text-3xl font-bold text-zinc-100">{currentDayInfo.temperatura_agua}°C</h3>
        </div>
        
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl p-5 flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-colors"></div>
          <p className="text-sm text-zinc-400 font-medium flex items-center gap-1.5">
            <Wind className="w-4 h-4 text-emerald-400" /> Vento Predominante
          </p>
          <h3 className="text-2xl font-bold text-zinc-100 flex items-end gap-2">
            {currentDayInfo.vento_intensidade} <span className="text-sm text-zinc-500 font-normal mb-1">km/h</span> {currentDayInfo.vento_direcao}
          </h3>
        </div>
        
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl p-5 flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-colors"></div>
          <p className="text-sm text-zinc-400 font-medium flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-purple-400" /> Pressão Atmosférica
          </p>
          <h3 className="text-2xl font-bold text-zinc-100 flex items-end gap-2">
            {currentDayInfo.pressao} <span className="text-sm text-zinc-500 font-normal mb-1">hPa</span>
          </h3>
        </div>
        
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl p-5 flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-yellow-500/10 rounded-full blur-xl group-hover:bg-yellow-500/20 transition-colors"></div>
          <p className="text-sm text-zinc-400 font-medium flex items-center gap-1.5">
            Condição
          </p>
          <div className="flex items-center gap-3">
             {getCondicaoIcon(currentDayInfo.condicao)}
             <h3 className="text-xl font-bold text-zinc-100">{currentDayInfo.condicao}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Gráfico 1: Altura e Período das Ondas */}
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl p-6">
          <h3 className="text-lg font-medium text-zinc-100 mb-6 flex items-center gap-2">
            <Waves className="w-5 h-5 text-[#FFDE21]" /> 
            Altura e Período das Ondas
          </h3>
          <div className="h-[300px] w-full">
            <Chart 
              type="bar"
              data={{
                labels: (data.previsao || mockData.previsao).map(d => d.dia),
                datasets: [
                  {
                    type: 'line' as const,
                    label: 'Período (s)',
                    data: (data.previsao || mockData.previsao).map(d => d.onda_periodo),
                    borderColor: '#60A5FA',
                    borderWidth: 2,
                    yAxisID: 'y1',
                    tension: 0.4,
                    pointBackgroundColor: '#121214',
                    pointBorderColor: '#60A5FA',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                  },
                  {
                    type: 'bar' as const,
                    label: 'Altura (m)',
                    data: (data.previsao || mockData.previsao).map(d => d.onda_altura),
                    backgroundColor: '#FFDE21',
                    borderRadius: 4,
                    barPercentage: 0.5,
                    yAxisID: 'y',
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                  mode: 'index',
                  intersect: false,
                },
                scales: {
                  x: {
                    grid: { display: false },
                    ticks: { color: '#71717A', font: { size: 12 } },
                    border: { display: false }
                  },
                  y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    grid: { color: '#27272A', drawTicks: false },
                    ticks: { color: '#71717A', font: { size: 12 } },
                    border: { display: false }
                  },
                  y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    grid: { display: false },
                    ticks: { color: '#71717A', font: { size: 12 } },
                    border: { display: false }
                  }
                },
                plugins: {
                  legend: {
                    labels: { color: '#A1A1AA', font: { size: 12 }, usePointStyle: true, pointStyle: 'circle' }
                  },
                  tooltip: {
                    backgroundColor: '#121214',
                    titleColor: '#A1A1AA',
                    bodyColor: '#E4E4E7',
                    borderColor: '#27272A',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 12,
                    displayColors: true,
                    boxPadding: 4,
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Gráfico 2: Maré Detalhada */}
        <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-zinc-100 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-blue-400 rotate-180" /> 
              Gráfico de Maré (Hoje)
            </h3>
            <div className="flex bg-[#121214] p-1 rounded-lg border border-[#1C1C1F]">
               <button className="px-3 py-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors">Ontem</button>
               <button className="px-3 py-1 bg-[#27272A] text-zinc-100 rounded text-xs shadow-sm">Hoje</button>
               <button className="px-3 py-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors">Amanhã</button>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <Line 
              data={{
                labels: mareDetalhada.map(d => d.time),
                datasets: [
                  {
                    label: 'Altura da Maré (m)',
                    data: mareDetalhada.map(d => d.altura),
                    borderColor: '#60A5FA',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    backgroundColor: (context) => {
                      const ctx = context.chart.ctx;
                      const gradient = ctx.createLinearGradient(0, 0, 0, context.chart.height);
                      gradient.addColorStop(0, 'rgba(96, 165, 250, 0.3)');
                      gradient.addColorStop(1, 'rgba(96, 165, 250, 0)');
                      return gradient;
                    },
                    pointBackgroundColor: '#121214',
                    pointBorderColor: '#60A5FA',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  x: {
                    grid: { display: false },
                    ticks: { color: '#71717A', font: { size: 12 } },
                    border: { display: false }
                  },
                  y: {
                    min: 0,
                    max: 1.5,
                    grid: { color: '#27272A', drawTicks: false },
                    ticks: { color: '#71717A', font: { size: 12 } },
                    border: { display: false }
                  }
                },
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: '#121214',
                    titleColor: '#A1A1AA',
                    bodyColor: '#E4E4E7',
                    borderColor: '#27272A',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 12,
                    displayColors: false,
                    callbacks: {
                      label: function(context) {
                        const idx = context.dataIndex;
                        const pt = mareDetalhada[idx];
                        let label = context.dataset.label + ': ' + context.parsed.y + 'm';
                        if (pt.label) {
                          label += ' (' + pt.label + ')';
                        }
                        return label;
                      }
                    }
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Tabela Completa */}
      <div className="bg-[#0A0A0C] border border-[#1C1C1F] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-[#1C1C1F] flex justify-between items-center bg-[#121214]/50">
          <h3 className="text-lg font-medium text-zinc-100 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-zinc-400" />
            Previsão Completa (7 Dias)
          </h3>
          <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-zinc-400 border border-[#27272A] rounded-lg hover:text-zinc-200 hover:bg-[#1C1C1F] transition-colors">
            <Download className="w-3.5 h-3.5" /> Exportar CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-400">
            <thead className="text-xs uppercase bg-[#121214] text-zinc-500 border-b border-[#1C1C1F]">
              <tr>
                <th className="px-6 py-4 font-semibold">Data</th>
                <th className="px-6 py-4 font-semibold">Onda (m)</th>
                <th className="px-6 py-4 font-semibold">Período (s)</th>
                <th className="px-6 py-4 font-semibold">Direção</th>
                <th className="px-6 py-4 font-semibold">Maré (Alta/Baixa)</th>
                <th className="px-6 py-4 font-semibold">Vento</th>
                <th className="px-6 py-4 font-semibold">Condição</th>
                <th className="px-6 py-4 font-semibold text-right">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1C1F]">
              {(data.previsao || []).map((dia, index) => (
                <tr key={index} className="hover:bg-[#121214]/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-zinc-200">
                    <span className="block">{dia.dia}</span>
                    <span className="text-xs text-zinc-500">{new Date(dia.data).toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})}</span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-white">
                    {dia.onda_altura.toFixed(1)}m
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${dia.onda_periodo >= 12 ? 'bg-emerald-500/10 text-emerald-500' : dia.onda_periodo >= 8 ? 'bg-[#FFDE21]/10 text-[#FFDE21]' : 'bg-red-500/10 text-red-500'}`}>
                      {dia.onda_periodo}s
                    </span>
                  </td>
                  <td className="px-6 py-4 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-zinc-500" /> {dia.onda_direcao}
                  </td>
                  <td className="px-6 py-4 text-xs font-mono">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-blue-400">A: {dia.mare_alta_horario}</span>
                      <span className="text-red-400">B: {dia.mare_baixa_horario}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {dia.vento_intensidade}km/h {dia.vento_direcao}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col items-center justify-center">
                      {getCondicaoIcon(dia.condicao)}
                      <span className="text-[10px] mt-1 text-center">{dia.condicao}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {getRatingBadge(dia.rating)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
