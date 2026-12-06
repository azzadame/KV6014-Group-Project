alter table public.profiles add column onboarding_completed boolean;

update public.profiles set onboarding_completed = false;

alter table public.profiles
    alter column onboarding_completed set default false,
    alter column onboarding_completed set not null;