-- 046: Temporary passwords (Homer, 2026-12-27: "from my owner panel, i need a way to send them temp password then
-- force them a change"). zAccountant sends no email yet, so a forgotten password is reset by a zAccountant admin or
-- developer in the Admin dashboard: the server makes a temporary password, shows it once, and the person must choose a
-- new one right after their next sign-in, before anything else opens.
-- ℹ️ Only platform admins and developers (DEVELOPER_EMAILS / ADMIN_EMAILS), never a company owner: a person can belong
-- to several companies, and one company's owner must not be able to sign in as someone with access to another's books.
ALTER TABLE users ADD COLUMN must_change_password boolean NOT NULL DEFAULT false;

-- Append-only log of every reset: who, for whom, why. Never the temporary password.
CREATE TABLE password_resets (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid NOT NULL REFERENCES users(id),
  user_email     text NOT NULL,                -- as it was then, so the log reads on its own
  reason         text NOT NULL CHECK (length(trim(reason)) BETWEEN 1 AND 500),
  two_step_reset boolean NOT NULL DEFAULT false,
  reset_by       text NOT NULL,
  reset_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX password_resets_time ON password_resets (reset_at);
CREATE TRIGGER password_resets_immutable BEFORE UPDATE OR DELETE ON password_resets FOR EACH ROW EXECUTE FUNCTION zacc_immutable();
ALTER TABLE password_resets ENABLE ROW LEVEL SECURITY;
CREATE POLICY password_resets_scope ON password_resets USING (zacc_is_platform_admin()) WITH CHECK (zacc_is_platform_admin());
