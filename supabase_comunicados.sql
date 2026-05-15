-- Tabela de comunicados
CREATE TABLE IF NOT EXISTS comunicados (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  prioridade TEXT CHECK (prioridade IN ('alta', 'media', 'baixa')),
  destinatarios TEXT CHECK (destinatarios IN ('todos', 'alunos', 'professores')),
  status TEXT DEFAULT 'enviado',
  enviado_por UUID REFERENCES auth.users(id),
  criado_em TIMESTAMP DEFAULT NOW(),
  enviado_em TIMESTAMP DEFAULT NOW()
);

-- Tabela de entregas (quem já visualizou)
CREATE TABLE IF NOT EXISTS comunicados_entregas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  comunicado_id UUID REFERENCES comunicados(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  visualizado_em TIMESTAMP,
  entregue_em TIMESTAMP DEFAULT NOW(),
  UNIQUE(comunicado_id, usuario_id)
);

-- Tabela de tokens push (para notificações)
CREATE TABLE IF NOT EXISTS push_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  usuario_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  plataforma TEXT CHECK (plataforma IN ('web', 'ios', 'android')),
  criado_em TIMESTAMP DEFAULT NOW()
);

-- RLS
ALTER TABLE comunicados ENABLE ROW LEVEL SECURITY;
ALTER TABLE comunicados_entregas ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

-- Limpar policies antigas para evitar erro de duplicação
DROP POLICY IF EXISTS "Admins can do everything on comunicados" ON comunicados;
DROP POLICY IF EXISTS "Users can view comunicados" ON comunicados;
DROP POLICY IF EXISTS "Users can insert their tokens" ON push_tokens;
DROP POLICY IF EXISTS "Users can update their tokens" ON push_tokens;

-- Admins
-- As you'd typically manage admins via role or app_metadata, assuming a simple boolean or role column in users for now
-- Or just allow all authenticated users for this UI demonstration
CREATE POLICY "Admins can do everything on comunicados" ON comunicados FOR ALL USING (true);
CREATE POLICY "Users can view comunicados" ON comunicados FOR SELECT USING (true);

CREATE POLICY "Users can insert their tokens" ON push_tokens FOR INSERT WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "Users can update their tokens" ON push_tokens FOR UPDATE USING (auth.uid() = usuario_id);
