-- SLOW IA — schéma initial Supabase
-- À exécuter dans un projet Supabase neuf après vérification.
-- Les clés API chiffrées ne doivent jamais être lues directement depuis le navigateur.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  default_provider text,
  detail_level text not null default 'balanced'
    check (detail_level in ('essential', 'balanced', 'detailed')),
  reading_speed integer not null default 3
    check (reading_speed between 1 and 30),
  pause_seconds integer not null default 2
    check (pause_seconds in (0, 2, 5, 10)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.provider_credentials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null
    check (provider in ('gemini', 'openai', 'anthropic', 'mistral')),
  label text,
  encrypted_secret text not null,
  nonce text not null,
  auth_tag text not null,
  encryption_version integer not null default 1,
  key_fingerprint text,
  validated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Nouvelle conversation',
  provider text not null
    check (provider in ('gemini', 'openai', 'anthropic', 'mistral')),
  model text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  position integer not null check (position >= 0),
  created_at timestamptz not null default now(),
  unique (conversation_id, position)
);

create index if not exists conversations_user_updated_idx
  on public.conversations(user_id, updated_at desc);
create index if not exists messages_conversation_position_idx
  on public.messages(conversation_id, position);
create index if not exists messages_user_created_idx
  on public.messages(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.provider_credentials enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- Profil : chaque personne ne voit et ne modifie que son profil.
drop policy if exists "profile_select_own" on public.profiles;
create policy "profile_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists "profile_insert_own" on public.profiles;
create policy "profile_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
drop policy if exists "profile_update_own" on public.profiles;
create policy "profile_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Conversations et messages : isolation stricte par utilisateur.
drop policy if exists "conversations_select_own" on public.conversations;
create policy "conversations_select_own" on public.conversations
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "conversations_insert_own" on public.conversations;
create policy "conversations_insert_own" on public.conversations
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "conversations_update_own" on public.conversations;
create policy "conversations_update_own" on public.conversations
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "conversations_delete_own" on public.conversations;
create policy "conversations_delete_own" on public.conversations
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "messages_select_own" on public.messages;
create policy "messages_select_own" on public.messages
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own" on public.messages
  for insert to authenticated with check (
    auth.uid() = user_id and exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );
drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own" on public.messages
  for delete to authenticated using (auth.uid() = user_id);

-- Aucun accès direct aux identifiants chiffrés depuis le navigateur.
-- Seul le serveur, après validation du JWT et du propriétaire, utilisera
-- la clé service-role. Cette clé ne doit jamais être envoyée au client.
revoke all on public.provider_credentials from anon, authenticated;
