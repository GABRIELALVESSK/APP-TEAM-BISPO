import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, MoreHorizontal } from 'lucide-react';
import Image from 'next/image';

const defaultTransactions = [
  { id: 1, name: 'João Silva', type: 'Pagamento', amount: 'R$ 350,00', date: 'Hoje, 10:12 AM', avatar: 'https://picsum.photos/seed/joao/40/40' },
  { id: 2, name: 'Maria Santos', type: 'Matrícula', amount: 'R$ 150,00', date: 'Hoje, 09:30 AM', avatar: 'https://picsum.photos/seed/maria/40/40' },
  { id: 3, name: 'Pedro Costa', type: 'Renovação', amount: 'R$ 200,00', date: 'Ontem, 16:45 PM', avatar: 'https://picsum.photos/seed/pedro/40/40' },
];

export function TransactionsList({ className, onNavigate }: { className?: string; onNavigate?: (route: string) => void }) {
  const [transactions, setTransactions] = useState(defaultTransactions);

  useEffect(() => {
    try {
      const localReceitas = localStorage.getItem('@escola-surf:receitas');
      if (localReceitas) {
        const parsed = JSON.parse(localReceitas);
        const mapped = parsed.slice(0, 5).map((t: any) => ({
          id: t.id,
          name: t.name,
          type: t.plan,
          amount: t.amount,
          date: t.date,
          avatar: t.img || `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`
        }));
        if (mapped.length > 0) setTransactions(mapped);
      }
    } catch(e) {}
  }, []);

  return (
    <div className={`bg-[#0A0A0C] border border-[#1C1C1F] rounded-3xl p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-zinc-300 font-medium text-sm">Ações Administrativas</h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center border border-[#1C1C1F] bg-[#121214] rounded-full px-3 h-8 w-48">
            <Search className="w-3.5 h-3.5 text-zinc-500 mr-2" />
            <input 
                type="text" 
                placeholder="Search transaction" 
                className="bg-transparent border-none outline-none text-xs text-zinc-100 placeholder:text-zinc-600 w-full"
            />
          </div>
          <button className="text-zinc-500 hover:text-zinc-300">
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          {onNavigate && (
            <button 
              onClick={() => onNavigate('Financeiro')} 
              className="text-xs font-semibold px-3 py-1 bg-[#1C1C1F] hover:bg-[#27272A] text-zinc-300 rounded-full transition-colors"
            >
              Ver Financeiro
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} className="border-b border-[#1C1C1A] last:border-0 hover:bg-[#121214] transition-colors group">
                <td className="py-4 pl-2 rounded-l-xl w-8">
                    <div className="w-4 h-4 border border-zinc-700 rounded bg-[#121214] flex items-center justify-center group-hover:border-zinc-500"></div>
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8 rounded-full overflow-hidden border border-zinc-700">
                      <Image src={tx.avatar} alt={tx.name} fill className="object-cover" />
                    </div>
                    <span className="font-medium text-zinc-200">{tx.name}</span>
                  </div>
                </td>
                <td className="py-4 text-zinc-400">
                  {tx.type}
                </td>
                <td className="py-4 font-medium text-zinc-300">
                  {tx.amount}
                </td>
                <td className="py-4 text-zinc-500 text-xs">
                  {tx.date}
                </td>
                <td className="py-4 pr-2 rounded-r-xl text-right">
                  <button className="text-zinc-600 hover:text-zinc-300">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
