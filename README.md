# LMS POC — Next.js + Express + PostgreSQL

## Tech Stack
- **Frontend**: Next.js 16 (App Router), Tailwind CSS v4, ShadCN UI v4, React Hook Form, Axios
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: JWT (7-day expiry), role-based route protection

---

## Quick Setup

### 1. PostgreSQL — Create Database

```sql
CREATE USER lms_user WITH PASSWORD 'lms_pass';
CREATE DATABASE lms_poc OWNER lms_user;
```

### 2. Backend

```bash
cd backend

# Edit credentials in .env
cp .env.example .env
# Set DATABASE_URL to match your PostgreSQL credentials

npm install
npx prisma db push        # creates tables
node prisma/seed.js       # seeds data
npm run dev               # starts on :5000
```

### 3. Frontend

```bash
cd frontend
# .env.local already has NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev               # starts on :3000
```

---

## Login Credentials

| Role    | Email             | Password |
|---------|-------------------|----------|
| Admin   | admin@test.com    | 123456   |
| Learner | learner@test.com  | 123456   |

---

## Routes

### Admin
| Route                  | Page               |
|------------------------|--------------------|
| /admin/dashboard       | Stats + tables     |
| /admin/learners        | Learners list      |
| /admin/courses         | Course CRUD        |
| /admin/resources       | Resource CRUD      |
| /admin/assignments     | Assign courses/resources |

### Learner
| Route                  | Page               |
|------------------------|--------------------|
| /learner/dashboard     | Stats + recent     |
| /learner/courses       | Assigned courses   |
| /learner/resources     | Assigned resources + download |

---

## API Endpoints

```
POST   /api/auth/login
GET    /api/auth/me

GET    /api/learners
GET    /api/learners/my-courses
GET    /api/learners/my-resources

GET    /api/courses
POST   /api/courses
PUT    /api/courses/:id
DELETE /api/courses/:id

GET    /api/resources
POST   /api/resources
PUT    /api/resources/:id
DELETE /api/resources/:id

POST   /api/assignments/course
POST   /api/assignments/resource
GET    /api/assignments

GET    /api/dashboard/admin
GET    /api/dashboard/learner
```

---

## Project Structure

```
lms-poc/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── src/
│       ├── controllers/
│       ├── routes/
│       ├── middleware/
│       └── utils/
└── frontend/
    ├── app/
    │   ├── login/
    │   ├── admin/{dashboard,learners,courses,resources,assignments}/
    │   └── learner/{dashboard,courses,resources}/
    ├── components/
    │   ├── layout/
    │   ├── forms/
    │   ├── shared/
    │   └── ui/  (ShadCN)
    ├── services/
    ├── hooks/
    └── lib/
```
