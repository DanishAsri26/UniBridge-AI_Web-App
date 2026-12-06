-- Step 0.6: Initial schema — profiles, documents, outputs, viva_sessions, viva_turns
-- All tables have Row Level Security enabled; users can only read/write their own rows.

-- Auto-create a profiles row on first sign-in.
-- SECURITY DEFINER so the function can insert into public.profiles even though the
-- inserting user (a new signup) has no RLS-granted insert path yet; empty search_path
-- pins the schema so the function can't be hijacked by search_path tricks.
create function public.handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user ();

-- 1. profiles: one per auth user, created automatically by the trigger above.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  university text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid () = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid () = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid () = id)
  with check (auth.uid () = id);

-- 2. documents: uploaded or pasted lecture material (pdf, pasted text, or demo sample).
create table public.documents (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  source_type text not null check (source_type in ('pdf', 'text', 'sample')),
  extracted_text text not null,
  page_count integer,
  created_at timestamptz not null default now()
);

alter table public.documents enable row level security;

create policy "documents_select_own"
  on public.documents for select
  using (auth.uid () = user_id);

create policy "documents_insert_own"
  on public.documents for insert
  with check (auth.uid () = user_id);

create policy "documents_update_own"
  on public.documents for update
  using (auth.uid () = user_id)
  with check (auth.uid () = user_id);

create policy "documents_delete_own"
  on public.documents for delete
  using (auth.uid () = user_id);

-- 3. outputs: AI results, one per feature run (decode or polish).
create table public.outputs (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  document_id uuid references public.documents (id) on delete set null,
  feature text not null check (feature in ('decode', 'polish')),
  target_register text not null,
  input_text text not null,
  result_md text not null,
  vocab_changes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.outputs enable row level security;

create policy "outputs_select_own"
  on public.outputs for select
  using (auth.uid () = user_id);

create policy "outputs_insert_own"
  on public.outputs for insert
  with check (auth.uid () = user_id);

create policy "outputs_delete_own"
  on public.outputs for delete
  using (auth.uid () = user_id);

-- 4. viva_sessions: one simulated viva (3 questions) with a persona and language.
create table public.viva_sessions (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  document_id uuid references public.documents (id) on delete set null,
  persona text not null check (persona in ('friendly_tutor', 'strict_fyp_panel')),
  language text not null check (language in ('en', 'ms')),
  overall_score numeric(3, 1) check (overall_score between 1 and 10),
  tips jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.viva_sessions enable row level security;

create policy "viva_sessions_select_own"
  on public.viva_sessions for select
  using (auth.uid () = user_id);

create policy "viva_sessions_insert_own"
  on public.viva_sessions for insert
  with check (auth.uid () = user_id);

create policy "viva_sessions_update_own"
  on public.viva_sessions for update
  using (auth.uid () = user_id)
  with check (auth.uid () = user_id);

create policy "viva_sessions_delete_own"
  on public.viva_sessions for delete
  using (auth.uid () = user_id);

-- 5. viva_turns: the 3 Q&A turns belonging to a viva session, each clarity-scored 1-10.
create table public.viva_turns (
  id uuid primary key default gen_random_uuid (),
  session_id uuid not null references public.viva_sessions (id) on delete cascade,
  turn_no integer not null check (turn_no between 1 and 3),
  question text not null,
  answer text not null,
  feedback text,
  clarity_score integer check (clarity_score between 1 and 10),
  unique (session_id, turn_no)
);

alter table public.viva_turns enable row level security;

-- viva_turns has no user_id column, so ownership is inherited through the parent
-- session: a turn is visible/editable only if its session belongs to the caller.
create policy "viva_turns_select_own"
  on public.viva_turns for select
  using (
    exists (
      select 1 from public.viva_sessions s
      where s.id = session_id and s.user_id = auth.uid ()
    )
  );

create policy "viva_turns_insert_own"
  on public.viva_turns for insert
  with check (
    exists (
      select 1 from public.viva_sessions s
      where s.id = session_id and s.user_id = auth.uid ()
    )
  );

create policy "viva_turns_update_own"
  on public.viva_turns for update
  using (
    exists (
      select 1 from public.viva_sessions s
      where s.id = session_id and s.user_id = auth.uid ()
    )
  )
  with check (
    exists (
      select 1 from public.viva_sessions s
      where s.id = session_id and s.user_id = auth.uid ()
    )
  );

create policy "viva_turns_delete_own"
  on public.viva_turns for delete
  using (
    exists (
      select 1 from public.viva_sessions s
      where s.id = session_id and s.user_id = auth.uid ()
    )
  );
