-- Exact-minute automatic publisher for Manual Social Post Queue (IST)
-- Runs every minute via pg_cron and invokes the `social-post` Edge Function
-- ONLY for pending posts whose scheduled_date + scheduled_time (Asia/Kolkata) is due.

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

ALTER TABLE public.manual_social_posts
  ADD COLUMN IF NOT EXISTS last_triggered_at timestamptz;

CREATE OR REPLACE FUNCTION public.dispatch_due_manual_social_posts()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rec record;
BEGIN
  FOR rec IN
    UPDATE public.manual_social_posts m
    SET last_triggered_at = now()
    WHERE m.status = 'pending'
      AND (m.last_triggered_at IS NULL OR m.last_triggered_at < now() - interval '5 minutes')
      AND (
        m.scheduled_date < (now() AT TIME ZONE 'Asia/Kolkata')::date
        OR (
          m.scheduled_date = (now() AT TIME ZONE 'Asia/Kolkata')::date
          AND left(coalesce(m.scheduled_time, '09:00'), 5) <= to_char(now() AT TIME ZONE 'Asia/Kolkata', 'HH24:MI')
        )
      )
    RETURNING m.id
  LOOP
    PERFORM net.http_post(
      url := 'https://dgpkfrkhmkvywsgezhxh.supabase.co/functions/v1/social-post',
      headers := jsonb_build_object('Content-Type', 'application/json'),
      body := jsonb_build_object('action', 'trigger-manual', 'id', rec.id),
      timeout_milliseconds := 60000
    );
  END LOOP;
END;
$$;

-- Reset last_triggered_at whenever a post is rescheduled or re-queued to pending
-- so it fires at the exact new scheduled minute without waiting for the 5-minute cooldown.
CREATE OR REPLACE FUNCTION public.reset_manual_social_last_triggered()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF (
    (NEW.status = 'pending' AND OLD.status IS DISTINCT FROM 'pending')
    OR (NEW.scheduled_date IS DISTINCT FROM OLD.scheduled_date)
    OR (NEW.scheduled_time IS DISTINCT FROM OLD.scheduled_time)
  ) THEN
    NEW.last_triggered_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_reset_manual_social_last_triggered ON public.manual_social_posts;
CREATE TRIGGER trg_reset_manual_social_last_triggered
  BEFORE UPDATE ON public.manual_social_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.reset_manual_social_last_triggered();

-- Re-create the cron job idempotently (runs every minute)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'manual-social-auto-post') THEN
    PERFORM cron.unschedule('manual-social-auto-post');
  END IF;
END;
$$;

SELECT cron.schedule(
  'manual-social-auto-post',
  '* * * * *',
  $$SELECT public.dispatch_due_manual_social_posts();$$
);
