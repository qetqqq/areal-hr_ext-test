# areal-hr_ext-test — кадровый учёт

Учебное веб-приложение для кадрового учёта. Frontend: Vue 3.5, Quasar и Vite. REST API: NestJS 10. PostgreSQL 17; миграции управляются `node-pg-migrate`. Для локальной разработки используется Node.js 22.

## Структура

```text
api/                    NestJS API, migrations/, package.json
app/                    Vue 3.5 + Quasar frontend
containers/api/         Dockerfile API
containers/app/         Dockerfile frontend и конфигурация Nginx
docs/db_schema.drawio   ER-диаграмма (открыть/редактировать в diagrams.net)
sql/init.sql            Справка о применении миграций
docker-compose.yml      PostgreSQL 17, API и frontend
```

## Запуск через Docker Compose

Нужны Docker и Docker Compose. Скопируйте `.env.example` в `.env`, при необходимости задайте надёжный `DB_PASSWORD`, затем выполните:

```bash
docker compose up --build
```

Приложение доступно на <http://localhost:8080>, API — через префикс `/api`, PostgreSQL работает на внутренней сети Compose. Миграция создаёт таблицы автоматически при запуске API. Документация и проверка API пока доступны через REST endpoints.

## Локальная разработка и IntelliJ IDEA

Для разработки нужны Node.js 22 и PostgreSQL 17. Запустите PostgreSQL и задайте переменные `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.

```bash
cd api && npm install && npm run migration:up && npm run start:dev
```

В другом терминале:

```bash
cd app && npm install && npm run dev
```

Vite frontend: <http://localhost:5173>. Для локального режима укажите `VITE_API_URL=http://localhost:3000/api`; по умолчанию frontend использует относительный `/api` (как в Compose).

В IntelliJ IDEA откройте корневую папку `hr-ext` через **File → Open**. Убедитесь, что выбран Node.js 22. Чтобы запустить всё окружение, откройте встроенный Terminal в корне проекта и выполните `docker compose up --build`; после запуска откройте <http://localhost:8080>. Для запуска без Docker откройте два терминала IDEA и выполните команды API и frontend из раздела выше. Кнопки Run Configuration можно создать для npm-конфигураций `start:dev` в `api` и `dev` в `app`.

## Схема данных и удаление

Исходник ER-диаграммы: `docs/db_schema.drawio`; актуальный PNG-экспорт: `docs/db_schema.png`. Схема миграции находится в `api/migrations`.

Все таблицы имеют `created_at`, `updated_at` и `deleted_at` для мягкого удаления. `employees` хранит адрес раздельно: область, населённый пункт, улица, дом, корпус и квартира. В `hr_operations` есть ссылка `created_by` на пользователя. Удаление справочников через API не удаляет строку, а устанавливает `deleted_at`.

## Этапы 1–2

Подготовлены структура проекта, схема БД и CRUD для организаций, отделов и должностей. API предоставляет `POST /api/{organizations|departments|positions}`, `GET /api/{resource}`, `GET /api/{resource}/:id`, `PUT /api/{resource}/:id` и `DELETE /api/{resource}/:id`. Интерфейс позволяет создавать, редактировать и мягко удалять записи; для отдела выбирается организация и родительский отдел. Остальные части предметной области нарисованы в схеме, но реализация следующих этапов (сотрудники, файлы, кадровые операции, пользователи и авторизация) пока не входит в текущий объём.

## Публичная демонстрация

Руководство по отдельному размещению frontend в Vercel и API/БД в Render находится в [`docs/deployment.md`](docs/deployment.md). Публичный запуск требует настроенных внешних сервисов и секретов; до этого приложение работает локально через Docker Compose.

## Git

- `git status` — статус файлов; `git diff` — проверить изменения.
- `git add <файл>` — добавить изменения; `git commit -m "описание"` — сделать коммит.
- `git pull` — получить изменения; `git push` — отправить коммиты.
- `git checkout -b <ветка>` — создать ветку; `git log --oneline` — краткая история.

В IntelliJ IDEA использую встроенную вкладку Git и окно Commit (`Cmd + K`), перед отправкой просматриваю diff. Коммиты следует делать небольшими и с описательными сообщениями.

## Примечание по имени репозитория

Локальные файлы не могут переименовать репозиторий на GitHub. Для имени `areal-hr_ext-test` нужно переименовать репозиторий в GitHub Settings → General → Repository name; GitHub перенаправляет старый URL, но локальный `origin` при необходимости можно обновить командой `git remote set-url origin https://github.com/qetqqq/areal-hr_ext-test.git`.
