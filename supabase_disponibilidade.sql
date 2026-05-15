-- Script de Criação para Tabela de Disponibilidade (Supabase PostgreSQL)

-- Desabilitar RLS temporariamente para garantir que as permissões não bloqueiem você
ALTER TABLE IF EXISTS public.horarios_base DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.disponibilidade DISABLE ROW LEVEL SECURITY;

-- 1. Criar Tipo de Enumeração para Dias da Semana
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'dia_semana') THEN
        CREATE TYPE public.dia_semana AS ENUM (
            'Segunda', 
            'Terça', 
            'Quarta', 
            'Quinta', 
            'Sexta', 
            'Sábado', 
            'Domingo'
        );
    END IF;
END
$$;

-- 2. Criar a Tabela de Configuração de Horários/Períodos Base
CREATE TABLE IF NOT EXISTS public.horarios_base (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    hora TIME NOT NULL UNIQUE,
    turno VARCHAR(50) NOT NULL, -- Ex: 'Manhã', 'Tarde', 'Noite'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Criar a Tabela de Disponibilidade (Slots)
CREATE TABLE IF NOT EXISTS public.disponibilidade (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dia dia_semana NOT NULL,
    hora TIME NOT NULL,
    turno VARCHAR(50), 
    is_available BOOLEAN DEFAULT true NOT NULL,
    capacity INTEGER DEFAULT 3 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Garante que não haja slots duplicados para o mesmo dia e hora
    CONSTRAINT unq_dia_hora UNIQUE (dia, hora)
);

-- 4. Função para atualizar o `updated_at` automaticamente
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 5. Trigger associada à tabela de disponibilidade
DROP TRIGGER IF EXISTS set_disponibilidade_updated_at ON public.disponibilidade;
CREATE TRIGGER set_disponibilidade_updated_at
    BEFORE UPDATE ON public.disponibilidade
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- Garantir acesso a todos para leitura, inserção, atualização e exclusão
GRANT ALL ON TABLE public.horarios_base TO anon, authenticated;
GRANT ALL ON TABLE public.disponibilidade TO anon, authenticated;

-- 6. Inserções de Dados Padrão (Exemplos Iniciais baseados no seu front-end)
INSERT INTO public.horarios_base (hora, turno) VALUES 
('06:30', 'Manhã'),
('07:30', 'Manhã'),
('08:30', 'Manhã'),
('09:30', 'Manhã'),
('10:30', 'Manhã'),
('15:30', 'Tarde'),
('16:30', 'Tarde')
ON CONFLICT (hora) DO NOTHING;

-- Exemplos de Disposição na Segunda e Terça
INSERT INTO public.disponibilidade (dia, hora, turno, is_available, capacity) VALUES 
('Segunda', '06:30', 'Manhã', true, 3),
('Segunda', '07:30', 'Manhã', true, 3),
('Segunda', '08:30', 'Manhã', true, 3),
('Terça',   '06:30', 'Manhã', true, 3),
('Terça',   '07:30', 'Manhã', false, 0),
('Quarta',  '15:30', 'Tarde', true, 2)
ON CONFLICT (dia, hora) DO NOTHING;
