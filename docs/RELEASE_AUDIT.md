# Release audit — WorkFlow v1.0.0

Этот документ фиксирует проверяемые пункты и их статус. Статический осмотр исходников не равен runtime-проверке.

| Область | Проверка | Статус в подготовленном архиве |
|---|---|---|
| Функциональность | Auth, requests, comments, assignment, SLA, escalation, attachments, notifications, analytics | Есть код и сценарии; полный runtime smoke ещё требуется |
| UX | Пустые/ошибочные состояния, навигация, сообщения | Частично покрыто существующими сценариями; ручной UX walkthrough требуется |
| Security basics | HttpOnly cookie, scrypt, role checks, env ignore, security headers, private attachment storage | Исходники и конфигурация проверены статически; penetration test не выполнялся |
| Accessibility | Labels, keyboard focus, формы и критический E2E keyboard smoke | Добавлен E2E smoke; ручная проверка screen reader не выполнялась |
| Performance | SSR/prerender публичных страниц, runtime measurement script, budget | Скрипт есть; production Lighthouse/Web Vitals метрики нужно снять после деплоя |
| Code quality | TypeScript, ESLint, unit/integration/E2E | CI workflow настроен; до успешного CI запуск не считается подтверждённым |
| Operations | Docker Compose app + PostgreSQL, healthcheck, migration, seed | Конфигурация добавлена; Docker build/up требуется выполнить в целевой среде |
| Secrets | `.env` ignored, `.env.example` tracked, token/private-key scan | Добавлен автоматический secret scan; результат запуска указан отдельно в итоговом сообщении |

## Release gate

Релиз `v1.0.0` следует ставить только после успешного `npm run release:check`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:e2e`, `docker compose up --build` и проверки `http://localhost:3000/health` (либо главной страницы, если health endpoint не добавлен).
