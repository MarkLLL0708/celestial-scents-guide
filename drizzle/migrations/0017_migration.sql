create table public.sales_links (
  code text primary key check (code ~ '^[a-z0-9-]{2,32}$'),
  name text not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.sales_links to authenticated;
grant all on public.sales_links to service_role;
alter table public.sales_links enable row level security;
create policy "admins manage sales links" on public.sales_links for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.sales_clicks (
  id uuid primary key default gen_random_uuid(),
  code text not null references public.sales_links(code) on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.sales_clicks(code);
grant select on public.sales_clicks to authenticated;
grant all on public.sales_clicks to service_role;
alter table public.sales_clicks enable row level security;
create policy "admins read clicks" on public.sales_clicks for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.sales_attributions (
  user_id uuid primary key,
  code text not null references public.sales_links(code) on delete cascade,
  created_at timestamptz not null default now()
);
grant select on public.sales_attributions to authenticated;
grant all on public.sales_attributions to service_role;
alter table public.sales_attributions enable row level security;
create policy "admins read attributions" on public.sales_attributions for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create policy "admins read support inquiries" on public.support_inquiries for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admins update support inquiries" on public.support_inquiries for update to authenticated using (public.has_role(auth.uid(), 'admin'));
grant select, update on public.support_inquiries to authenticated;