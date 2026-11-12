-- Automatically update the updated_at column
create function private.update_updated_at_column()
    returns trigger
    language plpgsql
    set search_path = '' as
$$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger update_updated_at_column
    before update
    on public.profiles
    for each row
execute procedure private.update_updated_at_column();
create trigger update_updated_at_column
    before update
    on public.opportunities
    for each row
execute procedure private.update_updated_at_column();
create trigger update_updated_at_column
    before update
    on public.applications
    for each row
execute procedure private.update_updated_at_column();

-- Assign admin role to whoever creates an institution
-- Skipped if auth.uid() is null
create function private.assign_admin_role()
    returns trigger
    language plpgsql
    security definer set search_path = '' as
$$
begin
    if (select auth.uid()) is not null then
        insert into public.institution_members (institution_id, researcher_id, role, status)
        values (new.id, (select auth.uid()), 'admin', 'active');
    end if;
    return new;
end;
$$;

create trigger assign_admin_role
    after insert
    on public.institutions
    for each row
execute procedure private.assign_admin_role();

-- Assign lead researcher to whoever creates an opportunity
create function private.assign_lead_researcher()
    returns trigger
    language plpgsql
    security definer set search_path = '' as
$$
begin
    if new.created_by is not null then
        insert into public.opportunity_teams (opportunity_id, researcher_id, role)
        values (new.id, new.created_by, 'lead');
    end if;
    return new;
end;
$$;

create trigger assign_lead_researcher
    after insert
    on public.opportunities
    for each row
execute procedure private.assign_lead_researcher();

-- institution_id and created_by cannot be changed after creation
-- Unless set to null when the researcher is deleted
create function private.prevent_institution_id_and_created_by_update()
    returns trigger
    language plpgsql
    set search_path = '' as
$$
begin
    if new.institution_id is distinct from old.institution_id then
        raise exception 'institution_id cannot be changed after creation';
    end if;
    if new.created_by is not null and new.created_by is distinct from old.created_by then
        raise exception 'created_by cannot be changed after creation';
    end if;
    return new;
end;
$$;

create trigger lock_owner
    before update of institution_id, created_by
    on public.opportunities
    for each row
execute function private.prevent_institution_id_and_created_by_update();

-- Create profile record for new users
create function private.handle_new_user()
    returns trigger
    language plpgsql
    security definer set search_path = '' as
$$
begin
    insert into public.profiles (id, first_name, last_name)
    values (new.id,
            new.raw_user_meta_data ->> 'first_name',
            new.raw_user_meta_data ->> 'last_name');
    return new;
end;
$$;

create trigger on_auth_user_created
    after insert
    on auth.users
    for each row execute procedure private.handle_new_user();
