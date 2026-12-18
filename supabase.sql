-- Online-Bestenliste für Hungriger Drache (GitHub-Version)
-- In Supabase: SQL Editor öffnen, alles einfügen, "Run" drücken.
create table if not exists public.scores (
  device text not null,
  mode text not null check (mode in ('classic','wrap','chess','time')),
  name text not null check (char_length(name) between 1 and 12),
  score int not null check (score between 0 and 100000),
  updated_at timestamptz not null default now(),
  primary key (device, mode)
);
alter table public.scores enable row level security;
drop policy if exists "alle lesen" on public.scores;
create policy "alle lesen" on public.scores for select using (true);

-- Schreiben nur über diese Funktion: pro Gerät und Modus zählt der beste Wert
create or replace function public.submit_score(p_device text, p_name text, p_mode text, p_score int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_device is null or char_length(p_device) <> 32 then return; end if;
  insert into scores(device, mode, name, score) values (p_device, p_mode, left(trim(p_name), 12), p_score)
  on conflict (device, mode) do update
    set name = excluded.name,
        score = greatest(scores.score, excluded.score),
        updated_at = case when excluded.score > scores.score then now() else scores.updated_at end;
end $$;
revoke all on function public.submit_score(text, text, text, int) from public;
grant execute on function public.submit_score(text, text, text, int) to anon;
