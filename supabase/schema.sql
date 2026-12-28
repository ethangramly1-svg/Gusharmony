-- GusHarmony shared bidding (play money only).
--
-- How it works
--   * One round a week. It closes Sunday 8:00 PM Pacific and the next one opens at once,
--     so nothing has to run on a timer: a bid's round is worked out from the clock.
--   * Every paddle has 10 million Gus Bucks, plus 1 million more for each day of the round.
--     Money is only tied up while that paddle is the highest bidder.
--   * A lot with a "rival" can only be won by that rival. Anyone else is outbid on the spot.
--   * Tables live in the private "gavel" schema. The website can only call the four
--     public.gus_* functions, which enforce every rule.
--
-- Not in this file on purpose: the back office passcode (gavel.meta.boss_hash) and the
-- blocked word list (gavel.blocked_words). Both are set directly in the database.

create schema if not exists gavel;
revoke all on schema gavel from public, anon, authenticated;

create table gavel.meta (
  only_row boolean primary key default true check (only_row),
  version bigint not null default 1,
  clock_offset interval not null default '0',   -- testing only; keep at 0
  boss_hash text
);
insert into gavel.meta default values;

create table gavel.blocked_words (
  word text primary key,
  anywhere boolean not null default false       -- true: match inside other words too
);

create table gavel.lots (
  id text primary key,                          -- name in lower case with dashes, e.g. uncle-ray
  name text not null,
  open_bid numeric(14,2) not null check (open_bid > 0),
  self_keys text[] not null default '{}',       -- names that count as this person
  rival_name text,
  rival_emoji text,
  rival_keys text[] not null default '{}'
);

create table gavel.paddles (
  number bigint generated always as identity (start with 10) primary key,
  token uuid not null unique default gen_random_uuid(),
  name text not null,
  emoji text not null,
  created_at timestamptz not null default now()
);

create table gavel.bids (
  id bigint generated always as identity primary key,
  round timestamptz not null,                   -- closing time of the round
  lot text not null references gavel.lots(id),
  paddle bigint references gavel.paddles(number) on delete cascade,  -- null: Gus Gus found a rival bid
  amount numeric(14,2) not null,
  created_at timestamptz not null,
  unique (round, lot, amount)
);
create index bids_paddle_idx on gavel.bids (paddle);

alter table gavel.meta enable row level security;
alter table gavel.blocked_words enable row level security;
alter table gavel.lots enable row level security;
alter table gavel.paddles enable row level security;
alter table gavel.bids enable row level security;

insert into gavel.lots (id, name, open_bid, self_keys, rival_name, rival_emoji, rival_keys) values
  ('ethan-gramly', 'Ethan Gramly', 5000000, '{ethangramly}', 'Yaritzel Mendoza', '💖', '{yaritzelmendoza,yarimendoza}'),
  ('yaritzel-mendoza', 'Yaritzel Mendoza', 2500000, '{yaritzelmendoza,yarimendoza}', 'Ethan Gramly', '💎', '{ethangramly}');
insert into gavel.lots (id, name, open_bid) values
  ('marco-villanueva', 'Marco Villanueva', 185000),
  ('brianna-castillo', 'Brianna Castillo', 142500),
  ('tyler-brooks', 'Tyler Brooks', 98000),
  ('sofia-ramirez', 'Sofia Ramirez', 76250),
  ('derek-okafor', 'Derek Okafor', 54000),
  ('jasmine-whitaker', 'Jasmine Whitaker', 38900),
  ('kevin-patel', 'Kevin Patel', 21750),
  ('chloe-nguyen', 'Chloe Nguyen', 12500),
  ('uncle-ray', 'Uncle Ray', 3.50);

---------------------------------------------------------------- helpers

create function gavel.clock() returns timestamptz language sql stable set search_path = '' as
$$ select now() + clock_offset from gavel.meta $$;

create function gavel.round_end(ts timestamptz) returns timestamptz language plpgsql stable set search_path = '' as $$
declare
  here timestamp := ts at time zone 'America/Los_Angeles';
  d timestamp := date_trunc('week', here) + interval '6 days 20 hours';
begin
  if here >= d then d := d + interval '7 days'; end if;
  return d at time zone 'America/Los_Angeles';
end $$;

create function gavel.round_start(ends timestamptz) returns timestamptz language sql stable set search_path = '' as
$$ select ((ends at time zone 'America/Los_Angeles') - interval '7 days') at time zone 'America/Los_Angeles' $$;

create function gavel.budget(ts timestamptz) returns numeric language sql stable set search_path = '' as
$$ select 10000000 + 1000000 * floor(extract(epoch from ts - gavel.round_start(gavel.round_end(ts))) / 86400) $$;

create function gavel.step(price numeric) returns numeric language sql immutable set search_path = '' as $$
  select case when price >= 1000000 then 100000 when price >= 100000 then 10000 when price >= 10000 then 1000
              when price >= 1000 then 100 when price >= 100 then 10 else 1 end::numeric $$;

create function gavel.key(name text) returns text language sql immutable set search_path = '' as
$$ select regexp_replace(lower(name), '[^a-z]', '', 'g') $$;

-- Highest bid per lot in one round.
create function gavel.tops(r timestamptz) returns table (lot text, paddle bigint, amount numeric) language sql stable set search_path = '' as
$$ select distinct on (b.lot) b.lot, b.paddle, b.amount from gavel.bids b where b.round = r order by b.lot, b.amount desc $$;

create function gavel.available(p bigint, ts timestamptz) returns numeric language sql stable set search_path = '' as $$
  select greatest(0, gavel.budget(ts) - coalesce((select sum(t.amount) from gavel.tops(gavel.round_end(ts)) t where t.paddle = p), 0)) $$;

---------------------------------------------------------------- what the website calls

create function public.gus_state(p_token uuid default null, p_version text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ts timestamptz := gavel.clock();
  r timestamptz := gavel.round_end(ts);
  prev timestamptz := gavel.round_start(r);
  money numeric := gavel.budget(ts);
  v text;
  base jsonb;
  me gavel.paddles;
begin
  select m.version || ':' || extract(epoch from r)::bigint || ':' || money::bigint into v from gavel.meta m;
  base := jsonb_build_object('version', v, 'now', extract(epoch from ts), 'closes', extract(epoch from r));
  if p_version = v then return base || '{"same": true}'; end if;

  if p_token is not null then select * into me from gavel.paddles where token = p_token; end if;

  return base || jsonb_build_object(
    'budget', money,
    'me', case when me.number is null then null else jsonb_build_object(
      'number', me.number, 'name', me.name, 'emoji', me.emoji,
      'available', gavel.available(me.number, ts),
      'leads', coalesce((select jsonb_agg(t.lot) from gavel.tops(r) t where t.paddle = me.number), '[]')) end,
    'lots', (select jsonb_object_agg(l.id, jsonb_build_object(
        'price', coalesce(t.amount, l.open_bid),
        'step', gavel.step(coalesce(t.amount, l.open_bid)),
        'bids', (select count(*) from gavel.bids b where b.round = r and b.lot = l.id),
        'recent', coalesce((select jsonb_agg(jsonb_build_object(
              'name', coalesce(h.name, l.rival_name), 'emoji', coalesce(h.emoji, l.rival_emoji),
              'number', h.number, 'amount', h.amount, 'at', extract(epoch from h.created_at)) order by h.amount desc)
            from (select p.name, p.emoji, p.number, b.amount, b.created_at
                  from gavel.bids b left join gavel.paddles p on p.number = b.paddle
                  where b.round = r and b.lot = l.id order by b.amount desc limit 5) h), '[]')))
      from gavel.lots l left join gavel.tops(r) t on t.lot = l.id),
    'winners', coalesce((select jsonb_agg(jsonb_build_object(
        'lot', l.id, 'lotName', l.name, 'name', coalesce(p.name, l.rival_name), 'emoji', coalesce(p.emoji, l.rival_emoji),
        'number', p.number, 'amount', t.amount) order by t.amount desc)
      from gavel.tops(prev) t join gavel.lots l on l.id = t.lot left join gavel.paddles p on p.number = t.paddle), '[]'));
end $$;

create function public.gus_join(p_name text, p_emoji text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  clean text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  k text;
  me gavel.paddles;
begin
  if char_length(clean) not between 2 and 24 or clean !~ '^[[:alpha:]][[:alpha:] .''-]*$' then
    return '{"ok": false, "message": "Use 2 to 24 letters so Gus Gus can read your name out loud."}';
  end if;
  k := gavel.key(clean);
  if exists (select 1 from gavel.blocked_words w
             cross join unnest(string_to_array(lower(regexp_replace(clean, '[^[:alpha:] ]', '', 'g')), ' ')) as part
             where k = w.word or part = w.word or (w.anywhere and part like '%' || w.word || '%')) then
    return '{"ok": false, "message": "Gus Gus is not saying that into a microphone. Try another name."}';
  end if;
  if p_emoji is null or p_emoji <> all (array['🦄','🐯','🦅','🐸','🐙','🦖','🌮','🥑','🍕','🎸','🚀','👑']) then
    return '{"ok": false, "message": "Pick one of the emojis on the list."}';
  end if;
  if (select count(*) from gavel.paddles where created_at > now() - interval '10 minutes') >= 60 then
    return '{"ok": false, "message": "Gus Gus ran out of paddles for a minute. Try again soon."}';
  end if;
  insert into gavel.paddles (name, emoji) values (clean, p_emoji) returning * into me;
  return jsonb_build_object('ok', true, 'token', me.token, 'number', me.number, 'name', me.name, 'emoji', me.emoji);
end $$;

create function public.gus_bid(p_token uuid, p_lot text, p_amount numeric)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  ts timestamptz;
  r timestamptz;
  me gavel.paddles;
  l gavel.lots;
  top record;
  price numeric;
  offer numeric := round(p_amount, 2);
  counter numeric;
  why text;
begin
  -- Locks are always taken paddle first, then lot, so two bids can never both win.
  select * into me from gavel.paddles where token = p_token for update;
  if me.number is null then
    return '{"ok": false, "code": "no_paddle", "message": "Grab a paddle first."}';
  end if;
  select * into l from gavel.lots where id = p_lot for update;
  if l.id is null or offer is null then
    return '{"ok": false, "message": "Gus Gus does not recognize that lot."}';
  end if;
  ts := clock_timestamp() + (select clock_offset from gavel.meta);
  r := gavel.round_end(ts);
  select t.paddle, t.amount into top from gavel.tops(r) t where t.lot = l.id;
  price := coalesce(top.amount, l.open_bid);

  if gavel.key(me.name) = any (l.self_keys) then
    why := 'You can''t bid on yourself. Gus Gus admires the confidence.';
  elsif top.amount is not null and (top.paddle = me.number or (top.paddle is null and gavel.key(me.name) = any (l.rival_keys))) then
    why := 'You''re already winning this one. Gus Gus says save your money.';
  elsif offer < price + gavel.step(price) then
    why := 'Somebody beat you to it. The price just went up!';
  elsif offer > gavel.available(me.number, ts) then
    why := 'You don''t have that many Gus Bucks left. Everybody gets $1,000,000 more each day.';
  elsif exists (select 1 from gavel.bids b where b.paddle = me.number and b.created_at > ts - interval '1 second') then
    why := 'Easy, tiger. Gus Gus can only talk so fast.';
  elsif (select count(*) from gavel.bids b where b.paddle = me.number and b.round = r) >= 500 then
    why := 'Your paddle arm needs a rest. That''s 500 bids this round.';
  end if;
  if why is not null then
    return jsonb_build_object('ok', false, 'message', why, 'state', public.gus_state(p_token));
  end if;

  insert into gavel.bids (round, lot, paddle, amount, created_at) values (r, l.id, me.number, offer, ts);
  if l.rival_name is not null and not gavel.key(me.name) = any (l.rival_keys) then
    counter := offer + gavel.step(offer);
    insert into gavel.bids (round, lot, paddle, amount, created_at) values (r, l.id, null, counter, ts);
  end if;
  update gavel.meta set version = version + 1 where only_row;

  return jsonb_build_object('ok', true, 'amount', offer, 'counter', counter, 'rival', l.rival_name, 'state', public.gus_state(p_token));
end $$;

-- Back office: list paddles, remove one (and its bids), or clear this round's bids.
create function public.gus_boss(p_pass text, p_action text, p_number bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h text;
  r timestamptz := gavel.round_end(gavel.clock());
begin
  select boss_hash into h from gavel.meta;
  if h is null or p_pass is null or extensions.crypt(p_pass, h) <> h then
    perform pg_sleep(1);
    return '{"ok": false, "message": "Wrong passcode."}';
  end if;
  if p_action = 'remove' then
    delete from gavel.paddles where number = p_number;
    update gavel.meta set version = version + 1 where only_row;
  elsif p_action = 'clear' then
    delete from gavel.bids where round = r;
    update gavel.meta set version = version + 1 where only_row;
  elsif p_action <> 'list' then
    return '{"ok": false, "message": "Unknown action."}';
  end if;
  return jsonb_build_object('ok', true, 'paddles', coalesce((
    select jsonb_agg(jsonb_build_object('number', x.number, 'name', x.name, 'emoji', x.emoji, 'bids', x.bids) order by x.number desc)
    from (select p.number, p.name, p.emoji, (select count(*) from gavel.bids b where b.paddle = p.number and b.round = r) as bids
          from gavel.paddles p order by p.number desc limit 200) x), '[]'));
end $$;

revoke all on all functions in schema gavel from public, anon, authenticated;
revoke all on function public.gus_state(uuid, text), public.gus_join(text, text), public.gus_bid(uuid, text, numeric), public.gus_boss(text, text, bigint) from public;
grant execute on function public.gus_state(uuid, text), public.gus_join(text, text), public.gus_bid(uuid, text, numeric), public.gus_boss(text, text, bigint) to anon, authenticated;
