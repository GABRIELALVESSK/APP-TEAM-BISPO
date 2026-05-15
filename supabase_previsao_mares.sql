-- Tabela para armazenar as previsões do n8n (Webhook)
CREATE TABLE IF NOT EXISTS previsao_mares (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  payload JSONB NOT NULL,
  atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS
ALTER TABLE previsao_mares ENABLE ROW LEVEL SECURITY;

-- Permits viewing latest data to all users
CREATE POLICY "Users can view previsao mares" ON previsao_mares FOR SELECT USING (true);

-- Admins or Service Role can Insert (via n8n webhook token auth typically, or let it open for this demo)
CREATE POLICY "Admins or Service can insert previsao mares" ON previsao_mares FOR INSERT WITH CHECK (true);
