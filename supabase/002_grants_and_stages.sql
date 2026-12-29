-- Run after schema.sql. Safe to run again.
grant usage on schema public to anon, authenticated;
grant select on items to anon, authenticated;
grant insert, update, delete on items to authenticated;
grant insert on enquiries, feedback to anon;
grant select, insert, update, delete on enquiries to authenticated;
grant select on feedback to authenticated;
alter table enquiries drop constraint if exists stage_allowed;
alter table enquiries add constraint stage_allowed check (stage in ('New','Contacted','Qualified','Inspection','Negotiation','Won','Lost'));
