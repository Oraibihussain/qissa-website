-- ٢٨ ديسمبر: Data API كان مطفي للمشروع كله (لأن فيه بيانات منصة الإيميلات).
-- ننقل جداول المشتركين لقسم خاص «members» ونفتح Data API له بس، والقسم العام public يظل مسكّر.
create schema if not exists members;
alter table if exists public.member_profiles set schema members;
alter table if exists public.member_activity set schema members;
grant usage on schema members to authenticated;
grant select, insert, update on members.member_profiles to authenticated;
grant select, insert on members.member_activity to authenticated;
revoke all on members.member_profiles from anon;
revoke all on members.member_activity from anon;
alter default privileges in schema members revoke all on tables from anon;
select table_schema, table_name, (select relrowsecurity from pg_class where oid = (table_schema||'.'||table_name)::regclass) as rls
from information_schema.tables where table_schema = 'members';
