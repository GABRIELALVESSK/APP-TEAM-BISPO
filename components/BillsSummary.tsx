import { useState, useEffect } from 'react';
import { Plus, ChevronRight, PackageSearch } from 'lucide-react';
import Image from 'next/image';

interface Pacote {
  id: number;
  name: string;
  price: string;
  validity: number;
  credits: number;
  active: boolean;
  desc: string;
}

export function BillsSummary({ className, onNavigate }: { className?: string, onNavigate?: (route: string) => void }) {
  const [pacotes, setPacotes] = useState<Pacote[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadPacotes = () => {
      const saved = localStorage.getItem('@escola-surf:pacotes');
      if (saved) {
        setPacotes(JSON.parse(saved).slice(0, 3)); // show top 3 packages
      } else {
        // Fallback defaults if no packages in localStorage yet
        setPacotes([
          { id: 1, name: 'Aula Avulsa', price: '130.00', validity: 30, credits: 1, active: true, desc: '' },
          { id: 2, name: 'Pacote 5 Aulas', price: '550.00', validity: 30, credits: 5, active: true, desc: '' },
        ]);
      }
      setIsLoaded(true);
    };

    loadPacotes();
    
    // Add event listener for updates
    window.addEventListener('pacotesUpdated', loadPacotes);
    return () => window.removeEventListener('pacotesUpdated', loadPacotes);
  }, []);

  if (!isLoaded) return null;

  return (
    <div className={`bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 flex flex-col ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-zinc-300 font-medium text-sm">Planos & Pacotes</h3>
        <button 
          onClick={() => onNavigate?.('Pacotes')}
          className="w-8 h-8 rounded-full border border-[#1C1C1F] bg-[#121214] flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
        >
            <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4">
        {pacotes.length > 0 ? pacotes.map((pacote) => (
          <div 
            key={pacote.id} 
            onClick={() => onNavigate?.('Pacotes')}
            className="bg-[#121214] border border-[#1C1C1F] rounded-2xl p-4 flex flex-col gap-4 hover:bg-[#18181A] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xl bg-[#1C1A1B] text-[#FFDE21]">
                    {pacote.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-zinc-100 font-medium text-sm">{pacote.name}</h4>
                  <p className="text-zinc-500 text-xs">{pacote.credits} Aulas / {pacote.validity} dias</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </div>
            <div className="flex items-center justify-between mt-2">
                <span className="text-zinc-100 font-semibold">R$ {parseFloat(pacote.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                <span className={`text-[10px] uppercase tracking-wider font-semibold px-3 py-1 rounded-full border border-[#27272A] ${pacote.active ? 'bg-[#1C1A1B] text-zinc-400' : 'bg-red-500/10 text-red-500'}`}>
                    {pacote.active ? 'ATIVO' : 'INATIVO'}
                </span>
            </div>
          </div>
        )) : (
          <div className="flex flex-col items-center justify-center py-6 text-center">
             <PackageSearch className="w-10 h-10 text-zinc-600 mb-3" />
             <p className="text-zinc-400 text-sm">Nenhum pacote encontrado.</p>
          </div>
        )}
      </div>
      
      {pacotes.length > 0 && (
        <button 
          onClick={() => onNavigate?.('Pacotes')}
          className="w-full mt-4 h-12 rounded-2xl bg-[#121214] border border-[#1C1C1F] text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
        >
          Ver Todos
        </button>
      )}
    </div>
  );
}
