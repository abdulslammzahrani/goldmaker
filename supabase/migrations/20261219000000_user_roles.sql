-- Admin roles for Gold Maker.
-- Only the service role (Supabase dashboard / SQL editor) can grant roles.
-- Signed-in users can read their own row, so the app can check whether they are an admin.

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'user')),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

drop policy if exists "Users can read their own role" on public.user_roles;
create policy "Users can read their own role"
  on public.user_roles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- No insert/update/delete policies: regular users cannot change roles.

-- To make someone an admin, run this in the SQL editor (replace the email):
-- insert into public.user_roles (user_id, role)
-- select id, 'admin' from auth.users where email = 'you@example.com'
-- on conflict (user_id) do update set role = excluded.role;
