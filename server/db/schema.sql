CREATE TABLE IF NOT EXISTS customers (id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, contact_name TEXT, email TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS categories (id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, description TEXT);
CREATE TABLE IF NOT EXISTS users (id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('Client','Operator','Agent','Admin')), customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL, active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS requests (id BIGSERIAL PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('Новая','Назначена','В работе','Ожидание','Эскалирована','Решена','Закрыта')), priority TEXT NOT NULL CHECK(priority IN ('Критический','Высокий','Обычный','Низкий')), customer_id BIGINT NOT NULL REFERENCES customers(id), category_id BIGINT NOT NULL REFERENCES categories(id), assignee_id BIGINT REFERENCES users(id) ON DELETE SET NULL, created_by BIGINT NOT NULL REFERENCES users(id), due_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS comments (id BIGSERIAL PRIMARY KEY, request_id BIGINT NOT NULL REFERENCES requests(id) ON DELETE CASCADE, user_id BIGINT NOT NULL REFERENCES users(id), body TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS request_events (id BIGSERIAL PRIMARY KEY, request_id BIGINT NOT NULL REFERENCES requests(id) ON DELETE CASCADE, user_id BIGINT REFERENCES users(id) ON DELETE SET NULL, message TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS sessions (id BIGSERIAL PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TIMESTAMPTZ NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS requests_customer_idx ON requests(customer_id); CREATE INDEX IF NOT EXISTS requests_assignee_idx ON requests(assignee_id); CREATE INDEX IF NOT EXISTS comments_request_idx ON comments(request_id); CREATE INDEX IF NOT EXISTS sessions_token_idx ON sessions(token_hash);


-- Level 8: additive, repeatable product evolution migrations
ALTER TABLE requests ADD COLUMN IF NOT EXISTS escalation_reason TEXT;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS escalated_at TIMESTAMPTZ;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS sla_notified_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS sla_policies (
  priority TEXT PRIMARY KEY CHECK(priority IN ('Критический','Высокий','Обычный','Низкий')),
  minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 525600),
  updated_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO sla_policies(priority,minutes) VALUES
 ('Критический',240),('Высокий',480),('Обычный',1440),('Низкий',4320)
ON CONFLICT(priority) DO NOTHING;
UPDATE requests r SET due_at=r.created_at+(s.minutes * interval '1 minute') FROM sla_policies s WHERE r.due_at IS NULL AND s.priority=r.priority;
CREATE TABLE IF NOT EXISTS request_attachments (
  id BIGSERIAL PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  uploaded_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
  original_name TEXT NOT NULL,
  storage_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK(size_bytes > 0 AND size_bytes <= 10485760),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS request_attachments_request_idx ON request_attachments(request_id);
CREATE TABLE IF NOT EXISTS notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id BIGINT REFERENCES requests(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK(kind IN ('assigned','escalated','sla_approaching')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  dedupe_key TEXT UNIQUE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user_created_idx ON notifications(user_id,created_at DESC);
