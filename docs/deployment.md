# Публичная демонстрация на бесплатном тарифе

Для демо используются два Vercel-проекта из одного GitHub-репозитория и база Neon Free в регионе Frankfurt. API адаптирован для Node.js serverless functions; локальный Docker Compose по-прежнему запускает NestJS как обычный сервер.

## 1. API на Vercel

Импортировать `qetqqq/areal-hr_ext-test` как отдельный проект API, установить Root Directory в `api` и выбрать ветку `main`. В `api/vercel.json` заданы установка и запуск миграций при сборке.

Подключить Neon store `hr-ext-demo-db` к окружениям Production и Preview API проекта; Vercel добавит `DATABASE_URL`. Добавить переменную:

```text
APP_ORIGIN=https://<домен frontend проекта>
```

Сборка применит `node-pg-migrate`. API routes доступны как `/api/organizations`, `/api/departments` и `/api/positions`.

## 2. Frontend на Vercel

Импортировать тот же GitHub-репозиторий вторым Vercel-проектом, Root Directory — `app`, ветка — `main`. Добавить Environment Variable:

```text
VITE_API_URL=https://<api-project>.vercel.app/api
```

Значение `VITE_API_URL` встраивается во frontend при сборке, поэтому после настройки нужно запустить новый Deploy. После этого обновить `APP_ORIGIN` в API-проекте точным frontend URL и redeploy API.

## 3. Проверка перед защитой

- Открыть Vercel URL заранее и проверить API-запросы.
- Создать временную организацию, отдел и должность; показать редактирование и удаление.
- Не вводить настоящие персональные данные сотрудников.
- Удалить тестовые записи после демонстрации или оставить базу только с учебными данными.

Neon Free на момент подключения: 1 GB на проект, лимит вычислений по тарифу; тарифы провайдера могут меняться. Не добавлять пароли или URL с паролем в Git и не присылать секреты в чат.
