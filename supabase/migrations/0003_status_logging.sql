-- 0003_status_logging.sql

-- Table to log every status change for a task, for admin analysis.
create table public.task_status_log (
  id bigserial primary key,
  task_id uuid not null references public.tasks(id) on delete cascade,
  from_status text,
  to_status text not null,
  changed_by_id uuid references public.users(id),
  changed_at timestamptz not null default now(),
  duration_seconds integer -- Time spent in from_status before this change
);

-- Indexes for performance
create index idx_task_status_log_task_id on public.task_status_log(task_id);

-- Row Level Security
alter table public.task_status_log enable row level security;
create policy "Allow admins to view status logs" on public.task_status_log for select using (
  (select auth.uid() in (select id from public.users where role = 'ADMIN'))
);


-- Function and Trigger to automatically populate the log table

create or replace function public.log_task_status_change()
returns trigger
language plpgsql
as $$
declare
  last_log public.task_status_log;
  duration_in_seconds integer;
begin
  -- Find the most recent log entry for this task
  select * into last_log
  from public.task_status_log
  where task_id = NEW.id
  order by changed_at desc
  limit 1;

  -- Calculate duration since the last status change
  if last_log is not null then
    duration_in_seconds := extract(epoch from (NEW.updated_at - last_log.changed_at))::integer;
  else
    duration_in_seconds := extract(epoch from (NEW.updated_at - NEW.created_at))::integer;
  end if;

  -- Update the duration of the last log entry
  if last_log is not null and last_log.duration_seconds is null then
      update public.task_status_log
      set duration_seconds = duration_in_seconds
      where id = last_log.id;
  end if;

  -- Insert the new status change log
  insert into public.task_status_log (
    task_id,
    from_status,
    to_status,
    changed_by_id,
    changed_at
  ) values (
    NEW.id,
    OLD.status,
    NEW.status,
    auth.uid(),
    NEW.updated_at
  );

  return NEW;
end;
$$;


-- Trigger to execute the function on task status change
create trigger on_task_status_change
  after update of status on public.tasks
  for each row
  when (OLD.status is distinct from NEW.status)
  execute procedure public.log_task_status_change();

-- Trigger for initial task creation to log the first status
create or replace function public.log_initial_task_status()
returns trigger
language plpgsql
as $$
begin
  insert into public.task_status_log (
    task_id,
    from_status,
    to_status,
    changed_by_id,
    changed_at
  ) values (
    NEW.id,
    null,
    NEW.status,
    auth.uid(),
    NEW.created_at
  );
  return NEW;
end;
$$;

create trigger on_task_creation
  after insert on public.tasks
  for each row
  execute procedure public.log_initial_task_status();
