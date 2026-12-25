-- BuggyRide campus mobility schema for Supabase (PostgreSQL).
-- Apply with the Supabase SQL editor or `supabase db push`.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id text primary key,
  name text not null,
  roll_no text not null unique,
  email text not null unique,
  phone text not null default '',
  role text not null default 'commuter' check (role in ('commuter', 'student', 'driver', 'guard', 'admin')),
  full_name text,
  emergency_contact text,
  roll_or_id text,
  vehicle_model text,
  license_no text,
  upi_id text,
  rating_avg numeric(3, 2) not null default 5.00,
  rating_count integer not null default 0,
  is_verified boolean not null default false,
  department text not null default '',
  vehicle_plate text not null default 'UK-04-',
  spare_helmets integer not null default 0 check (spare_helmets >= 0),
  avatar_url text,
  trust_score numeric(3, 2) not null default 4.90,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists emergency_contact text;
alter table public.profiles add column if not exists roll_or_id text;
alter table public.profiles add column if not exists vehicle_model text;
alter table public.profiles add column if not exists license_no text;
alter table public.profiles add column if not exists upi_id text;
alter table public.profiles add column if not exists rating_avg numeric(3, 2) not null default 5.00;
alter table public.profiles add column if not exists rating_count integer not null default 0;
alter table public.profiles add column if not exists is_verified boolean not null default false;
alter table public.profiles add column if not exists trust_score numeric(3, 2) not null default 4.90;
alter table public.profiles add column if not exists updated_at timestamptz not null default now();
alter table public.profiles alter column vehicle_plate set default 'UK-04-AZ-1082';
alter table public.profiles alter column spare_helmets set default 1;

create table if not exists public.rides (
  id uuid primary key default gen_random_uuid(),
  driver_id text not null,
  driver_name text not null,
  driver_roll text,
  origin text not null,
  destination text not null,
  departure_time text not null,
  vehicle_type text not null,
  vehicle_plate text not null,
  seats_total integer not null check (seats_total > 0),
  seats_available integer not null check (seats_available >= 0 and seats_available <= seats_total),
  spare_helmets integer not null default 0 check (spare_helmets >= 0),
  total_fuel_cost numeric(10, 2) not null default 0 check (total_fuel_cost >= 0),
  commute_mode text not null default 'Clear Weather',
  status text not null default 'OPEN' check (status in ('OPEN', 'FULL', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  driver_upi text,
  origin_coords jsonb,
  dest_coords jsonb,
  created_at timestamptz not null default now(),
  driver_department text not null default '',
  driver_avatar text,
  driver_phone text,
  vehicle_model text,
  price_per_seat numeric(10, 2) not null default 0 check (price_per_seat >= 0),
  notes text,
  is_covered boolean not null default false,
  is_exam_punctual boolean not null default false,
  rating numeric(3, 2) not null default 5,
  verified boolean not null default false
);

alter table public.rides drop constraint if exists rides_vehicle_type_check;
alter table public.rides
  add constraint rides_vehicle_type_check
  check (vehicle_type in ('bike', 'buggy', 'car', 'auto'));

create table if not exists public.ride_bookings (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id) on delete cascade,
  passenger_id text not null,
  passenger_name text not null,
  passenger_roll text not null,
  needs_helmet boolean not null default false,
  pickup_otp text not null check (pickup_otp ~ '^[0-9]{4}$'),
  fuel_share numeric(10, 2) not null default 0 check (fuel_share >= 0),
  booking_code text,
  passenger_phone text,
  seats_booked integer not null default 1 check (seats_booked > 0),
  amount_inr numeric(10, 2),
  payment_method text not null default 'UPI_DIRECT' check (payment_method in ('RAZORPAY', 'UPI_DIRECT')),
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING', 'UTR_SUBMITTED', 'PAID', 'REFUNDED')),
  utr_reference text,
  razorpay_order_id text,
  razorpay_payment_id text,
  booking_status text not null default 'RESERVED' check (booking_status in ('RESERVED', 'CONFIRMED', 'BOARDED', 'COMPLETED', 'CANCELLED')),
  status text not null default 'CONFIRMED' check (status in ('CONFIRMED', 'CANCELLED')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

alter table public.rides add column if not exists driver_upi text;
alter table public.rides add column if not exists origin_coords jsonb;
alter table public.rides add column if not exists dest_coords jsonb;
alter table public.ride_bookings add column if not exists booking_code text;
alter table public.ride_bookings add column if not exists passenger_phone text;
alter table public.ride_bookings add column if not exists seats_booked integer not null default 1;
alter table public.ride_bookings add column if not exists amount_inr numeric(10, 2);
alter table public.ride_bookings add column if not exists payment_method text not null default 'UPI_DIRECT';
alter table public.ride_bookings add column if not exists payment_status text not null default 'PENDING';
alter table public.ride_bookings add column if not exists utr_reference text;
alter table public.ride_bookings add column if not exists razorpay_order_id text;
alter table public.ride_bookings add column if not exists razorpay_payment_id text;
alter table public.ride_bookings add column if not exists booking_status text not null default 'RESERVED';

create table if not exists public.ride_reviews (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid references public.rides(id) on delete cascade,
  booking_id uuid references public.ride_bookings(id) on delete cascade,
  reviewer_id text not null,
  driver_id text not null,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.gate_passes (
  id uuid primary key default gen_random_uuid(),
  pass_code text not null unique check (pass_code ~ '^GP-[0-9]{4}$'),
  student_id text not null,
  student_name text not null,
  roll_no text not null,
  vehicle_plate text not null,
  reason text not null,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'OUT', 'RETURNED', 'OVERDUE', 'ESCALATED')),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  exit_stamped_at timestamptz,
  returned_at timestamptz,
  verified_by_guard text,
  overdue_reason text,
  overdue_proof_url text,
  lat double precision,
  lng double precision,
  parking_zone text not null default '',
  gate_id text,
  student_department text not null default '',
  student_phone text not null default '',
  has_spare_helmet boolean not null default false,
  turnaround_minutes integer,
  is_escalated boolean not null default false,
  constraint gate_pass_expiry_after_issue check (expires_at > issued_at)
);

alter table public.gate_passes add column if not exists verified_by_guard text;

create table if not exists public.gate_audit_logs (
  id uuid primary key default gen_random_uuid(),
  pass_id uuid references public.gate_passes(id) on delete cascade,
  pass_code text,
  action text not null,
  actor_role text,
  actor_name text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.buddy_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id text not null,
  sender_id text not null,
  sender_name text not null,
  recipient_name text not null,
  content text not null check (length(content) between 1 and 4000),
  created_at timestamptz not null default now(),
  recipient_id text not null
);

create table if not exists public.sos_alerts (
  id uuid primary key default gen_random_uuid(),
  student_id text not null,
  student_name text not null,
  roll_no text not null,
  lat double precision,
  lng double precision,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'RESOLVED')),
  resolved_by text,
  created_at timestamptz not null default now()
);

alter table public.sos_alerts add column if not exists resolved_by text;

-- Conflict-safe auth trigger supporting both personal and university emails
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_name text;
  v_base_roll text;
  v_final_roll text;
  v_role text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'member'), '@', 1)
  );

  v_base_roll := upper(coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'roll_no'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'roll_or_id'), ''),
    'USER-' || substr(new.id::text, 1, 8)
  ));

  -- Avoid unique constraint violation if a roll_no is already taken
  if exists (select 1 from public.profiles where roll_no = v_base_roll and id <> new.id::text) then
    v_final_roll := v_base_roll || '-' || upper(substr(new.id::text, 1, 4));
  else
    v_final_roll := v_base_roll;
  end if;

  v_role := case
    when lower(coalesce(new.raw_user_meta_data ->> 'role', '')) = 'driver' then 'driver'
    when lower(coalesce(new.raw_user_meta_data ->> 'role', '')) = 'commuter' then 'commuter'
    else 'student'
  end;

  insert into public.profiles (
    id, name, full_name, roll_no, roll_or_id, email, phone, role, department, vehicle_plate, spare_helmets, avatar_url
  ) values (
    new.id::text,
    v_name,
    v_name,
    v_final_roll,
    v_final_roll,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    v_role,
    coalesce(new.raw_user_meta_data ->> 'department', ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'vehicle_plate'), ''), 'UK-04-'),
    case when lower(coalesce(new.raw_user_meta_data ->> 'has_spare_helmet', 'false')) = 'true' then 1 else 0 end,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update set
    email = excluded.email,
    name = coalesce(nullif(excluded.name, ''), public.profiles.name),
    full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_buggyride on auth.users;
create trigger on_auth_user_created_buggyride
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

create index if not exists rides_status_departure_idx on public.rides (status, created_at desc);
create index if not exists ride_bookings_ride_status_idx on public.ride_bookings (ride_id, status);
create index if not exists gate_passes_student_issued_idx on public.gate_passes (student_id, issued_at desc);
create index if not exists gate_passes_status_idx on public.gate_passes (status);
create index if not exists gate_passes_status_issued_idx on public.gate_passes (status, issued_at desc);
create index if not exists gate_audit_logs_pass_created_idx on public.gate_audit_logs (pass_code, created_at desc);
create index if not exists buddy_messages_thread_created_idx on public.buddy_messages (thread_id, created_at asc);
create index if not exists sos_alerts_status_created_idx on public.sos_alerts (status, created_at desc);
drop index if exists public.ride_bookings_active_passenger_unique;
create unique index ride_bookings_active_passenger_unique
  on public.ride_bookings (ride_id, passenger_id)
  where status = 'CONFIRMED' and completed_at is null;

create or replace function public.has_campus_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()::text
      and p.role = any (allowed_roles)
  );
$$;
revoke all on function public.has_campus_role(text[]) from public;
grant execute on function public.has_campus_role(text[]) to authenticated;

create or replace function public.resolve_campus_profile(p_roll_no text)
returns table (id text, name text, roll_no text, department text, avatar_url text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.id, p.name, p.roll_no, p.department, p.avatar_url
  from public.profiles p
  where auth.uid() is not null and p.roll_no = p_roll_no
  limit 1;
$$;
revoke all on function public.resolve_campus_profile(text) from public;
grant execute on function public.resolve_campus_profile(text) to authenticated;

create or replace function public.protect_gate_pass_update()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required to update gate passes';
  end if;

  if public.has_campus_role(array['admin']) then
    return new;
  end if;

  if public.has_campus_role(array['guard']) then
    if new.id is distinct from old.id
      or new.pass_code is distinct from old.pass_code
      or new.student_id is distinct from old.student_id
      or new.student_name is distinct from old.student_name
      or new.roll_no is distinct from old.roll_no
      or new.vehicle_plate is distinct from old.vehicle_plate
      or new.lat is distinct from old.lat
      or new.lng is distinct from old.lng
      or new.issued_at is distinct from old.issued_at
      or new.expires_at is distinct from old.expires_at then
      raise exception 'Guard updates cannot modify gate-pass identity or issue details';
    end if;
    return new;
  end if;

  if old.student_id <> auth.uid()::text
    or not public.has_campus_role(array['commuter', 'student', 'driver'])
    or new.id is distinct from old.id
    or new.pass_code is distinct from old.pass_code
    or new.student_id is distinct from old.student_id
    or new.student_name is distinct from old.student_name
    or new.roll_no is distinct from old.roll_no
    or new.vehicle_plate is distinct from old.vehicle_plate
    or new.parking_zone is distinct from old.parking_zone
    or new.gate_id is distinct from old.gate_id
    or new.student_department is distinct from old.student_department
    or new.student_phone is distinct from old.student_phone
    or new.has_spare_helmet is distinct from old.has_spare_helmet
    or new.lat is distinct from old.lat
    or new.lng is distinct from old.lng
    or new.issued_at is distinct from old.issued_at
    or new.expires_at is distinct from old.expires_at
    or new.exit_stamped_at is distinct from old.exit_stamped_at
    or new.is_escalated is distinct from old.is_escalated
    or new.status not in ('ACTIVE', 'OVERDUE', 'RETURNED')
    or (old.status = 'RETURNED' and new.status <> 'RETURNED')
    or (old.status = 'OUT' and new.status = 'ACTIVE') then
    raise exception 'Students may only update their own pass return details';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_gate_pass_update_trigger on public.gate_passes;
create trigger protect_gate_pass_update_trigger
  before update on public.gate_passes
  for each row execute procedure public.protect_gate_pass_update();

alter table public.profiles enable row level security;
alter table public.rides enable row level security;
alter table public.ride_bookings enable row level security;
alter table public.gate_passes enable row level security;
alter table public.gate_audit_logs enable row level security;
alter table public.buddy_messages enable row level security;
alter table public.sos_alerts enable row level security;

drop policy if exists "Profiles visible to owner and campus staff" on public.profiles;
create policy "Profiles visible to owner and campus staff"
  on public.profiles for select to authenticated
  using (id = auth.uid()::text or public.has_campus_role(array['guard', 'admin']));

drop policy if exists "Users create their own profile" on public.profiles;
create policy "Users create their own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid()::text and role in ('commuter', 'student', 'driver'));

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()::text)
  with check (
    id = auth.uid()::text
    and (
      public.has_campus_role(array['admin'])
      or (
        role in ('commuter', 'student', 'driver')
        and public.has_campus_role(array['commuter', 'student', 'driver'])
      )
    )
  );

drop policy if exists "Authenticated campus members read rides" on public.rides;
create policy "Authenticated campus members read rides"
  on public.rides for select to authenticated using (true);
drop policy if exists "Students post their own rides" on public.rides;
create policy "Students post their own rides"
  on public.rides for insert to authenticated
  with check (driver_id = auth.uid()::text and public.has_campus_role(array['commuter', 'student', 'driver', 'admin']));
drop policy if exists "Drivers and staff update rides" on public.rides;
create policy "Drivers and staff update rides"
  on public.rides for update to authenticated
  using (driver_id = auth.uid()::text or public.has_campus_role(array['admin']))
  with check (driver_id = auth.uid()::text or public.has_campus_role(array['admin']));
drop policy if exists "Admins delete rides" on public.rides;
create policy "Admins delete rides"
  on public.rides for delete to authenticated
  using (public.has_campus_role(array['admin']));

drop policy if exists "Passengers and staff read bookings" on public.ride_bookings;
create policy "Passengers and staff read bookings"
  on public.ride_bookings for select to authenticated
  using (
    passenger_id = auth.uid()::text
    or public.has_campus_role(array['guard', 'admin'])
    or exists (select 1 from public.rides r where r.id = ride_id and r.driver_id = auth.uid()::text)
  );

drop policy if exists "Students and guards read gate passes" on public.gate_passes;
create policy "Students and guards read gate passes"
  on public.gate_passes for select to authenticated
  using (student_id = auth.uid()::text or public.has_campus_role(array['guard', 'admin']));
drop policy if exists "Students issue their own gate passes" on public.gate_passes;
create policy "Students issue their own gate passes"
  on public.gate_passes for insert to authenticated
  with check (
    student_id = auth.uid()::text
    and public.has_campus_role(array['commuter', 'student', 'driver', 'admin'])
    and status = 'ACTIVE'
    and exit_stamped_at is null
    and expires_at = issued_at + interval '15 minutes'
  );
drop policy if exists "Students update their gate-pass return details" on public.gate_passes;
create policy "Students update their gate-pass return details"
  on public.gate_passes for update to authenticated
  using (student_id = auth.uid()::text and public.has_campus_role(array['commuter', 'student', 'driver']))
  with check (
    student_id = auth.uid()::text
    and public.has_campus_role(array['commuter', 'student', 'driver'])
    and status in ('ACTIVE', 'OVERDUE', 'RETURNED')
  );
drop policy if exists "Guards update gate-pass state" on public.gate_passes;
create policy "Guards update gate-pass state"
  on public.gate_passes for update to authenticated
  using (public.has_campus_role(array['guard', 'admin']))
  with check (public.has_campus_role(array['guard', 'admin']));

drop policy if exists "Message participants read their threads" on public.buddy_messages;
create policy "Message participants read their threads"
  on public.buddy_messages for select to authenticated
  using (sender_id = auth.uid()::text or recipient_id = auth.uid()::text);
drop policy if exists "Users send messages as themselves" on public.buddy_messages;
create policy "Users send messages as themselves"
  on public.buddy_messages for insert to authenticated
  with check (sender_id = auth.uid()::text);

drop policy if exists "Students and guards read SOS alerts" on public.sos_alerts;
create policy "Students and guards read SOS alerts"
  on public.sos_alerts for select to authenticated
  using (student_id = auth.uid()::text or public.has_campus_role(array['guard', 'admin']));
drop policy if exists "Students create their own SOS alerts" on public.sos_alerts;
create policy "Students create their own SOS alerts"
  on public.sos_alerts for insert to authenticated
  with check (student_id = auth.uid()::text);
drop policy if exists "Students and guards resolve SOS alerts" on public.sos_alerts;
create policy "Students and guards resolve SOS alerts"
  on public.sos_alerts for update to authenticated
  using (student_id = auth.uid()::text or public.has_campus_role(array['guard', 'admin']))
  with check (student_id = auth.uid()::text or public.has_campus_role(array['guard', 'admin']));

drop policy if exists "Students and guards read gate audit logs" on public.gate_audit_logs;
create policy "Students and guards read gate audit logs"
  on public.gate_audit_logs for select to authenticated
  using (
    public.has_campus_role(array['guard', 'admin'])
    or exists (
      select 1 from public.gate_passes gp
      where gp.id = pass_id and gp.student_id = auth.uid()::text
    )
  );

create or replace function public.book_ride(
  p_ride_id uuid,
  p_passenger_id text,
  p_passenger_name text,
  p_passenger_roll text,
  p_needs_helmet boolean
)
returns table (booking_id uuid, pickup_otp text, seats_available integer, spare_helmets integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ride public.rides%rowtype;
  v_otp text;
  v_booking_id uuid;
begin
  if auth.uid() is null or p_passenger_id <> auth.uid()::text then
    raise exception 'Booking identity does not match the authenticated user';
  end if;
  if not exists (
    select 1 from public.profiles p
    where p.id = auth.uid()::text
      and p.role in ('commuter', 'student', 'driver', 'admin')
  ) then
    raise exception 'A verified campus profile is required to book a ride';
  end if;

  update public.rides r
  set seats_available = r.seats_available - 1,
      spare_helmets = r.spare_helmets - case when p_needs_helmet then 1 else 0 end,
      status = case when r.seats_available - 1 = 0 then 'FULL' else 'OPEN' end
  where r.id = p_ride_id
    and r.status = 'OPEN'
    and r.seats_available > 0
    and (not p_needs_helmet or r.spare_helmets > 0)
  returning r.* into v_ride;

  if not found then
    raise exception 'Ride is full or does not have a spare helmet';
  end if;

  v_otp := lpad((floor(random() * 9000) + 1000)::integer::text, 4, '0');
  insert into public.ride_bookings (
    ride_id, passenger_id, passenger_name, passenger_roll, needs_helmet, pickup_otp, fuel_share
  ) values (
    v_ride.id, p_passenger_id, p_passenger_name, p_passenger_roll, p_needs_helmet, v_otp, v_ride.price_per_seat
  ) returning id into v_booking_id;

  return query select v_booking_id, v_otp, v_ride.seats_available, v_ride.spare_helmets;
end;
$$;

revoke all on function public.book_ride(uuid, text, text, text, boolean) from public;
grant execute on function public.book_ride(uuid, text, text, text, boolean) to authenticated;

create or replace function public.cancel_ride_booking(p_booking_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_booking public.ride_bookings%rowtype;
begin
  select * into v_booking
  from public.ride_bookings
  where id = p_booking_id
  for update;

  if not found or v_booking.passenger_id <> auth.uid()::text then
    raise exception 'Booking not found for the authenticated passenger';
  end if;

  if v_booking.status = 'CONFIRMED' and v_booking.completed_at is null then
    update public.ride_bookings set status = 'CANCELLED' where id = v_booking.id;
    update public.rides
    set seats_available = least(seats_total, seats_available + 1),
        spare_helmets = spare_helmets + case when v_booking.needs_helmet then 1 else 0 end,
        status = 'OPEN'
    where id = v_booking.ride_id;
  end if;
end;
$$;

revoke all on function public.cancel_ride_booking(uuid) from public;
grant execute on function public.cancel_ride_booking(uuid) to authenticated;

create or replace function public.complete_ride_booking(p_booking_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.ride_bookings
  set completed_at = now()
  where id = p_booking_id
    and passenger_id = auth.uid()::text
    and status = 'CONFIRMED'
    and completed_at is null;

  if not found then
    raise exception 'Active booking not found for the authenticated passenger';
  end if;
end;
$$;

revoke all on function public.complete_ride_booking(uuid) from public;
grant execute on function public.complete_ride_booking(uuid) to authenticated;

create or replace function public.book_ride_seat(
  p_ride_id uuid,
  p_passenger_id text,
  p_passenger_name text,
  p_passenger_roll text,
  p_needs_helmet boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ride public.rides%rowtype;
  v_otp text;
  v_fuel_share numeric(10, 2);
  v_booking_id uuid;
begin
  if auth.uid() is null or p_passenger_id <> auth.uid()::text then
    raise exception 'Booking identity does not match the authenticated user';
  end if;

  select * into v_ride
  from public.rides
  where id = p_ride_id
  for update;

  if not found then
    raise exception 'Ride % not found', p_ride_id;
  end if;

  if v_ride.seats_available <= 0 or v_ride.status not in ('OPEN') then
    raise exception 'No seats available on this ride';
  end if;

  if p_needs_helmet and v_ride.spare_helmets <= 0 then
    raise exception 'No spare helmet available on this ride';
  end if;

  update public.rides
  set seats_available = seats_available - 1,
      spare_helmets = spare_helmets - case when p_needs_helmet then 1 else 0 end,
      status = case when seats_available - 1 = 0 then 'FULL' else status end
  where id = v_ride.id
  returning * into v_ride;

  v_otp := lpad(floor(random() * 10000)::integer::text, 4, '0');
  v_fuel_share := coalesce(
    nullif(v_ride.price_per_seat, 0),
    round(v_ride.total_fuel_cost / greatest(1, v_ride.seats_total), 2)
  );

  insert into public.ride_bookings (
    ride_id, passenger_id, passenger_name, passenger_roll, needs_helmet, pickup_otp, fuel_share, payment_status, status
  ) values (
    v_ride.id, p_passenger_id, p_passenger_name, p_passenger_roll, p_needs_helmet, v_otp, v_fuel_share, 'PENDING', 'CONFIRMED'
  )
  returning id into v_booking_id;

  return jsonb_build_object(
    'booking_id', v_booking_id,
    'ride_id', v_ride.id,
    'pickup_otp', v_otp,
    'fuel_share', v_fuel_share,
    'seats_available', v_ride.seats_available,
    'spare_helmets', v_ride.spare_helmets
  );
end;
$$;

revoke all on function public.book_ride_seat(uuid, text, text, text, boolean) from public;
grant execute on function public.book_ride_seat(uuid, text, text, text, boolean) to authenticated;

create or replace function public.issue_gate_pass(
  p_student_id text,
  p_student_name text,
  p_roll_no text,
  p_vehicle_plate text,
  p_reason text,
  p_lat double precision default null,
  p_lng double precision default null,
  p_parking_zone text default '',
  p_gate_id text default 'GATE-1',
  p_student_department text default '',
  p_student_phone text default '',
  p_has_spare_helmet boolean default false
)
returns public.gate_passes
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_active_count integer;
  v_today_count integer;
  v_pass_code text;
  v_pass public.gate_passes%rowtype;
begin
  if auth.uid() is null or p_student_id <> auth.uid()::text then
    raise exception 'Gate pass identity does not match the authenticated user';
  end if;

  select count(*) into v_active_count
  from public.gate_passes
  where student_id = p_student_id
    and status in ('ACTIVE', 'OUT', 'OVERDUE');

  if v_active_count > 0 then
    raise exception 'Student already has an active or unresolved gate pass';
  end if;

  select count(*) into v_today_count
  from public.gate_passes
  where student_id = p_student_id
    and (issued_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date;

  if v_today_count >= 2 then
    raise exception 'Daily quota reached (2/2 passes used today in Asia/Kolkata)';
  end if;

  loop
    v_pass_code := 'GP-' || lpad((floor(random() * 9000) + 1000)::integer::text, 4, '0');
    exit when not exists (select 1 from public.gate_passes where pass_code = v_pass_code);
  end loop;

  insert into public.gate_passes (
    pass_code, student_id, student_name, roll_no, vehicle_plate, reason, status,
    issued_at, expires_at, lat, lng, parking_zone, gate_id,
    student_department, student_phone, has_spare_helmet, is_escalated
  ) values (
    v_pass_code, p_student_id, p_student_name, p_roll_no, p_vehicle_plate, p_reason, 'ACTIVE',
    now(), now() + interval '15 minutes', p_lat, p_lng, coalesce(p_parking_zone, ''),
    coalesce(p_gate_id, 'GATE-1'), coalesce(p_student_department, ''),
    coalesce(p_student_phone, ''), coalesce(p_has_spare_helmet, false), false
  )
  returning * into v_pass;

  insert into public.gate_audit_logs (
    pass_id, pass_code, action, actor_role, actor_name, notes
  ) values (
    v_pass.id, v_pass.pass_code, 'ISSUED', 'student', p_student_name,
    'Issued 15-min pass for: ' || p_reason
  );

  return v_pass;
end;
$$;

revoke all on function public.issue_gate_pass(text, text, text, text, text, double precision, double precision, text, text, text, text, boolean) from public;
grant execute on function public.issue_gate_pass(text, text, text, text, text, double precision, double precision, text, text, text, text, boolean) to authenticated;

create or replace function public.confirm_booking_payment(
  p_booking_id uuid,
  p_method text,
  p_reference text,
  p_verified_by_driver boolean default false
)
returns public.ride_bookings
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_booking public.ride_bookings%rowtype;
  v_next_payment_status text;
begin
  if auth.uid() is null then
    raise exception 'An authenticated campus account is required';
  end if;

  if coalesce(upper(trim(p_method)), '') <> 'UPI_DIRECT' then
    raise exception 'Razorpay payments must be confirmed by the verified payment service';
  end if;

  select * into v_booking
  from public.ride_bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking % not found', p_booking_id;
  end if;

  if p_verified_by_driver then
    if not (
      public.has_campus_role(array['admin'])
      or exists (
        select 1
        from public.rides r
        where r.id = v_booking.ride_id
          and r.driver_id = auth.uid()::text
      )
    ) then
      raise exception 'Only the assigned driver or an administrator can verify this payment';
    end if;
    if v_booking.payment_status <> 'UTR_SUBMITTED' then
      raise exception 'A submitted UPI payment is required before driver verification';
    end if;
    v_next_payment_status := 'PAID';
  else
    if v_booking.passenger_id <> auth.uid()::text then
      raise exception 'Only the booking passenger can submit a UPI reference';
    end if;
    if v_booking.payment_status <> 'PENDING' then
      raise exception 'This booking is not awaiting a UPI reference';
    end if;
    if trim(coalesce(p_reference, '')) !~ '^[A-Za-z0-9]{12,22}$' then
      raise exception 'A valid UPI UTR reference is required';
    end if;
    v_next_payment_status := 'UTR_SUBMITTED';
  end if;

  update public.ride_bookings
  set payment_method = upper(trim(p_method)),
      payment_status = v_next_payment_status,
      utr_reference = case when p_verified_by_driver then utr_reference else upper(trim(p_reference)) end,
      booking_status = 'CONFIRMED'
  where id = p_booking_id
  returning * into v_booking;

  return v_booking;
end;
$$;

revoke all on function public.confirm_booking_payment(uuid, text, text, boolean) from public;
grant execute on function public.confirm_booking_payment(uuid, text, text, boolean) to authenticated;

create or replace function public.cancel_booking_and_restore_seat(p_booking_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.cancel_ride_booking(p_booking_id);
  update public.ride_bookings set booking_status = 'CANCELLED' where id = p_booking_id;
end;
$$;

revoke all on function public.cancel_booking_and_restore_seat(uuid) from public;
grant execute on function public.cancel_booking_and_restore_seat(uuid) to authenticated;

create or replace function public.verify_gate_pass(
  p_pass_code text,
  p_action text,
  p_guard_name text,
  p_notes text default null
)
returns public.gate_passes
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_pass public.gate_passes%rowtype;
  v_action text := upper(trim(p_action));
  v_next_status text;
  v_audit_action text;
  v_turnaround integer;
begin
  if auth.uid() is null or not public.has_campus_role(array['guard', 'admin']) then
    raise exception 'Only authorized gate guards or admins may verify gate passes';
  end if;

  select * into v_pass
  from public.gate_passes
  where pass_code = p_pass_code
  for update;

  if not found then
    raise exception 'Gate pass % not found', p_pass_code;
  end if;

  if v_action in ('OUT', 'STAMP_EXIT', 'APPROVE_EXIT') then
    v_next_status := 'OUT';
    v_audit_action := 'OUT';
    update public.gate_passes
    set status = v_next_status,
        exit_stamped_at = coalesce(exit_stamped_at, now()),
        verified_by_guard = p_guard_name
    where id = v_pass.id
    returning * into v_pass;
  elsif v_action in ('RETURNED', 'CONFIRM_RETURN') then
    v_turnaround := greatest(1, round(extract(epoch from (now() - v_pass.issued_at)) / 60.0)::integer);
    if now() > v_pass.expires_at and v_pass.overdue_proof_url is null and p_notes is null then
      v_next_status := 'OVERDUE';
      v_audit_action := 'OVERDUE';
    else
      v_next_status := 'RETURNED';
      v_audit_action := 'RETURNED';
    end if;
    update public.gate_passes
    set status = v_next_status,
        returned_at = case when v_next_status = 'RETURNED' then now() else returned_at end,
        turnaround_minutes = case when v_next_status = 'RETURNED' then v_turnaround else turnaround_minutes end,
        verified_by_guard = p_guard_name,
        overdue_reason = coalesce(p_notes, overdue_reason)
    where id = v_pass.id
    returning * into v_pass;
  elsif v_action in ('ESCALATED', 'ESCALATE') then
    v_next_status := 'ESCALATED';
    v_audit_action := 'ESCALATED';
    update public.gate_passes
    set status = v_next_status,
        is_escalated = true,
        verified_by_guard = p_guard_name,
        overdue_reason = coalesce(p_notes, overdue_reason)
    where id = v_pass.id
    returning * into v_pass;
  else
    raise exception 'Unsupported gate verification action: %', p_action;
  end if;

  insert into public.gate_audit_logs (
    pass_id, pass_code, action, actor_role, actor_name, notes
  ) values (
    v_pass.id, v_pass.pass_code, v_audit_action, 'guard', p_guard_name, p_notes
  );

  return v_pass;
end;
$$;

revoke all on function public.verify_gate_pass(text, text, text, text) from public;
grant execute on function public.verify_gate_pass(text, text, text, text) to authenticated;

grant select, insert, update, delete on public.profiles, public.rides,
  public.gate_passes, public.buddy_messages, public.sos_alerts to authenticated;
grant select on public.ride_bookings, public.gate_audit_logs to authenticated;

create table if not exists public.ride_locations (
  ride_id uuid primary key references public.rides(id) on delete cascade,
  driver_id text not null,
  lat double precision not null,
  lng double precision not null,
  heading real not null default 0,
  speed real not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.ride_locations enable row level security;

drop policy if exists "Authenticated campus members read live ride locations" on public.ride_locations;
create policy "Authenticated campus members read live ride locations"
  on public.ride_locations for select to authenticated
  using (public.has_campus_role(array['commuter', 'student', 'driver', 'guard', 'admin']));

drop policy if exists "Drivers upsert their own live ride location" on public.ride_locations;
create policy "Drivers upsert their own live ride location"
  on public.ride_locations for insert to authenticated
  with check (driver_id = auth.uid()::text or public.has_campus_role(array['guard', 'admin']));

drop policy if exists "Drivers update their own live ride location" on public.ride_locations;
create policy "Drivers update their own live ride location"
  on public.ride_locations for update to authenticated
  using (driver_id = auth.uid()::text or public.has_campus_role(array['guard', 'admin']))
  with check (driver_id = auth.uid()::text or public.has_campus_role(array['guard', 'admin']));

grant select, insert, update on public.ride_locations to authenticated;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['rides', 'ride_bookings', 'gate_passes', 'gate_audit_logs', 'buddy_messages', 'sos_alerts', 'ride_locations']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;

insert into public.profiles (id, name, roll_no, email, role, department, vehicle_plate, upi_id, spare_helmets, avatar_url)
values
  ('demo-student-aarav', 'Aarav Sharma', '21041042', 'aarav.demo@amrapali.ac.in', 'student',
   'B.Tech CSE - Final Year', 'UK-04-AB-4412', 'aarav.sharma@okicici', 1,
   'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'),
  ('demo-guard-suraj', 'Suraj Singh', 'GD-09', 'suraj.singh@amrapali.ac.in', 'guard',
   'Campus Security', 'UK-04-GD-0009', null, 0, null),
  ('demo-guard-gate1', 'Gate 1 Security Warden', 'GD-01', 'gate1.guard@amrapali.ac.in', 'guard',
   'Gate 1 Security', 'UK-04-GD-0001', null, 0, null),
  ('demo-guard-gate2', 'Gate 2 Security Warden', 'GD-02', 'gate2.guard@amrapali.ac.in', 'guard',
   'Gate 2 Security', 'UK-04-GD-0002', null, 0, null)
on conflict (id) do update set
  name = excluded.name, role = excluded.role, department = excluded.department,
  vehicle_plate = excluded.vehicle_plate, upi_id = excluded.upi_id, spare_helmets = excluded.spare_helmets;

update public.profiles
set
  role = 'guard',
  department = coalesce(nullif(department, ''), 'Campus Security'),
  updated_at = now()
where lower(email) in (
  lower('suraj.singh@amrapali.ac.in'),
  lower('gate1.guard@amrapali.ac.in'),
  lower('gate2.guard@amrapali.ac.in')
);

insert into public.profiles (id, name, roll_no, email, role, department, vehicle_plate, upi_id, spare_helmets)
values
  ('demo-student-rohan', 'Rohan Mehra', '21041089', 'rohan.mehra@amrapali.ac.in', 'student',
   'B.Tech ECE - 3rd Year', 'UK-04-AZ-1082', 'rohan.mehra@okicici', 1),
  ('demo-student-ananya', 'Ananya Verma', '21041012', 'ananya.verma@amrapali.ac.in', 'student',
   'B.Tech CSE - Final Year', 'UK-04-BP-9901', 'ananya.verma@okaxis', 0)
on conflict (id) do nothing;

insert into public.rides (
  id, driver_id, driver_name, driver_roll, driver_department, driver_avatar, driver_phone, driver_upi,
  origin, destination, departure_time, vehicle_type, vehicle_model, vehicle_plate,
  seats_total, seats_available, spare_helmets, total_fuel_cost, price_per_seat,
  commute_mode, status, notes, is_covered, is_exam_punctual, rating, verified
)
values
  ('00000000-0000-4000-8000-000000000101', 'demo-student-rohan', 'Rohan Mehra', '21041089',
   'B.Tech ECE - 3rd Year', null, '+91 98234 56789', 'rohan.mehra@okicici', 'Amrapali University, Kaladhungi Road',
   'Tikonia Chouraha', '10:45 AM', 'bike', 'Royal Enfield Hunter 350', 'UK-04-AZ-1082',
   1, 1, 1, 30, 30, 'CAMPUS', 'OPEN', 'Direct route via Kaladhungi Road.', false, false, 4.9, true),
  ('00000000-0000-4000-8000-000000000102', 'demo-student-ananya', 'Ananya Verma', '21041012',
   'B.Tech CSE - Final Year', null, '+91 97654 32109', 'ananya.verma@okaxis', 'Lamachaur',
   'Kathgodam Railway Station', '08:20 AM', 'car', 'Hyundai i20 Asta', 'UK-04-BP-9901',
   3, 2, 0, 135, 45, 'CAMPUS', 'OPEN', 'Covered carpool for exams and trains.', true, true, 4.95, true),
  ('00000000-0000-4000-8000-000000000103', 'amrapali-campus-shuttle', 'Amrapali Green Campus E-Buggy #2', null,
   'Amrapali Student Green Mobility', null, '+91 5946 299881', 'shuttle.amrapali@okicici', 'Amrapali University, Lamachaur',
   'Kusumkhera', '08:15 AM', 'buggy', 'Electric 8-Seater Covered Buggy', 'UK-04-EV-02',
   6, 4, 0, 15, 15, 'CAMPUS', 'OPEN', 'Official high-frequency campus shuttle.', true, true, 4.88, true),
  ('00000000-0000-4000-8000-000000000104', 'demo-student-rohan', 'Haldwani Green Mobility', '21041089',
   'B.Tech ECE - 3rd Year', null, '+91 98234 56789', 'rohan.mehra@okicici', 'Amrapali University, Lamachaur',
   'Tikonia Chouraha', '08:35 AM', 'auto', 'Electric Campus E-Auto', 'UK-04-EA-01',
   3, 2, 0, 48, 24, 'CAMPUS', 'OPEN', 'Shared electric three-wheeler along the Kaladhungi Road corridor.', true, true, 4.86, true)
on conflict (id) do update set driver_upi = excluded.driver_upi;

insert into public.buddy_messages (id, thread_id, sender_id, sender_name, recipient_id, recipient_name, content)
values
  ('00000000-0000-4000-8000-000000000301', 'b1', 'demo-student-rohan', 'Rohan Mehra',
   'demo-student-aarav', 'Aarav Sharma', 'Heading to Tikonia Chouraha after lab. Spare helmet is ready.'),
  ('00000000-0000-4000-8000-000000000302', 'b1', 'demo-student-aarav', 'Aarav Sharma',
   'demo-student-rohan', 'Rohan Mehra', 'Thanks! I will meet you at the Kaladhungi Road gate.')
on conflict (id) do nothing;

insert into public.sos_alerts (id, student_id, student_name, roll_no, lat, lng, status, created_at)
values (
  '00000000-0000-4000-8000-000000000401', 'demo-student-aarav', 'Aarav Sharma', '21041042',
  29.2225, 79.4395, 'RESOLVED', now() - interval '1 day'
)
on conflict (id) do nothing;

insert into public.gate_passes (
  id, pass_code, student_id, student_name, roll_no, vehicle_plate, reason,
  status, issued_at, expires_at, exit_stamped_at, parking_zone, gate_id,
  student_department, student_phone, has_spare_helmet, is_escalated, overdue_reason
)
values
  ('00000000-0000-4000-8000-000000000201', 'GP-8492', 'demo-student-aarav', 'Aarav Sharma',
   '21041042', 'UK-04-AB-4412', 'Forgot Helmet on Bike', 'OUT',
   now() - interval '4 minutes', now() + interval '11 minutes', now() - interval '3 minutes',
   'Outer Two-Wheeler Lot - Kaladhungi Road', 'GATE-1', 'B.Tech CSE - Final Year',
   '+91 98765 43210', true, false, null),
  ('00000000-0000-4000-8000-000000000202', 'GP-8488', 'demo-student-kunal', 'Kunal Singhal',
   '22041119', 'UK-04-BF-7110', 'Left Bag/Laptop in Parking', 'ESCALATED',
   now() - interval '32 minutes', now() - interval '17 minutes', now() - interval '31 minutes',
   'Faculty & Four-Wheeler North Bay', 'GATE-2', 'B.Tech ECE - 3rd Year',
   '+91 98112 23344', false, true, 'Pass exceeded the 30-minute campus limit.')
on conflict (id) do nothing;