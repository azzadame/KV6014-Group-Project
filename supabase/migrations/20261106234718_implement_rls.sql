-- Column Privileges

-- Users cannot update the status of an institution
revoke insert, update on public.institutions from anon, authenticated;
grant insert (name, slug, website_url, email_domain) on public.institutions to authenticated;
grant update (name, slug, website_url, email_domain) on public.institutions to authenticated;

-- Prevent editing of submission data excluding the status field
revoke update on public.applications from anon, authenticated;
grant update (status) on public.applications to authenticated;

-- Helper functions

create schema if not exists private;
grant usage on schema private to anon, authenticated;

-- Check if the current user can view a volunteer's profile based on their applications
create function private.can_view_volunteer(_volunteer_id uuid)
    returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
    select 1
    from public.applications a join public.opportunity_teams t on t.opportunity_id = a.opportunity_id
    where a.volunteer_id = _volunteer_id
      and a.status <> 'withdrawn' -- Cannot view withdrawn volunteers
      and t.researcher_id = (select auth.uid())
);
$$;

-- Check if the current user is a researcher
create function private.is_researcher()
    returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
    select 1 from public.researchers r
             where r.profile_id = (select auth.uid())
);
$$;

-- Check if the current user is an institution admin
create function private.is_institution_admin(_institution_id uuid)
    returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
    select 1 from public.institution_members m
             where m.institution_id = _institution_id
               and m.researcher_id = (select auth.uid())
               and m.role = 'admin'
               and m.status = 'active'
);
$$;

-- Check if the current user is a member of a team
create function private.is_team_member(_team_id uuid)
    returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
    select 1 from public.opportunity_teams t
             where t.opportunity_id = _team_id
               and t.researcher_id = (select auth.uid())
);
$$;

-- Check if the current user is a member of an institution
create function private.is_institution_member(_institution_id uuid)
    returns boolean language sql stable security definer set search_path = '' as $$
select exists (
    select 1 from public.institution_members m
    where m.institution_id = _institution_id
      and m.researcher_id = (select auth.uid())
      and m.status = 'active'
);
$$;

-- Check if institution is verified
create function private.is_institution_verified(_institution_id uuid)
    returns boolean language sql stable security definer set search_path = '' as $$
select exists (
    select 1 from public.institutions i
    where i.id = _institution_id
      and i.verified_at is not null
);
$$;

-- Check if the current user is a team leader
create function private.is_team_leader(_opportunity_id uuid)
    returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
    select 1 from public.opportunity_teams t
             where t.opportunity_id = _opportunity_id
               and t.researcher_id = (select auth.uid())
               and t.role = 'lead'
);
$$;

-- Check if opportunity is published (open or closed)
create function private.is_opportunity_published(_opportunity_id uuid)
    returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
    select 1 from public.opportunities o
             where o.id = _opportunity_id
               and o.status in ('open', 'closed')
);
$$;

-- Check if the current user can review an application
create function private.can_review_application(_application_id uuid)
    returns boolean language sql stable security definer set search_path = '' as $$
    select exists (
    select 1 from public.applications a
             join public.opportunity_teams t on t.opportunity_id = a.opportunity_id
             where a.id = _application_id
               and t.researcher_id = (select auth.uid())
);
$$;

grant execute on all functions in schema private to anon, authenticated;

-- RLS

-- Table: profiles

-- Users: read their own profile
-- Researchers: read profiles of volunteers who have applied to their opportunities
-- Volunteers: read profiles of researchers they have applied to
create policy "read access for own profile, researchers, and volunteers"
    on public.profiles for select to anon, authenticated
    using (
    id = (select auth.uid())
        or exists (select 1 from public.researchers r where r.profile_id = profiles.id)
        or private.can_view_volunteer(id)
    );

-- Users: update their own profile
create policy "update access for own profile"
    on public.profiles for update to authenticated
    using (id = (select auth.uid()))
    with check (id = (select auth.uid()));

-- Table: researchers

-- Researchers: public read
create policy "public read access for researchers"
    on public.researchers for select to anon, authenticated
    using (true);

-- Researchers: insert access for authenticated users
create policy "insert access for researchers"
    on public.researchers for insert to authenticated
    with check (profile_id = (select auth.uid()));

-- Researchers: update own profile
create policy "update access for own researcher profile"
    on public.researchers for update to authenticated
    using (profile_id = (select auth.uid()))
    with check (profile_id = (select auth.uid()));

-- Researchers: delete own profile
create policy "delete access for own researcher profile"
    on public.researchers for delete to authenticated
    using (profile_id = (select auth.uid()));

-- Table: volunteers

-- Volunteers: read own profile or by researchers who have access
create policy "read access for own volunteer profile or by researchers"
    on public.volunteers for select to anon, authenticated
    using (profile_id = (select auth.uid()) or private.can_view_volunteer(profile_id));

-- Volunteers: insert access for authenticated users
create policy "insert access for volunteers"
    on public.volunteers for insert to authenticated
    with check (profile_id = (select auth.uid()));

-- Volunteers: update own profile
create policy "update access for own volunteer profile"
    on public.volunteers for update to authenticated
    using (profile_id = (select auth.uid()))
    with check (profile_id = (select auth.uid()));

-- Volunteers: delete own profile
create policy "delete access for own volunteer profile"
    on public.volunteers for delete to authenticated
    using (profile_id = (select auth.uid()));

-- Table: institutions

-- Institutions: read access for all users
create policy "read access for institutions"
    on public.institutions for select to anon, authenticated
    using (true);

-- Institutions: researchers can insert institutions
create policy "insert access for institutions by researchers"
    on public.institutions for insert to authenticated
    with check (private.is_researcher());

-- Institutions: Admins can update institutions
create policy "update access for institutions by admins"
    on public.institutions for update to authenticated
    using (private.is_institution_admin(id))
    with check (private.is_institution_admin(id));

-- Table: institution_members

-- Researchers: read access for institution members
create policy "read access for institution members"
    on public.institution_members for select to authenticated
    using (researcher_id = (select auth.uid()) or private.is_institution_member(institution_id));

-- Researchers: apply to join an institution
-- Institution admins: add anyone
create policy "insert access for institution members"
    on public.institution_members for insert to authenticated
    with check ((researcher_id = (select auth.uid()) and role = 'member' and status = 'pending')
                    or private.is_institution_admin(institution_id)
    );

-- Institution admins: update members
create policy "update access for institution members by admins"
    on public.institution_members for update to authenticated
    using (private.is_institution_admin(institution_id))
    with check (private.is_institution_admin(institution_id));

-- Institution admins: delete members
-- Institution members: delete themselves
create policy "delete access for institution members by admins or self"
    on public.institution_members for delete to authenticated
    using (researcher_id = (select auth.uid()) or private.is_institution_admin(institution_id));

-- Table: opportunities

-- Team members: can see drafts
-- Users: can see open / closed opportunities
create policy "read access for opportunities"
    on public.opportunities for select to anon, authenticated
    using (
        status in ('open', 'closed')
            or created_by = (select auth.uid())
            or private.is_team_member(id));

-- Institution members: can create opportunities for their institution
create policy "insert access for opportunities by institution members"
    on public.opportunities for insert to authenticated
    with check (
    created_by = (select auth.uid())
        and private.is_institution_member(institution_id)
        and (status = 'draft' or private.is_institution_verified(institution_id))
    );

-- Institution members: can update opportunities for their institution
create policy "update access for opportunities by institution members"
    on public.opportunities for update to authenticated
    using (private.is_institution_member(institution_id))
    with check (status = 'draft' or private.is_institution_verified(institution_id));

-- Team leaders: can delete opportunities for their team
create policy "delete access for opportunities by team leaders"
    on public.opportunities for delete to authenticated
    using (private.is_team_leader(id) and status = 'draft');

-- Table: opportunity_teams

-- Users: Can read teams on published opportunities
-- Team members: Can read teams on their own opportunities
create policy "read access for opportunity teams"
    on public.opportunity_teams for select to anon, authenticated
    using (private.is_team_member(opportunity_id)
               or private.is_opportunity_published(opportunity_id));

-- Team leads: Can add members to their own teams
create policy "insert access for opportunity teams by team leads"
    on public.opportunity_teams for insert to authenticated
    with check (private.is_team_leader(opportunity_id));

-- Team leads: Can update member roles
create policy "update access for opportunity teams by team leads"
    on public.opportunity_teams for update to authenticated
    using (private.is_team_leader(opportunity_id))
    with check (private.is_team_leader(opportunity_id));

-- Team leads: Can remove members from their own teams
-- Team members: Can remove themselves from a team
create policy "delete access for opportunity teams by team leads or self"
    on public.opportunity_teams for delete to authenticated
    using (researcher_id = (select auth.uid()) or private.is_team_leader(opportunity_id));

-- Table: applications

-- Volunteers: Can read their own applications
-- Researchers: Can read applications for their opportunities
create policy "read access for applications"
    on public.applications for select to anon, authenticated
    using (volunteer_id = (select auth.uid()) or private.is_team_member(opportunity_id));

-- Volunteers: Can create applications for published opportunities
create policy "insert access for applications by volunteers"
    on public.applications for insert to authenticated
    with check (volunteer_id = (select auth.uid())
                    and private.is_opportunity_published(opportunity_id)
                    and status = 'submitted'
                    and not private.is_team_leader(opportunity_id));

-- Volunteers: Can withdraw their own applications
create policy "update access for applications by volunteers"
    on public.applications for update to authenticated
    using (volunteer_id = (select auth.uid()))
    with check (volunteer_id = (select auth.uid()) and status = 'withdrawn');

-- Team members: Can update applications for their opportunities but not withdraw them
create policy "update access for applications by team members"
    on public.applications for update to authenticated
    using (private.is_team_member(opportunity_id) and status <> 'withdrawn')
    with check (private.is_team_member(opportunity_id) and status <> 'withdrawn');

-- Table: screening_questions

-- Team members: Can read questions for their opportunities
-- Users: Can read questions for published opportunities
create policy "read access for screening questions"
    on public.screening_questions for select to anon, authenticated
    using (private.is_team_member(opportunity_id)
               or private.is_opportunity_published(opportunity_id));

-- Team members: Can create questions for their opportunities
create policy "insert access for screening questions by team members"
    on public.screening_questions for insert to authenticated
    with check (private.is_team_member(opportunity_id));

-- Team members: Can update questions for their opportunities
create policy "update access for screening questions by team members"
    on public.screening_questions for update to authenticated
    using (private.is_team_member(opportunity_id))
    with check (private.is_team_member(opportunity_id));

-- Team members: Can delete questions for their opportunities
create policy "delete access for screening questions by team members"
    on public.screening_questions for delete to authenticated
    using (private.is_team_member(opportunity_id));

-- Table: application_notes

-- Team members: Can read notes on applications for their opportunities
create policy "read access for application notes"
    on public.application_notes for select to authenticated
    using (private.can_review_application(application_id));

-- Team members: Can create notes on applications for their opportunities
create policy "insert access for application notes by team members"
    on public.application_notes for insert to authenticated
    with check (private.can_review_application(application_id) and author_id = (select auth.uid()));

-- Application note authors: Can update their own notes
create policy "update access for application notes by authors"
    on public.application_notes for update to authenticated
    using (author_id = (select auth.uid()))
    with check (author_id = (select auth.uid()));

-- Application note authors: Can delete their own notes
create policy "delete access for application notes by authors"
    on public.application_notes for delete to authenticated
    using (author_id = (select auth.uid()));