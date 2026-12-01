# Финальная публикация

## Локальный Git release

После успешных проверок в корне репозитория:

```bash
git status --short
git add .
git commit -m "chore: prepare WorkFlow v1.0.0 production release"
git push origin main
git tag -a v1.0.0 -m "WorkFlow production release v1.0.0"
git push origin v1.0.0
```

Не создавайте tag, пока CI не завершился успешно. Не добавляйте `.env`, пароли, токены, storage uploads или пользовательские данные.

## GitHub repository settings

- Включить Actions.
- Ветка по умолчанию: `main`.
- Рекомендуется включить branch protection: требовать успешный CI для pull request.
- Создать GitHub Release из тега `v1.0.0` после проверки demo URL.

## Deployment

На хостинге задать `POSTGRES_PASSWORD`, `DEMO_PASSWORD`, `NUXT_PUBLIC_SITE_URL`, `SEED_DEMO_DATA=false` для публичного production deployment. Для демо-окружения можно включить seed и использовать только вымышленные demo-данные. Публичный demo password следует передавать преподавателю отдельно, не хранить в открытом README при публичном репозитории.
