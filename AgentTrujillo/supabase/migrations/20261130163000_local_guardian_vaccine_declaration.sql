alter table public.vaccine_administrations
  add column declared_vaccine_code text,
  add column declared_vaccine_name text,
  add column guardian_notes text;

create function public.record_guardian_vaccine_declaration(
  p_child_id uuid,
  p_vaccine_code text,
  p_vaccine_name text,
  p_administered_on date,
  p_clinic text,
  p_lot_number text,
  p_notes text,
  p_idempotency_key text,
  p_confirmed boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  child public.children;
  saved public.vaccine_administrations;
  outcome text := 'created';
begin
  select c.* into child
  from public.children c
  where c.id = p_child_id and c.status = 'active'
    and app_private.has_child_permission(c.care_space_id, c.id, 'record');
  if actor is null or not found then
    raise exception 'child_not_authorized' using errcode = '42501';
  end if;
  if p_confirmed is distinct from true
    or p_administered_on is null or p_administered_on < child.date_of_birth or p_administered_on > current_date
    or coalesce(child.country_of_care, '') not in ('CO', 'US')
    or coalesce(p_vaccine_code, '') !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'
    or length(trim(coalesce(p_vaccine_name, ''))) not between 1 and 160
    or length(coalesce(p_clinic, '')) > 160 or length(coalesce(p_lot_number, '')) > 120
    or length(coalesce(p_notes, '')) > 1000
    or coalesce(p_idempotency_key, '') !~ '^guardian-vaccine:[0-9a-fA-F-]{36}$' then
    raise exception 'guardian_declaration_invalid' using errcode = '22023';
  end if;

  insert into public.vaccine_administrations (
    care_space_id, child_id, administered_on, dose_label, lot_number, provider_name,
    country_code, provenance_type, confirmation_status, idempotency_key, recorded_by,
    declared_vaccine_code, declared_vaccine_name, guardian_notes
  ) values (
    child.care_space_id, child.id, p_administered_on, p_vaccine_code, p_lot_number, p_clinic,
    child.country_of_care, 'guardian', 'draft', p_idempotency_key, actor,
    p_vaccine_code, p_vaccine_name, p_notes
  ) on conflict (care_space_id, child_id, recorded_by, idempotency_key) do nothing
  returning * into saved;

  if not found then
    select a.* into strict saved
    from public.vaccine_administrations a
    where a.care_space_id = child.care_space_id and a.child_id = child.id
      and a.recorded_by = actor and a.idempotency_key = p_idempotency_key;
    if saved.confirmation_status <> 'draft' or saved.provenance_type <> 'guardian'
      or saved.declared_vaccine_code is distinct from p_vaccine_code
      or saved.declared_vaccine_name is distinct from p_vaccine_name
      or saved.administered_on is distinct from p_administered_on
      or saved.provider_name is distinct from p_clinic or saved.lot_number is distinct from p_lot_number
      or saved.guardian_notes is distinct from p_notes then
      raise exception 'guardian_declaration_conflict' using errcode = '23505';
    end if;
    outcome := 'idempotent_replay';
  end if;

  return jsonb_build_object(
    'version', 'guardian-vaccine.v1', 'status', 'declared', 'verification', 'pending', 'outcome', outcome,
    'administration', to_jsonb(saved) - array['recorded_by', 'idempotency_key']
  );
end;
$$;

revoke all on function public.record_guardian_vaccine_declaration(uuid, text, text, date, text, text, text, text, boolean) from public, anon;
grant execute on function public.record_guardian_vaccine_declaration(uuid, text, text, date, text, text, text, text, boolean) to authenticated;
