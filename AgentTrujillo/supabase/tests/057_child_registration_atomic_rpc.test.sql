-- Synthetic fixtures only. All rows and temporary helpers roll back.
begin;
select plan(20);

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('11110000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'registration-owner@example.invalid', 'fixture', now(), '{}', '{}', now(), now()),
  ('11110000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'registration-foreign@example.invalid', 'fixture', now(), '{}', '{}', now(), now());
insert into public.guardian_profiles (user_id, display_name)
values ('11110000-0000-4000-8000-000000000001', 'Fixture owner'), ('11110000-0000-4000-8000-000000000002', 'Fixture foreign')
on conflict (user_id) do nothing;
insert into public.care_spaces (id, name, created_by)
values ('11110000-0000-4000-8000-000000000003', 'Fixture family', '11110000-0000-4000-8000-000000000001');
insert into public.care_space_members (care_space_id, user_id, member_role, status, valid_from)
values ('11110000-0000-4000-8000-000000000003', '11110000-0000-4000-8000-000000000001', 'owner', 'active', now() - interval '2 days');
insert into public.consent_definitions (id, consent_type, jurisdiction, version, locale, title, document_uri, content_sha256, effective_from, status)
values ('11110000-0000-4000-8000-000000000004', 'privacy', 'CO', 'registration-fixture', 'es-CO', 'Fixture privacy', 'https://example.invalid/privacy', repeat('a',64), current_date, 'active');
insert into public.consent_records (care_space_id, guardian_user_id, consent_definition_id, decision, decided_at)
values ('11110000-0000-4000-8000-000000000003', '11110000-0000-4000-8000-000000000001', '11110000-0000-4000-8000-000000000004', 'accepted', now() - interval '1 hour');

create function pg_temp.registration_fixture(k text, f text default repeat('a',64))
returns table (outcome text, care_space_id uuid, child_id uuid, resource_version integer)
language sql as $$
  select * from public.create_child_in_care_space(
    f, k, '11110000-0000-4000-8000-000000000003'::uuid,
    'Synthetic fixture', null::text, null::text, '2025-01-01'::date,
    null::time, null::text, 'female', 'CO', 'America/Bogota',
    false, null::smallint, null::smallint, 3300::numeric, array['Fixture allergy']::text[]
  );
$$;

select ok(to_regprocedure('public.create_child_in_care_space(text,text,uuid,text,text,text,date,time without time zone,text,text,text,text,boolean,smallint,smallint,numeric,text[])') is not null, 'exact command signature exists');
select ok(not has_function_privilege('anon','public.create_child_in_care_space(text,text,uuid,text,text,text,date,time without time zone,text,text,text,text,boolean,smallint,smallint,numeric,text[])','execute'), 'anonymous command denied');
select ok(has_function_privilege('authenticated','public.create_child_in_care_space(text,text,uuid,text,text,text,date,time without time zone,text,text,text,text,boolean,smallint,smallint,numeric,text[])','execute'), 'authenticated command available');
select ok(not has_table_privilege('authenticated','app_private.child_onboarding_operations','select'), 'private operation ledger cannot be queried directly');

set local role authenticated;
select set_config('request.jwt.claim.sub','11110000-0000-4000-8000-000000000001',true);
create temporary table registration_created as select * from pg_temp.registration_fixture('fixture-operation');
select is((select outcome from registration_created),'created','command creates a profile');
select is((select count(*)::integer from public.children where care_space_id='11110000-0000-4000-8000-000000000003'),1,'one child is visible');
select is((select count(*)::integer from public.resolve_authorized_child_scope((select child_id from registration_created),array['read','record'])),1,'created child immediately has authorized read and record scope');
select is((select count(*)::integer from public.child_food_reactions where child_id=(select child_id from registration_created)),1,'declared allergy is persisted atomically');
select is((select count(*)::integer from public.consent_records where child_id=(select child_id from registration_created) and decision='accepted'),1,'current consent binds the created child');
create temporary table registration_replay as select * from pg_temp.registration_fixture('fixture-operation');
select is((select outcome from registration_replay),'replayed','same operation replays');
select is((select child_id from registration_replay),(select child_id from registration_created),'replay returns the same child');
select is((select count(*)::integer from public.children where care_space_id='11110000-0000-4000-8000-000000000003'),1,'replay does not duplicate the child');
select throws_ok($$select * from pg_temp.registration_fixture('fixture-operation',repeat('b',64))$$,'23505','add_child_idempotency_conflict','altered replay conflicts');
select set_config('request.jwt.claim.sub','11110000-0000-4000-8000-000000000002',true);
select throws_ok($$select * from pg_temp.registration_fixture('foreign-operation')$$,'42501','add_child_forbidden','foreign guardian cannot create in the family');

set local role postgres;
update public.care_space_members set valid_until=now()-interval '1 minute'
where care_space_id='11110000-0000-4000-8000-000000000003' and user_id='11110000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claim.sub','11110000-0000-4000-8000-000000000001',true);
select throws_ok($$select * from pg_temp.registration_fixture('expired-operation')$$,'42501','add_child_forbidden','expired owner membership cannot create');
select throws_ok($$select * from pg_temp.registration_fixture('fixture-operation')$$,'42501','add_child_forbidden','replay rechecks current owner membership');
set local role postgres;
update public.care_space_members set valid_until=null
where care_space_id='11110000-0000-4000-8000-000000000003' and user_id='11110000-0000-4000-8000-000000000001';
update public.consent_records set decision='revoked',revoked_at=now()
where care_space_id='11110000-0000-4000-8000-000000000003' and guardian_user_id='11110000-0000-4000-8000-000000000001';
set local role authenticated;
select throws_ok($$select * from pg_temp.registration_fixture('revoked-consent-operation')$$,'55000','add_child_consent_required','revoked current consent prevents another create');
select is((select count(*)::integer from public.children where care_space_id='11110000-0000-4000-8000-000000000003'),1,'failed commands leave no extra child');
select set_config('request.jwt.claim.sub','',true);
select throws_ok($$select * from pg_temp.registration_fixture('no-session-operation')$$,'28000','not_authenticated','missing guardian session denied');
select ok(not has_table_privilege('authenticated','app_private.child_onboarding_operations','insert'),'direct operation writes remain forbidden');
set local role postgres;
select * from finish();
rollback;
