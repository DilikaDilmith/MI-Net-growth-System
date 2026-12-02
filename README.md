# MI Net Growth Management System

A full-stack application for viewing and managing MI net growth records. The React frontend provides a dashboard, charts, record search and filtering, and CRUD operations. A Django REST Framework API stores and serves records from an Oracle database.

## Features

- Dashboard with sales, churn, achievement, and record totals
- Sales and achievement-versus-target charts
- Recent records overview
- Create, view, update, and delete MI net growth records
- Search records and filter by product or month
- Django REST Framework API with filtering, searching, and ordering

## Technology Stack

- Frontend: React 19, Vite, Tailwind CSS, Recharts, Axios
- Backend: Django 6, Django REST Framework, django-filter
- Database: Oracle Database

## Project Structure

```text
MI-Net-Growth-System/
|-- backend/
|   |-- config/                 Django project settings and URLs
|   |-- mi_net_growth/          Application models, serializers, views, and URLs
|   |-- manage.py
|   |-- requirements.txt
|   `-- test_oracle.py
|-- frontend/
|   |-- src/
|   |   |-- components/         Dashboard and records screens
|   |   `-- services/api.js     Frontend API configuration
|   |-- package.json
|   `-- vite.config.js
`-- postman/
```

## Prerequisites

- Python 3.12 or later
- Node.js 20 or later
- npm
- Access to an Oracle database
- Oracle database user privileges for the configured schema

## Backend Setup

1. Open a terminal in the project root.

2. Create and activate a Python virtual environment:

   ```powershell
   cd backend
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

3. Install the Python dependencies:

   ```powershell
   python -m pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. Create `backend/.env` with the required environment variables:

   ```dotenv
   DJANGO_SECRET_KEY=replace-with-a-long-random-secret
   ORACLE_DB_USER=database_username
   ORACLE_DB_PASSWORD=database_password
   ORACLE_DB_HOST=database_host
   ORACLE_DB_PORT=1521
   ORACLE_DB_SERVICE=database_service_name
   ```

   Keep `.env` private and never commit database credentials or Django secrets.

5. Apply migrations:

   ```powershell
   python manage.py migrate
   ```

6. Start the Django development server:

   ```powershell
   python manage.py runserver
   ```

The backend will be available at `http://127.0.0.1:8000/`.

## Frontend Setup

1. Open a new terminal in the project root.

2. Install frontend dependencies:

   ```powershell
   cd frontend
   npm install
   ```

3. Start the Vite development server:

   ```powershell
   npm run dev
   ```

The frontend will normally be available at `http://localhost:5173/`.

The frontend API base URL is configured in `frontend/src/services/api.js` as `http://127.0.0.1:8000/api/`. Update this value if the backend runs on another host or port.

## API Endpoints

The REST API is available under `/api/`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/mi-net-growth/` | List records |
| POST | `/api/mi-net-growth/` | Create a record |
| GET | `/api/mi-net-growth/{id}/` | Retrieve a record |
| PUT | `/api/mi-net-growth/{id}/` | Replace a record |
| PATCH | `/api/mi-net-growth/{id}/` | Partially update a record |
| DELETE | `/api/mi-net-growth/{id}/` | Delete a record |

Supported query parameters include Django-filter fields and REST Framework search and ordering parameters:

- `REGION`
- `PROVINCE`
- `RTO`
- `PRODUCT`
- `MONTH`
- `search`
- `ordering`

Example:

```text
http://127.0.0.1:8000/api/mi-net-growth/?PRODUCT=Example&MONTH=January&search=Colombo&ordering=-SALES
```

## Database

The Django model uses the Oracle table `SIA_MI_NET_GROWTH`. The model fields include region, province, RTO, product, sales, actual churn, achievement, target, achievement rate, month, and system load/expiration dates.

Before running the application, confirm that:

- The Oracle host and service name are reachable.
- The database user can access `SIA_MI_NET_GROWTH`.
- Any required Oracle client/network configuration is installed and configured.

The repository includes `backend/test_oracle.py` for testing Oracle connectivity. Review and run it as appropriate for your environment.

## Development Commands

Backend:

```powershell
cd backend
python manage.py migrate
python manage.py runserver
python manage.py test
```

Frontend:

```powershell
cd frontend
npm run dev
npm run build
npm run lint
npm run preview
```

## Django Admin

Create an administrator account to access Django Admin:

```powershell
cd backend
python manage.py createsuperuser
```

Then visit `http://127.0.0.1:8000/admin/`.
