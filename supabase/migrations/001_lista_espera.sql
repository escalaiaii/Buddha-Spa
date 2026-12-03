-- Máquina de Carrossel: lista de espera
-- Rode este arquivo inteiro no SQL Editor do Supabase (projeto maquina-de-carrossel).
-- É idempotente: pode rodar de novo sem quebrar nada.

-- 1. Tabela ---------------------------------------------------------------
create table if not exists public.lista_espera (
  id              uuid primary key default gen_random_uuid(),
  nome            text not null check (char_length(nome) between 2 and 120),
  email           text not null check (email = lower(email) and char_length(email) <= 254),
  whatsapp        text not null check (whatsapp ~ '^[0-9]{10,11}$'),
  perfil          text not null check (perfil in ('agencia','social_media','empresa','criador','outro')),
  plano_interesse text check (char_length(plano_interesse) <= 60),
  ciclo           text check (ciclo in ('mensal','anual')),
  utm_source      text check (char_length(utm_source) <= 200),
  utm_medium      text check (char_length(utm_medium) <= 200),
  utm_campaign    text check (char_length(utm_campaign) <= 200),
  utm_content     text check (char_length(utm_content) <= 200),
  utm_term        text check (char_length(utm_term) <= 200),
  pagina_origem   text check (char_length(pagina_origem) <= 500),
  criado_em       timestamptz not null default now(),
  constraint lista_espera_email_key unique (email)
);

create index if not exists lista_espera_criado_em_idx on public.lista_espera (criado_em, id);

-- 2. RLS ativo, sem nenhuma policy: anon e authenticated não leem nem gravam direto.
alter table public.lista_espera enable row level security;
revoke all on table public.lista_espera from anon, authenticated, public;

-- 3. Função de entrada na fila ---------------------------------------------
create or replace function public.entrar_lista_espera(
  p_nome            text,
  p_email           text,
  p_whatsapp        text,
  p_perfil          text,
  p_plano_interesse text default null,
  p_ciclo           text default null,
  p_utm_source      text default null,
  p_utm_medium      text default null,
  p_utm_campaign    text default null,
  p_utm_content     text default null,
  p_utm_term        text default null,
  p_pagina_origem   text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nome     text := btrim(coalesce(p_nome, ''));
  v_email    text := lower(btrim(coalesce(p_email, '')));
  v_whats    text := regexp_replace(coalesce(p_whatsapp, ''), '[^0-9]', '', 'g');
  v_perfil   text := btrim(coalesce(p_perfil, ''));
  v_plano    text := nullif(btrim(coalesce(p_plano_interesse, '')), '');
  v_ciclo    text := nullif(btrim(coalesce(p_ciclo, '')), '');
  v_row      public.lista_espera%rowtype;
  v_posicao  bigint;
  v_novo     boolean := true;
begin
  -- Validações
  if char_length(v_nome) < 2 or char_length(v_nome) > 120 then
    raise exception 'nome_invalido' using errcode = '22023';
  end if;
  if char_length(v_email) > 254
     or v_email !~ '^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$' then
    raise exception 'email_invalido' using errcode = '22023';
  end if;
  -- Aceita número com DDI 55 colado (12 ou 13 dígitos) e remove o DDI
  if char_length(v_whats) in (12, 13) and left(v_whats, 2) = '55' then
    v_whats := substr(v_whats, 3);
  end if;
  if char_length(v_whats) not in (10, 11) then
    raise exception 'whatsapp_invalido' using errcode = '22023';
  end if;
  if v_perfil not in ('agencia','social_media','empresa','criador','outro') then
    raise exception 'perfil_invalido' using errcode = '22023';
  end if;
  if v_plano is not null and char_length(v_plano) > 60 then
    raise exception 'plano_invalido' using errcode = '22023';
  end if;
  if v_ciclo is not null and v_ciclo not in ('mensal','anual') then
    v_ciclo := null;
  end if;

  insert into public.lista_espera (
    nome, email, whatsapp, perfil, plano_interesse, ciclo,
    utm_source, utm_medium, utm_campaign, utm_content, utm_term, pagina_origem
  ) values (
    v_nome, v_email, v_whats, v_perfil, v_plano, v_ciclo,
    left(nullif(p_utm_source, ''), 200),   left(nullif(p_utm_medium, ''), 200),
    left(nullif(p_utm_campaign, ''), 200), left(nullif(p_utm_content, ''), 200),
    left(nullif(p_utm_term, ''), 200),     left(nullif(p_pagina_origem, ''), 500)
  )
  on conflict (email) do nothing
  returning * into v_row;

  if v_row.id is null then
    -- E-mail já cadastrado: atualiza só o plano de interesse (e o ciclo) se vierem
    v_novo := false;
    update public.lista_espera
       set plano_interesse = coalesce(v_plano, plano_interesse),
           ciclo           = case when v_plano is not null then v_ciclo else ciclo end
     where email = v_email
    returning * into v_row;
  end if;

  select count(*) into v_posicao
    from public.lista_espera
   where (criado_em, id) <= (v_row.criado_em, v_row.id);

  return json_build_object('posicao', v_posicao, 'novo', v_novo);
end;
$$;

-- 4. Permissões: só anon e authenticated executam
revoke all on function public.entrar_lista_espera(text,text,text,text,text,text,text,text,text,text,text,text) from public;
grant execute on function public.entrar_lista_espera(text,text,text,text,text,text,text,text,text,text,text,text) to anon, authenticated;
