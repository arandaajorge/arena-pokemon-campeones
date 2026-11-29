-- Draft only: validate in a development database before deployment.
-- Client-reported progress is for casual racing; never use it for monetary rewards.
begin;

create table public.racing_match_config (
  match_id uuid primary key references public.game_matches(id) on delete cascade,
  distance_m integer not null check (distance_m in (500,1000,2000,5000)),
  traffic boolean not null,
  start_at timestamptz not null default (now() + interval '5 seconds')
);
alter table public.racing_match_config enable row level security;
revoke all on public.racing_match_config from public, anon, authenticated;
grant select, insert on public.racing_match_config to authenticated;

create policy racing_config_member_read on public.racing_match_config
for select to authenticated using (
  exists (select 1 from public.game_matches m
    join public.game_rooms r on r.id=m.room_id
    where m.id=racing_match_config.match_id and r.game_type='racing'
      and public.is_room_member(r.id))
);
create policy racing_config_host_insert on public.racing_match_config
for insert to authenticated with check (
  start_at between now() and now()+interval '10 seconds'
  and exists (select 1 from public.game_matches m
    join public.game_rooms r on r.id=m.room_id
    where m.id=racing_match_config.match_id and r.game_type='racing'
      and m.status='playing' and r.status='playing'
      and r.host_id=(select auth.uid())
      and public.is_room_member(r.id))
);

create table public.racing_player_checkpoint (
  match_id uuid not null references public.racing_match_config(match_id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  distance_m numeric(9,3) not null default 0 check (distance_m between 0 and 5000),
  lane integer not null default 1 check (lane between 0 and 2),
  updated_at timestamptz not null default now(),
  primary key (match_id,player_id)
);
alter table public.racing_player_checkpoint enable row level security;
revoke all on public.racing_player_checkpoint from public, anon, authenticated;
grant select, insert on public.racing_player_checkpoint to authenticated;
grant update(distance_m,lane,updated_at) on public.racing_player_checkpoint to authenticated;
create policy racing_checkpoint_member_read on public.racing_player_checkpoint
for select to authenticated using (
  exists (select 1 from public.game_matches m join public.game_rooms r on r.id=m.room_id where m.id=racing_player_checkpoint.match_id and r.game_type='racing' and public.is_room_member(r.id))
);
create policy racing_checkpoint_self_insert on public.racing_player_checkpoint
for insert to authenticated with check (
  player_id=(select auth.uid())
  and exists (select 1 from public.racing_match_config c
    join public.game_matches m on m.id=c.match_id
    where c.match_id=racing_player_checkpoint.match_id and m.status='playing' and public.is_room_member(m.room_id)
    and racing_player_checkpoint.distance_m<=c.distance_m)
);
create policy racing_checkpoint_self_update on public.racing_player_checkpoint
for update to authenticated
using (player_id=(select auth.uid()) and exists (
  select 1 from public.game_matches m where m.id=racing_player_checkpoint.match_id
  and m.status='playing' and public.is_room_member(m.room_id)))
with check (player_id=(select auth.uid()) and exists (
  select 1 from public.racing_match_config c join public.game_matches m on m.id=c.match_id
  where c.match_id=racing_player_checkpoint.match_id and m.status='playing'
  and racing_player_checkpoint.distance_m<=c.distance_m));

-- Immutable self-reported finishes, not authoritative rankings.
create table public.racing_player_finish (
  match_id uuid not null references public.racing_match_config(match_id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  elapsed_ms integer not null check (elapsed_ms>0),
  submitted_at timestamptz not null default now(),
  primary key (match_id,player_id)
);
alter table public.racing_player_finish enable row level security;
revoke all on public.racing_player_finish from public, anon, authenticated;
grant select, insert on public.racing_player_finish to authenticated;
create policy racing_finish_member_read on public.racing_player_finish
for select to authenticated using (
  exists (select 1 from public.game_matches m join public.game_rooms r on r.id=m.room_id where m.id=racing_player_finish.match_id and r.game_type='racing' and public.is_room_member(r.id))
);
create policy racing_finish_self_insert on public.racing_player_finish
for insert to authenticated with check (
  player_id=(select auth.uid())
  and exists (select 1 from public.racing_match_config c
    join public.racing_player_checkpoint p on p.match_id=c.match_id
    join public.game_matches m on m.id=c.match_id
    where c.match_id=racing_player_finish.match_id and p.player_id=(select auth.uid())
      and p.distance_m=c.distance_m and m.status='playing' and public.is_room_member(m.room_id)
      and now()>=c.start_at+make_interval(secs=>c.distance_m/50.0)
      and racing_player_finish.elapsed_ms>=c.distance_m*20)
);
commit;
