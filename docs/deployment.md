# Публичная демонстрация

Для публичной ссылки используется Vercel для Vue-интерфейса и отдельный Docker-хостинг (например, Render) для NestJS API и PostgreSQL. Vercel сам по себе не запускает текущую связку API + PostgreSQL из `docker-compose.yml`.

## 1. Разместить API и базу

1. Создать PostgreSQL 17 в Render или другом выбранном хостинге. Сохранить **internal** host, port, database, user и password.
2. Создать Web Service из GitHub-репозитория `qetqqq/areal-hr_ext-test`, выбрав Docker runtime.
3. Указать Dockerfile `containers/api/Dockerfile` и build context корня репозитория.
4. Добавить переменные окружения сервиса API:

```text
DB_HOST=<internal host базы>
DB_PORT=<порт базы>
DB_NAME=<имя базы>
DB_USER=<пользователь базы>
DB_PASSWORD=<секрет базы>
APP_ORIGIN=https://<домен frontend в Vercel>
```

Команда запуска контейнера применит `node-pg-migrate`, затем запустит NestJS. Публичный адрес API будет иметь, например, такой вид:
`https://<api-service>.onrender.com/api/organizations`.

Не добавлять пароли или URL с паролем в Git и не присылать секреты в чат.

## 2. Разместить frontend в Vercel

1. Импортировать тот же репозиторий в Vercel. Файл `vercel.json` уже задаёт установку зависимостей, сборку Vite, каталог `app/dist` и SPA fallback.
2. В Vercel Project → Settings → Environment Variables добавить:

```text
VITE_API_URL=https://<api-service>.onrender.com/api
```

3. Запустить повторный Deploy и открыть адрес Vercel. Проверить загрузку справочников и создание/редактирование/мягкое удаление тестовой записи.
4. Если домен Vercel изменился, обновить `APP_ORIGIN` в API и перезапустить сервис.

## 3. На защите

- Открыть Vercel URL заранее и проверить API-запросы.
- Создать временную организацию, отдел и должность; показать редактирование и удаление.
- Не вводить настоящие персональные данные сотрудников.
- Удалить тестовые записи после демонстрации или оставить базу только с учебными данными.

Публичное развёртывание требует аккаунтов и доступной managed PostgreSQL 17. Бесплатные планы/сроки хранения зависят от текущих условий провайдера; проверить их до создания базы. До настройки этих сервисов публичная ссылка не считается работающей.
