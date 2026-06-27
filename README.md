# Request Tracker

Fullstack приложение для учёта внутренних заявок.

**Стек:** FastAPI + SQLite (backend) · React + TypeScript (frontend)

---

## Запуск

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API будет доступен на http://localhost:8000  
Swagger-документация: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Приложение откроется на http://localhost:5173

---

## Возможности

- Создание, просмотр и управление заявками
- Фильтрация по статусу и приоритету
- Поиск по названию и описанию
- Сортировка по дате создания и приоритету
- Пагинация
- Смена статуса прямо из списка
- Удаление заявок (только для администратора)

## Бизнес-правила

- Заявку со статусом `done` нельзя редактировать или удалять
- Нельзя перевести заявку из `done` обратно в другой статус
- Удаление доступно только администратору

## Администратор

Логин: `admin`  
Пароль: `admin`

---

## API

| Метод | Путь | Описание |
|-------|------|----------|
| `GET` | `/api/tickets` | Список заявок (поиск, фильтры, сортировка, пагинация) |
| `POST` | `/api/tickets` | Создать заявку |
| `PATCH` | `/api/tickets/{id}/status` | Изменить статус |
| `DELETE` | `/api/tickets/{id}` | Удалить заявку (только admin) |

### Параметры GET /api/tickets

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|--------------|----------|
| `search` | string | — | Поиск по title и description |
| `status` | new \| in_progress \| done | — | Фильтр по статусу |
| `priority` | low \| normal \| high | — | Фильтр по приоритету |
| `sort_by` | created_at \| priority | created_at | Поле сортировки |
| `sort_order` | asc \| desc | desc | Направление сортировки |
| `page` | int | 1 | Номер страницы |
| `page_size` | int | 20 | Размер страницы (макс. 100) |

## Модель данных

| Поле | Тип | Правило |
|------|-----|---------|
| `id` | int | Автоинкремент |
| `title` | string | Обязательное, 3–120 символов |
| `description` | string | Необязательное, до 1000 символов |
| `status` | enum | `new` \| `in_progress` \| `done` |
| `priority` | enum | `low` \| `normal` \| `high` |
| `created_at` | datetime | UTC, проставляется автоматически |
| `updated_at` | datetime | UTC, обновляется при каждом изменении |
