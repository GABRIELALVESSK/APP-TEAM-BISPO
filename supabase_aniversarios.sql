-- ============================================================================
-- SCRIPT: ROTINA DE ANIVERSARIANTES DIÁRIA COM SUPABASE PG_CRON
-- (SEM NECESSIDADE DE N8N)
-- ============================================================================

-- 1. Criação de tabela para as configurações do sistema para o ADM gerenciar o bônus
CREATE TABLE IF NOT EXISTS public.configuracoes_sistema (
  id INT PRIMARY KEY DEFAULT 1,
  bonus_aniversario_ativo BOOLEAN DEFAULT false,
  mensagem_com_bonus TEXT DEFAULT 'Parabéns pelo seu dia! Você acaba de ganhar 1 aula bônus para curtir o dia surfando. Boas ondas! 🎉🏄‍♂️',
  mensagem_sem_bonus TEXT DEFAULT 'Feliz aniversário! A Teambispo te deseja muitas felicidades, paz e altas ondas! 🎉🏄‍♂️'
);

-- Inserir valor padrão (apenas se a linha id=1 não existir)
INSERT INTO public.configuracoes_sistema (id, bonus_aniversario_ativo)
VALUES (1, false)
ON CONFLICT (id) DO NOTHING;

-- 2. Tabela de alunos simulada para este contexto
-- (Ajuste o nome desta tabela caso no seu Supabase a tabela de alunos chame algo diferente, ex: public.profiles ou auth.users)
CREATE TABLE IF NOT EXISTS public.alunos_perfis (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    data_nascimento DATE,
    status TEXT DEFAULT 'Ativo', -- 'Ativo', 'Atenção', 'Inativo', 'Off'
    remaining_classes INT DEFAULT 0
);

-- 3. Habilitar a extensão pg_cron para agendamento interno do Postgres/Supabase
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 4. Função principal que será executada diariamente 
CREATE OR REPLACE FUNCTION public.processar_aniversarios_diario()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  config RECORD;
  hoje DATE := current_date;
  comunicado_com_bonus_id UUID;
  comunicado_sem_bonus_id UUID;
  alunos_ativos_count INT := 0;
  alunos_inativos_count INT := 0;
BEGIN
  -- Obter configurações ativadas pelo ADM
  SELECT * INTO config FROM public.configuracoes_sistema WHERE id = 1;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  -------------------------------------------------------------
  -- PARTE 1: ALUNOS ATIVOS E ATENÇÃO (ELEGÍVEIS A BÔNUS ONDE APLICÁVEL)
  -------------------------------------------------------------
  SELECT count(*) INTO alunos_ativos_count
  FROM public.alunos_perfis 
  WHERE EXTRACT(MONTH FROM data_nascimento) = EXTRACT(MONTH FROM hoje)
    AND EXTRACT(DAY FROM data_nascimento) = EXTRACT(DAY FROM hoje)
    AND status IN ('Ativo', 'Atenção');

  IF alunos_ativos_count > 0 THEN
      
      IF config.bonus_aniversario_ativo THEN
          -- O ADM Ativou: Dar bônus de +1 aula
          UPDATE public.alunos_perfis 
          SET remaining_classes = remaining_classes + 1 
          WHERE EXTRACT(MONTH FROM data_nascimento) = EXTRACT(MONTH FROM hoje)
            AND EXTRACT(DAY FROM data_nascimento) = EXTRACT(DAY FROM hoje)
            AND status IN ('Ativo', 'Atenção');

          -- Criar comunicado GERAL mas entregar apenas com os aniversariantes ativos
          INSERT INTO public.comunicados (titulo, mensagem, prioridade, destinatarios, status)
          VALUES ('Feliz Aniversário 🎁', config.mensagem_com_bonus, 'alta', 'alunos', 'enviado')
          RETURNING id INTO comunicado_com_bonus_id;

          -- Entregar o comunicado via tabela associativa
          INSERT INTO public.comunicados_entregas (comunicado_id, usuario_id)
          SELECT comunicado_com_bonus_id, id
          FROM public.alunos_perfis
          WHERE EXTRACT(MONTH FROM data_nascimento) = EXTRACT(MONTH FROM hoje)
            AND EXTRACT(DAY FROM data_nascimento) = EXTRACT(DAY FROM hoje)
            AND status IN ('Ativo', 'Atenção');
            
      ELSE
          -- O ADM Desativou Bônus: Criar e enviar comunicado APENAS textual para os ativos
          INSERT INTO public.comunicados (titulo, mensagem, prioridade, destinatarios, status)
          VALUES ('Feliz Aniversário!', config.mensagem_sem_bonus, ' media', 'alunos', 'enviado')
          RETURNING id INTO comunicado_com_bonus_id;

          INSERT INTO public.comunicados_entregas (comunicado_id, usuario_id)
          SELECT comunicado_com_bonus_id, id
          FROM public.alunos_perfis
          WHERE EXTRACT(MONTH FROM data_nascimento) = EXTRACT(MONTH FROM hoje)
            AND EXTRACT(DAY FROM data_nascimento) = EXTRACT(DAY FROM hoje)
            AND status IN ('Ativo', 'Atenção');
      END IF;
  END IF;

  -------------------------------------------------------------
  -- PARTE 2: ALUNOS INATIVOS E OFF (SEMPRE APENAS MENSAGEM)
  -------------------------------------------------------------
  SELECT count(*) INTO alunos_inativos_count
  FROM public.alunos_perfis 
  WHERE EXTRACT(MONTH FROM data_nascimento) = EXTRACT(MONTH FROM hoje)
    AND EXTRACT(DAY FROM data_nascimento) = EXTRACT(DAY FROM hoje)
    AND status IN ('Inativo', 'Off');

  IF alunos_inativos_count > 0 THEN
      -- Inativos e Off NÃO recebem bônus de aula independentemente da configuração do sistema
      INSERT INTO public.comunicados (titulo, mensagem, prioridade, destinatarios, status)
      VALUES ('Feliz Aniversário!', config.mensagem_sem_bonus, 'baixa', 'alunos', 'enviado')
      RETURNING id INTO comunicado_sem_bonus_id;

      INSERT INTO public.comunicados_entregas (comunicado_id, usuario_id)
      SELECT comunicado_sem_bonus_id, id
      FROM public.alunos_perfis
      WHERE EXTRACT(MONTH FROM data_nascimento) = EXTRACT(MONTH FROM hoje)
        AND EXTRACT(DAY FROM data_nascimento) = EXTRACT(DAY FROM hoje)
        AND status IN ('Inativo', 'Off');
  END IF;

END;
$$;

-- 5. Agendar a execução da função todos os dias às 00:00 (Meia-noite) 
--    (pg_cron precisa estar ativo)
DO $$ 
BEGIN
  -- Tenta agendar se o id do job 'processamento_diario_aniversarios' não existir
  PERFORM cron.schedule(
      'processamento_diario_aniversarios',      -- nome da tarefa
      '0 0 * * *',                              -- M H D M DS -> (00:00 todos os dias)
      'SELECT public.processar_aniversarios_diario()' -- código ou funcao a rodar
  );
EXCEPTION
  WHEN OTHERS THEN
     RAISE NOTICE 'Não foi possível agendar o cron (A extensão pg_cron pode estar indisponível para o tenant atual)';
END $$;
