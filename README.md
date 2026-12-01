# WorkFlow — система управления сервисными заявками

WorkFlow — учебный full-stack продукт для приёма, назначения и сопровождения сервисных заявок. Он показывает путь заявки от обращения клиента до решения, помогает контролировать SLA и даёт операторам и администраторам единое рабочее пространство.

> Учебный портфолио-проект. Не предназначен для хранения реальных персональных или конфиденциальных данных без дополнительного security review.

## Проблема

Обращения часто распределены по чатам и таблицам: теряется история, непонятен ответственный, сроки реакции контролируются вручную, а руководителю трудно оценить нагрузку команды.

## Решение

WorkFlow объединяет заявки, клиентов, исполнителей, комментарии, вложения, SLA, эскалации, уведомления и административную аналитику в одном приложении с ролевым доступом.

## Возможности

- Клиент создаёт заявку и отслеживает её состояние.
- Оператор назначает исполнителя и меняет статус.
- Исполнитель работает с заявкой, историей и комментариями.
- Эскалация требует причины; SLA настраивается отдельно для Critical/High/Normal/Low.
- Вложения ограничены по размеру, количеству и типам; файлы хранятся вне `public/`.
- Уведомления сообщают о назначении, эскалации и приближении SLA.
- Администратор видит аналитику по статусам, SLA и загрузке исполнителей.
- Публичные landing/FAQ/help/articles страницы используют SSR/prerender и SEO metadata.

## Стек

- Nuxt 4, Vue 3, TypeScript, Nitro
- PostgreSQL 16, SQL migrations, seed fixtures
- Pinia, Zod, HttpOnly cookie sessions, scrypt password hashes
- Vitest, Playwright, ESLint
- Docker Compose, GitHub Actions

## Быстрый запуск

Требуется Docker Desktop с Compose v2. Node.js 22 нужен для локальных npm-команд; контейнерный запуск не требует локального Node.

1. Скопируйте `.env.example` в `.env`.
2. Для локального запуска оставьте демонстрационные значения или задайте собственный `DEMO_PASSWORD` длиной не менее 12 символов.
3. Запустите приложение и PostgreSQL:

   ```bash
   docker compose up --build -d
   ```

4. Дождитесь статуса `healthy`:

   ```bash
   docker compose ps
   ```

5. Откройте [http://localhost:3000](http://localhost:3000).

Контейнер приложения ждёт healthcheck PostgreSQL, применяет идемпотентную SQL-схему и (если `SEED_DEMO_DATA=true`) добавляет demo fixtures. Данные PostgreSQL сохраняются в Docker volume `workflow_pgdata`.

Остановить приложение: `docker compose down`. Удалить также локальную базу: `docker compose down -v` (необратимо удаляет demo-данные).

### Локальный запуск без Docker для приложения

1. Запустите PostgreSQL 16.
2. Скопируйте `.env.example` в `.env` и проверьте `DATABASE_URL`.
3. Выполните `npm install`.
4. Выполните `npm run db:setup`.
5. Запустите `npm run dev`.

## Demo accounts

Seed создаёт только вымышленные данные с адресами `.demo`. Локальный пароль по умолчанию — `workflow2026`; можно переопределить переменной `DEMO_PASSWORD`.

| Роль | Email |
|---|---|
| Admin | `admin@workflow.demo` |
| Operator | `operator@workflow.demo` |
| Agent | `agent@workflow.demo` |
| Client | `client@workflow.demo` |

Не используйте эти аккаунты в production. Для публичного deployment установите собственный секретный `DEMO_PASSWORD` и задайте `SEED_DEMO_DATA=false`, если demo-аккаунты не нужны.

## Архитектура

- `app/features/*` — домены requests, customers, users, comments, auth, notifications и attachments.
- `app/pages`, `app/components`, `app/composables`, `app/stores` — маршруты, UI, orchestration и UI state.
- `server/api` — HTTP endpoints и входная валидация.
- `server/services` — серверные бизнес-правила и доступ.
- `server/db` — PostgreSQL pool, SQL schema/migration и seed.
- `shared/types` и `shared/utils` — framework-independent контракты и бизнес-правила.
- `tests` — unit, integration и Playwright E2E.

Подробная схема: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Компромиссы: [`docs/TRADEOFFS.md`](docs/TRADEOFFS.md).

## Testing и CI

```bash
npm run audit
npm run security:check
npm run test:unit
npm run test:integration
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```

Перед E2E локально запустите PostgreSQL и выполните `npm run db:setup`. Playwright запускает Nuxt dev server автоматически. GitHub Actions выполняет проверки на push в `main`, на release tags `v*` и на pull request.

Текущая конфигурация CI устанавливает зависимости через `npm install`. Lockfile следует добавить после успешного разрешения зависимостей в среде с доступом к npm registry; до этого точная транзитивная фиксация версий не заявляется.

## Performance

Публичные маршруты prerender/SSR; приватные страницы используют `private, no-store`; API не кешируется. Для runtime HTML/JS baseline:

```bash
npm run build
npm run preview
# в другом терминале
npm run perf:measure
```

Метрики и performance budget: [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md). Lighthouse/Core Web Vitals должны быть измерены после публикации на целевом хостинге; в репозитории не подставлены вымышленные показатели.

## Screenshots

Скриншоты интерфейса должны быть сняты после запуска приложения и добавлены в [`screenshots/`](screenshots/README.md). Папка намеренно не содержит фиктивных изображений.

## 5-minute demo

Сценарий демонстрации: [`docs/DEMO-SCRIPT.md`](docs/DEMO-SCRIPT.md). Он покрывает вход, создание/назначение заявки, SLA, эскалацию, вложения, уведомления, аналитику и краткий обзор архитектуры.

## Security basics

- Реальные `.env` файлы, ключи и uploads исключены из Git.
- `.env.example` содержит только локальные демонстрационные значения.
- Пароли хешируются scrypt; токены сессий — SHA-256; cookie — HttpOnly/SameSite.
- Авторизация и права проверяются на сервере.
- Добавлены базовые security response headers.
- Вложения не публикуются из `public/`.
- Запуск `npm run security:check` проверяет приватные ключи и известные форматы токенов.

Security review в рамках задания не является полноценным penetration test.

## Release

Release checklist и команды для Git tag `v1.0.0`: [`docs/RELEASE.md`](docs/RELEASE.md). Не ставьте тег до успешного CI, Docker smoke test и ручной проверки demo URL.

## AI disclosure

Использование AI и границы его участия описаны в [`docs/AI_USED.md`](docs/AI_USED.md).
