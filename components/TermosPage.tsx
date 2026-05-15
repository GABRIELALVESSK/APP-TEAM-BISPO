import { FileText } from 'lucide-react';

export function TermosPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <FileText className="w-8 h-8 text-[#FFDE21]" />
          Termos de Uso e Condições Gerais
        </h1>
      </div>

      <div className="bg-[#121214] border border-[#1C1C1F] rounded-3xl p-6 md:p-8 space-y-8 text-zinc-300 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-white mb-4">1. Objetivo</h2>
          <p>
            Este documento estabelece os termos de uso e as condições gerais para utilização do aplicativo Team Bispo.
          </p>
        </section>
        
        <section>
          <h2 className="text-xl font-semibold text-white mb-4">2. Agendamento de Aulas</h2>
          <ul className="space-y-3 list-none pl-0">
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">2.1</span> O agendamento de aulas pelo aluno deve ser realizado até às 23h do dia anterior ao horário desejado.</li>
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">2.2</span> Ao confirmar o agendamento, um crédito de aula é automaticamente debitado do saldo do aluno.</li>
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">2.3</span> A ausência do aluno no horário agendado, sem cancelamento prévio, implica na perda do crédito correspondente à aula.</li>
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">2.4</span> A escola poderá realizar agendamentos em nome do aluno, desde que haja solicitação expressa do mesmo.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-4">3. Cancelamento de Aulas</h2>
          <ul className="space-y-3 list-none pl-0">
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">3.1</span> O cancelamento de aulas agendadas deve ser feito até às 16h do dia anterior ao horário em questão.</li>
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">3.2</span> Após o cancelamento — seja pelo aluno ou pela administração — o crédito da aula é automaticamente restituído ao saldo do aluno.</li>
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">3.3</span> A escola poderá cancelar aulas mediante solicitação do aluno, por necessidades operacionais ou em razão de condições adversas do mar e do tempo.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-4">4. Disposições Finais</h2>
          <ul className="space-y-3 list-none pl-0">
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">4.1</span> Ao aceitar estes termos, o aluno declara estar ciente e de acordo com todas as regras aqui descritas, incluindo os riscos inerentes à prática do surfe.</li>
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">4.2</span> O aluno será notificado sobre eventuais alterações nos Termos de Uso e Condições Gerais, podendo aceitar ou não as novas condições.</li>
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">4.3</span> Estes termos podem ser consultados a qualquer momento pelo aplicativo, no menu Termos e Condições.</li>
            <li className="flex gap-2"><span className="text-[#FFDE21] font-medium">4.4</span> O acesso ao aplicativo está condicionado à aceitação destes termos.</li>
          </ul>
        </section>

        <div className="pt-6 border-t border-[#1C1C1F] text-sm text-zinc-500 flex justify-between items-center">
          <span>Última atualização: {new Date().toLocaleDateString('pt-BR')}</span>
        </div>
      </div>
    </div>
  );
}
