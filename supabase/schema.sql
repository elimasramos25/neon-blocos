create table if not exists public.scores (
  id bigint generated always as identity primary key,
  player_name varchar(20) not null,
  city varchar(35) not null,
  score integer not null check (score >= 0),
  level integer not null check (level >= 1),
  lines integer not null check (lines >= 0),
  created_at timestamptz not null default now()
);
alter table public.scores enable row level security;
create policy "Scores are publicly readable" on public.scores
for select using (true);
create policy "Players can submit scores" on public.scores
for insert with check (
  char_length(player_name) between 1 and 20
  and char_length(city) between 1 and 35
  and score between 0 and 100000000
  and level between 1 and 1000
  and lines between 0 and 100000
);
