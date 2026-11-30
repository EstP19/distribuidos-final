
begin;
drop policy if exists temporal_demo_catalog_read on public.clinical_package_releases;
create policy temporal_demo_catalog_read on public.clinical_package_releases
for select to authenticated using (
  (select auth.jwt() ->> 'email') = 'demo-local-web@example.com'
  and country_code = 'CO' and domain in ('growth', 'immunization') and status = 'active'
);
commit;
