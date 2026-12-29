-- Run after 002. Safe to run again.
create table if not exists staff (user_id uuid primary key references auth.users on delete cascade, email text not null, name text, is_admin boolean not null default false, perms text[] not null default '{}', active boolean not null default true);
create unique index if not exists only_one_admin on staff (is_admin) where is_admin;
create or replace function has_perm(p text) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from staff where user_id = auth.uid() and active and (is_admin or p = any(perms))) $$;
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from staff where user_id = auth.uid() and active and is_admin) $$;
alter table staff enable row level security;
revoke all on staff from anon, authenticated;
grant select, update (name, perms, active) on staff to authenticated;
grant select, insert on staff to service_role;
drop policy if exists own_row on staff;
create policy own_row on staff for select to authenticated using (user_id = auth.uid() or is_admin());
drop policy if exists admin_edits on staff;
create policy admin_edits on staff for update to authenticated using (is_admin() and not staff.is_admin) with check (is_admin() and not staff.is_admin);

-- Replace "any signed-in user can do everything" with per-permission rules.
drop policy if exists staff_items on items;
drop policy if exists staff_enquiries on enquiries;
drop policy if exists staff_feedback on feedback;
drop policy if exists staff_photos on storage.objects;
drop policy if exists add_items on items;
create policy add_items on items for insert to authenticated with check (has_perm('listings'));
drop policy if exists edit_items on items;
create policy edit_items on items for update to authenticated using (has_perm('listings')) with check (has_perm('listings'));
drop policy if exists delete_items on items;
create policy delete_items on items for delete to authenticated using (has_perm('delete'));
revoke update, delete on enquiries from authenticated;
grant update (stage) on enquiries to authenticated;
drop policy if exists see_enquiries on enquiries;
create policy see_enquiries on enquiries for select to authenticated using (has_perm('view_enquiries'));
drop policy if exists move_enquiries on enquiries;
create policy move_enquiries on enquiries for update to authenticated using (has_perm('update_enquiries'));
drop policy if exists see_feedback on feedback;
create policy see_feedback on feedback for select to authenticated using (has_perm('view_enquiries'));
drop policy if exists see_photos on storage.objects;
create policy see_photos on storage.objects for select to authenticated using (bucket_id = 'photos' and (has_perm('listings') or has_perm('delete')));
drop policy if exists add_photos on storage.objects;
create policy add_photos on storage.objects for insert to authenticated with check (bucket_id = 'photos' and has_perm('listings'));
drop policy if exists delete_photos on storage.objects;
create policy delete_photos on storage.objects for delete to authenticated using (bucket_id = 'photos' and has_perm('delete'));

-- ONCE: create your own user in Authentication > Users, then run this with your email:
-- insert into staff (user_id, email, name, is_admin) select id, email, 'Administrator', true from auth.users where email = 'YOU@EXAMPLE.COM';
