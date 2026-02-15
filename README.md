# 📋 Leave Management System — Backend API

ระบบจัดการการลาพนักงาน (Leave Management System) พัฒนาด้วย **Node.js + Express + PostgreSQL + Prisma ORM v7**

## 📦 Tech Stack

| Technology | Purpose              |
|------------|----------------------|
| Node.js    | Runtime              |
| Express.js | Web Framework        |
| PostgreSQL | Database             |
| Prisma v7  | ORM + Driver Adapter |
| dotenv     | Environment Config   |
| cors       | Cross-Origin Support |

## 🏗️ Project Structure

```
Vtech/
├── prisma/
│   ├── schema.prisma       # Database schema
│   ├── migrations/         # Auto-generated migrations
│   └── seed.js             # Mock data seeder
├── prisma.config.ts        # Prisma CLI config (v7)
├── src/
│   ├── generated/prisma/   # Auto-generated Prisma Client
│   ├── controllers/        # Request handlers
│   │   ├── admin.controller.js
│   │   ├── leaveBalance.controller.js
│   │   └── leaveRequest.controller.js
│   ├── middleware/
│   │   └── auth.js         # Authentication & authorization
│   ├── routes/             # API route definitions
│   │   ├── admin.routes.js
│   │   ├── leaveBalance.routes.js
│   │   └── leaveRequest.routes.js
│   ├── services/           # Business logic
│   │   ├── admin.service.js
│   │   ├── leaveBalance.service.js
│   │   └── leaveRequest.service.js
│   ├── utils/
│   │   ├── calcDays.js     # Date calculation helper
│   │   └── prisma.js       # Prisma client singleton
│   ├── app.js              # Express app setup
│   └── server.js           # Server entry point
├── .env                    # Environment variables
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js** (v18+)
- **PostgreSQL** (v14+)
- สร้าง database ชื่อ `leave_management` ใน PostgreSQL

```sql
CREATE DATABASE leave_management;
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

แก้ไขไฟล์ `.env` ให้ตรงกับ PostgreSQL ของคุณ:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/leave_management?schema=public"
PORT=3000
```

### 4. Generate Prisma Client & Migrate Database

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Seed Mock Data

```bash
npx prisma db seed
```

ผลลัพธ์ที่ได้:
- 👤 Employee: สมชาย ใจดี (`id: 1`)
- 👔 Manager: สมหญิง รักงาน (`id: 2`)
- 📝 Leave Types: Sick Leave (30 วัน), Annual Leave (10 วัน), Personal Leave (5 วัน)

### 6. Start Server

```bash
# Development (with hot-reload)
npm run dev

# Production
npm start
```

Server จะเริ่มที่ `http://localhost:3000`

---

## 📡 API Endpoints

> **Authentication**: ใช้ header `x-user-id` เพื่อจำลองการ login  
> Employee = `x-user-id: 1` | Manager = `x-user-id: 2`

### Health Check

```
GET /api/health
```

---

### 📝 Leave Requests

#### Submit Leave Request

```bash
POST /api/leave-requests

curl -X POST http://localhost:3000/api/leave-requests \
  -H "Content-Type: application/json" \
  -H "x-user-id: 1" \
  -d '{
    "leaveTypeId": 1,
    "startDate": "2026-03-10",
    "endDate": "2026-03-12",
    "reason": "ไม่สบาย"
  }'
```

**Business Rules:**
- ❌ วันลาต้องไม่ทับซ้อนกับรายการที่มีอยู่ (409 Conflict)
- ❌ วันลาต้องไม่เกินยอดคงเหลือ (400 Bad Request)

#### Get My Leave Requests

```bash
GET /api/leave-requests/me

curl http://localhost:3000/api/leave-requests/me \
  -H "x-user-id: 1"
```

---

### 💰 Leave Balances

#### Get My Leave Balances

```bash
GET /api/leave-balances/me

curl http://localhost:3000/api/leave-balances/me \
  -H "x-user-id: 1"
```

---

### 🔐 Admin (Manager Only)

#### Get All Pending Leave Requests

```bash
GET /api/admin/leave-requests

curl http://localhost:3000/api/admin/leave-requests \
  -H "x-user-id: 2"
```

#### Approve or Reject a Leave Request

```bash
PATCH /api/admin/leave-requests/:id

# Approve
curl -X PATCH http://localhost:3000/api/admin/leave-requests/1 \
  -H "Content-Type: application/json" \
  -H "x-user-id: 2" \
  -d '{ "status": "APPROVED" }'

# Reject
curl -X PATCH http://localhost:3000/api/admin/leave-requests/1 \
  -H "Content-Type: application/json" \
  -H "x-user-id: 2" \
  -d '{ "status": "REJECTED" }'
```

**Business Rules:**
- ✅ อนุมัติ → หักยอดคงเหลือใน LeaveBalance อัตโนมัติ
- ❌ ปฏิเสธ → ยอดคงเหลือเท่าเดิม
- ❌ เฉพาะ MANAGER เท่านั้นที่ใช้ได้ (403 Forbidden)

---

## 🗂️ ER Diagram

```mermaid
erDiagram
    User ||--o{ LeaveRequest : submits
    User ||--o{ LeaveBalance : has
    LeaveType ||--o{ LeaveRequest : "used in"
    LeaveType ||--o{ LeaveBalance : "tracked by"

    User {
        int id PK
        string name
        string email UK
        enum role "EMPLOYEE | MANAGER"
        datetime created_at
        datetime updated_at
    }

    LeaveType {
        int id PK
        string name UK
        int default_quota
        datetime created_at
        datetime updated_at
    }

    LeaveBalance {
        int id PK
        int user_id FK
        int leave_type_id FK
        int used_days
        int remaining_days
        datetime created_at
        datetime updated_at
    }

    LeaveRequest {
        int id PK
        int user_id FK
        int leave_type_id FK
        datetime start_date
        datetime end_date
        enum status "PENDING | APPROVED | REJECTED"
        string reason
        datetime created_at
        datetime updated_at
    }
```

### Relationships

| Relationship | Description |
|---|---|
| `User` → `LeaveRequest` | 1 user สามารถมีหลาย leave requests (One-to-Many) |
| `User` → `LeaveBalance` | 1 user มี balance ของแต่ละ leave type (One-to-Many) |
| `LeaveType` → `LeaveRequest` | 1 leave type ถูกใช้ในหลาย requests (One-to-Many) |
| `LeaveType` → `LeaveBalance` | 1 leave type ถูก track ในหลาย balances (One-to-Many) |
| `LeaveBalance` unique | `(user_id, leave_type_id)` — 1 user มี 1 balance ต่อ 1 leave type |

---

## 📌 Status Codes

| Code | Meaning |
|------|---------|
| 200  | Success |
| 201  | Created |
| 400  | Bad Request (validation error) |
| 401  | Unauthorized (missing/invalid user) |
| 403  | Forbidden (insufficient role) |
| 404  | Not Found |
| 409  | Conflict (overlapping dates) |
| 500  | Internal Server Error |
