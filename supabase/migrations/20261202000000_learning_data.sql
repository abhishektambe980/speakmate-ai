-- Review against the live schema before applying. This migration deliberately aborts
-- if any target table already exists, rather than replacing policies or data.
begin;

do $$
declare name text;
begin
  foreach name in array array['conversations', 'messages', 'lessons', 'lesson_progress', 'practice_sessions', 'usage_events'] loop
    if to_regclass('public.' || name) is not null then
      raise exception 'public.% already exists; reconcile its schema and policies before applying this migration', name;
    end if;
  end loop;
end $$;

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'New conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conversation_id uuid not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (length(content) between 1 and 50000),
  created_at timestamptz not null default now(),
  foreign key (conversation_id, user_id) references public.conversations(id, user_id) on delete cascade
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  level text,
  content jsonb not null default '{}'::jsonb,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conversation_id uuid,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer check (duration_seconds >= 0),
  notes text,
  foreign key (conversation_id, user_id) references public.conversations(id, user_id),
  check (ended_at is null or ended_at >= started_at)
);

-- Usage is written only by trusted server code. Client-reported activity must
-- never be used to enforce quotas or billing.
create table public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  quantity numeric not null default 1 check (quantity >= 0),
  created_at timestamptz not null default now()
);

create index messages_conversation_created_idx on public.messages (conversation_id, created_at);
create index conversations_user_updated_idx on public.conversations (user_id, updated_at desc);
create index lesson_progress_user_idx on public.lesson_progress (user_id);
create index practice_sessions_user_started_idx on public.practice_sessions (user_id, started_at desc);
create index usage_events_user_created_idx on public.usage_events (user_id, created_at desc);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.usage_events enable row level security;

revoke all on public.conversations, public.messages, public.lessons, public.lesson_progress, public.practice_sessions, public.usage_events from anon, authenticated;
grant select, insert, update, delete on public.conversations, public.messages, public.lesson_progress, public.practice_sessions to authenticated;
grant select on public.lessons, public.usage_events to authenticated;

create policy conversations_owner on public.conversations for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy messages_owner on public.messages for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy lessons_published on public.lessons for select to authenticated using (published = true);
create policy progress_owner on public.lesson_progress for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and exists (select 1 from public.lessons where lessons.id = lesson_id and lessons.published = true));
create policy sessions_owner on public.practice_sessions for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy usage_owner_read on public.usage_events for select to authenticated using (user_id = (select auth.uid()));

commit;
