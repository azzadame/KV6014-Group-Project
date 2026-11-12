-- Enums
create type public.opportunity_status as enum ('draft', 'open', 'closed', 'archived');
create type public.location_type as enum ('in_person', 'remote', 'hybrid');
create type public.institution_role as enum ('admin', 'member');
create type public.membership_status as enum ('pending', 'active');
create type public.team_role as enum ('lead', 'member');
create type public.question_type as enum ('short_text', 'long_text', 'single_choice', 'multi_choice', 'yes_no', 'number');
create type public.application_status as enum ('submitted', 'in_review', 'shortlisted', 'accepted', 'rejected', 'withdrawn', 'completed');

-- Tables
create table public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    first_name text not null default '',
    last_name text not null default '',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.institutions (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'), -- Slug for friendly URLs
    website_url text,
    email_domain text not null unique check (email_domain ~ '^[a-z0-9]+(?:\.[a-z0-9]+)*$'), -- Useful for automatically approving users with a valid email domain
    verified_at timestamptz,
    created_at timestamptz not null default now()
);

create table public.researchers (
    profile_id uuid primary key references public.profiles(id) on delete cascade,
    job_title text,
    department text,
    orcid text unique check (orcid ~ '^\d{4}-\d{4}-\d{4}-\d{4}$'), -- Researchers ORCID
    bio text,
    created_at timestamptz not null default now()
);

create table public.volunteers (
    profile_id uuid primary key references public.profiles(id) on delete cascade,
    phone_number text,
    date_of_birth date,
    created_at timestamptz not null default now()
);

create table public.institution_members (
    institution_id uuid references public.institutions(id) on delete cascade,
    researcher_id uuid references public.researchers(profile_id) on delete cascade,
    role public.institution_role not null default 'member',
    status public.membership_status not null default 'pending',
    created_at timestamptz not null default now(),
    primary key (institution_id, researcher_id)
);
create index on public.institution_members(researcher_id); -- Index for faster lookups by researcher_id

create table public.opportunities (
    id uuid primary key default gen_random_uuid(),
    institution_id uuid references public.institutions(id) on delete restrict, -- Restrict deletion of institutions with active opportunities
    created_by uuid default auth.uid() references public.profiles(id) on delete restrict,
    title text not null,
    summary text not null,
    description text,
    status public.opportunity_status not null default 'draft',
    location_type public.location_type not null,
    location text, -- Location details for in-person or hybrid opportunities
    duration text,
    compensation_amount numeric(10, 2) check (compensation_amount >= 0),
    compensation_currency text check (compensation_currency ~ '^[A-Z]{3}$'),
    compensation_details text, -- E.g. Voucher on completion
    minimum_age integer check (minimum_age >= 0),
    maximum_age integer check (maximum_age >= 0),
    eligibility_criteria text,
    application_deadline timestamptz,
    start_date timestamptz,
    end_date timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check(minimum_age is null or maximum_age is null or minimum_age <= maximum_age),
    check(start_date <= end_date),
    check((compensation_amount is null) = (compensation_currency is null))
);
create index on public.opportunities(institution_id);
create index on public.opportunities(created_by);
create index on public.opportunities(status, application_deadline);

create table public.opportunity_teams (
    opportunity_id uuid not null references public.opportunities(id) on delete cascade,
    researcher_id uuid not null references public.researchers(profile_id) on delete cascade,
    role public.team_role not null default 'member',
    created_at timestamptz not null default now(),
    primary key (opportunity_id, researcher_id)
);
create index on public.opportunity_teams(researcher_id);

create table public.screening_questions (
    id uuid primary key default gen_random_uuid(),
    opportunity_id uuid not null references public.opportunities(id) on delete cascade,
    position integer not null default 0 check (position >= 0),
    prompt text not null,
    type public.question_type not null,
    options jsonb,
    check (type not in ('single_choice', 'multi_choice') or jsonb_typeof(options) = 'array')
);
create index on public.screening_questions(opportunity_id, position);

create table public.applications (
    id uuid primary key default gen_random_uuid(),
    opportunity_id uuid not null references public.opportunities(id) on delete cascade,
    volunteer_id uuid not null default auth.uid() references public.volunteers(profile_id) on delete cascade,
    status public.application_status not null default 'submitted',
    answers jsonb not null default '{}'::jsonb,
    submitted_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (opportunity_id, volunteer_id)
);

-- Due to RLS notes must be kept in a separate table to the applications
create table public.application_notes (
    id uuid primary key default gen_random_uuid(),
    application_id uuid not null references public.applications(id) on delete cascade,
    author_id uuid default auth.uid() references public.researchers(profile_id) on delete set null,
    content text not null,
    created_at timestamptz not null default now()
);
create index on public.application_notes(application_id);

-- RLS
alter table public.profiles enable row level security;
alter table public.institutions enable row level security;
alter table public.researchers enable row level security;
alter table public.volunteers enable row level security;
alter table public.institution_members enable row level security;
alter table public.opportunities enable row level security;
alter table public.opportunity_teams enable row level security;
alter table public.screening_questions enable row level security;
alter table public.applications enable row level security;
alter table public.application_notes enable row level security;
