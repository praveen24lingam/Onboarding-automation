# NavGurukul Onboarding Platform - Complete Prompts (Part 1)

## TABLE OF CONTENTS

1. [Foundation Prompts (P0-P1)](#foundation-prompts)
2. [Backend Module Prompts (B1-B10)](#backend-module-prompts)
3. [Frontend Setup Prompts (F1-F3)](#frontend-setup-prompts)
4. [How to Use This Document](#how-to-use)

---

## FOUNDATION PROMPTS

### PROMPT P0: Monorepo Setup from Scratch

```
CONTEXT:
You are setting up a pnpm monorepo for the NavGurukul Onboarding Platform.
Reference: PRD Section 7 (Project Structure)

This is the foundation. Do NOT skip any step.
Do NOT install or start any servers yet — only scaffold and structure.


PART 1: Create Root Directory Structure

Commands to run (in terminal):
```bash
mkdir navgurukul-onboarding
cd navgurukul-onboarding

# Initialize pnpm workspace
pnpm init -y

# Create directories
mkdir -p apps/web apps/api packages/types packages/config
mkdir -p docker-compose.yml

# Create workspace file
touch pnpm-workspace.yaml
```

Content for pnpm-workspace.yaml:
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

Content for root package.json:
```json
{
  "name": "navgurukul-onboarding",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "pnpm -r --parallel run dev",
    "build": "pnpm -r --filter='./apps/**' build",
    "lint": "pnpm -r --filter='./apps/**' lint",
    "test": "pnpm -r --filter='./apps/**' test",
    "format": "prettier --write .",
    "clean": "pnpm -r exec rm -rf dist node_modules"
  },
  "devDependencies": {
    "prettier": "^3.0.0",
    "typescript": "^5.0.0"
  }
}
```


PART 2: Create docker-compose.yml

Location: root/docker-compose.yml

Content:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: navgurukul-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: navgurukul_dev
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data
    command: postgres -c log_statement=all
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: navgurukul-redis
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes --appendfsync everysec
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
  redis_data:
```


PART 3: Configure Prettier & ESLint

Create: root/.prettierrc.json
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always"
}
```

Create: root/.prettierignore
```
node_modules
dist
.next
coverage
pnpm-lock.yaml
```


PART 4: Setup Next.js App (apps/web)

Commands:
```bash
cd apps/web

# Create Next.js 14 app with TypeScript
pnpm create next-app@latest . --typescript --tailwind --eslint --app --no-src-dir

# Install additional packages
pnpm add @tanstack/react-query axios zustand framer-motion next-auth
pnpm add -D @types/node @types/react typescript
```

After creation, verify structure:
```
apps/web/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
├── lib/
├── public/
├── .eslintrc.json
├── next.config.js
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

Modify: apps/web/tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skip": false,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleResolution": "bundler",
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```


PART 5: Setup NestJS App (apps/api)

Commands:
```bash
cd apps/api

# Create NestJS project
pnpm create-nestjs-app .

# Then manually configure (NestJS init can be messy, easier to do manually)

# Install packages
pnpm add @nestjs/common @nestjs/core @nestjs/config @nestjs/jwt @nestjs/passport
pnpm add @nestjs/bull @nestjs/platform-express
pnpm add @prisma/client prisma class-validator class-transformer
pnpm add bullmq ioredis axios
pnpm add @nestjs/google-oauth2 # if available, else use passport-google-oauth20
pnpm add -D @types/express @nestjs/cli typescript

# Initialize NestJS CLI
pnpm exec nest new . --skip-git
```

After creation, structure should be:
```
apps/api/
├── src/
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   ├── main.ts
│   └── ...
├── test/
├── prisma/
│   └── schema.prisma
├── .env.example
├── nest-cli.json
├── package.json
├── tsconfig.json
└── tsconfig.build.json
```

Modify: apps/api/tsconfig.json
```json
{
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2021",
    "lib": ["ES2021"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test"]
}
```


PART 6: Setup Shared Types Package (packages/types)

Commands:
```bash
cd packages/types
pnpm init -y
```

Content for packages/types/package.json:
```json
{
  "name": "@navgurukul/types",
  "version": "1.0.0",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  }
}
```

Create: packages/types/tsconfig.json
```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "declaration": true,
    "noEmit": true,
    "module": "esnext",
    "target": "ES2020"
  }
}
```

Create: packages/types/src/index.ts
```typescript
// Enums (from PRD Section 8)

export enum UserRole {
  PNC = 'PNC',
  MANAGER = 'MANAGER',
  BUDDY = 'BUDDY',
  EMPLOYEE = 'EMPLOYEE',
}

export enum OnboardingStage {
  PRE_BOARDING = 'PRE_BOARDING',
  JOINING_DAY = 'JOINING_DAY',
  WARM_ONBOARDING = 'WARM_ONBOARDING',
  INDUCTION_CHALLENGE = 'INDUCTION_CHALLENGE',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export enum EmployeeStatus {
  ON_TRACK = 'ON_TRACK',
  AT_RISK = 'AT_RISK',
  DELAYED = 'DELAYED',
  BLOCKED = 'BLOCKED',
  ARCHIVED = 'ARCHIVED',
}

export enum TaskStatus {
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REVISION_REQUESTED = 'REVISION_REQUESTED',
}

export enum ReviewType {
  AUTO_COMPLETE = 'AUTO_COMPLETE',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
  MANAGER_CONFIRMED = 'MANAGER_CONFIRMED',
  BUDDY_CONFIRMED = 'BUDDY_CONFIRMED',
}

export enum ApprovalGateType {
  CREDENTIALS_EMAIL_DRAFT = 'CREDENTIALS_EMAIL_DRAFT',
  JOINING_DAY_CHECKLIST = 'JOINING_DAY_CHECKLIST',
  FINAL_ONBOARDING_SIGN_OFF = 'FINAL_ONBOARDING_SIGN_OFF',
}

export enum SubmissionReviewStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REVISION_REQUESTED = 'REVISION_REQUESTED',
}

// Add more types as needed in later prompts
```


PART 7: Install Dependencies

From root directory:
```bash
pnpm install

# Link @navgurukul/types to both apps
pnpm --filter web add @navgurukul/types
pnpm --filter api add @navgurukul/types
```


PART 8: Create .env Files

Create: apps/web/.env.local (frontend)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Create: apps/api/.env (backend)
```
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/navgurukul_dev

# Redis
REDIS_URL=redis://localhost:6379

# Auth
JWT_SECRET=your-super-secret-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx

# File Storage
R2_ACCOUNT_ID=xxx
R2_ACCESS_KEY=xxx
R2_SECRET_KEY=xxx
R2_BUCKET=onboarding-uploads

# Email
SENDGRID_API_KEY=SG.xxx

# URLs
FRONTEND_URL=http://localhost:3000

# Environment
NODE_ENV=development
```

Create: apps/api/.env.example (to commit to git)
```
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
REDIS_URL=redis://localhost:6379
JWT_SECRET=change-me
JWT_REFRESH_SECRET=change-me
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
R2_ACCOUNT_ID=
R2_ACCESS_KEY=
R2_SECRET_KEY=
R2_BUCKET=
SENDGRID_API_KEY=
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```


PART 9: Verify Setup

Commands to run from root:
```bash
# Check dependencies
pnpm ls

# Check TypeScript
pnpm tsc --noEmit

# Try building
pnpm build

# Should all succeed with no errors
```

Expected output:
```
✓ pnpm ls — shows all packages and dependencies
✓ pnpm tsc — no TypeScript errors
✓ pnpm build — both apps build successfully
```


TESTING:
1. Run pnpm install from root — should complete without errors
2. Run pnpm tsc --noEmit — should complete with no errors
3. Run pnpm build — should build both apps
4. Check all .env files exist
5. Check all directories created


DELIVERABLE:
- Root monorepo structure created
- pnpm workspace configured
- Next.js app scaffolded
- NestJS app scaffolded  
- Shared types package created
- Docker compose for local dev
- Environment files created
- All dependencies installed
- TypeScript configured
```

---

### PROMPT P1: Run Local Development Environment

```
CONTEXT:
You have completed PROMPT P0 (Monorepo Setup).
Now you'll start all services locally for development.

Prerequisites:
- Docker installed and running
- pnpm installed
- All dependencies installed from P0


STEP 1: Start Database & Redis

From root directory:
```bash
docker-compose up -d

# Verify services started
docker ps
# Should show: postgres and redis containers running

# Test postgres connection
docker exec navgurukul-postgres pg_isready -U postgres
# Expected output: accepting connections

# Test redis connection
docker exec navgurukul-redis redis-cli ping
# Expected output: PONG
```


STEP 2: Initialize Database Schema

From root, run Prisma migration:
```bash
cd apps/api

# Create initial migration (uses schema.prisma from PROMPT B1)
pnpm exec prisma migrate dev --name init

# Seed database with default tasks
pnpm exec prisma db seed

# Verify tables created
pnpm exec prisma studio
# Opens browser GUI showing database tables (Ctrl+C to exit)
```


STEP 3: Start Backend Server

From apps/api:
```bash
pnpm dev

# Expected output:
# [Nest] 12345  - 01/01/2024, 10:00:00 AM     LOG [NestFactory] Starting Nest application...
# [Nest] 12345  - 01/01/2024, 10:00:01 AM     LOG [InstanceLoader] ...
# [Nest] 12345  - 01/01/2024, 10:00:01 AM     LOG Listening on port 3001
```

Keep this terminal open. Backend is now running on http://localhost:3001


STEP 4: Start Frontend (in new terminal)

From apps/web:
```bash
pnpm dev

# Expected output:
# ▲ Next.js 14.x.x
# - Local:        http://localhost:3000
# ○ Localhost
# ✓ Ready in X.Xs
```

Open http://localhost:3000 in browser


STEP 5: Verify Services

Checklist:
- [ ] Docker containers running: docker ps
- [ ] Backend accessible: curl http://localhost:3001/api/v1/health (returns 200 OK)
- [ ] Frontend loads: http://localhost:3000 (page visible, no console errors)
- [ ] Database accessible: pnpm exec prisma studio shows tables
- [ ] Redis accessible: docker exec navgurukul-redis redis-cli ping


TROUBLESHOOTING:

Port already in use (Address already in use):
```bash
# Find process using port 3001
lsof -i :3001
# Kill the process
kill -9 <PID>
```

Database connection failed:
```bash
# Check database is running
docker ps | grep postgres

# Check connection string in .env
cat apps/api/.env | grep DATABASE_URL

# Verify postgres is healthy
docker logs navgurukul-postgres | tail -20
```

Redis connection failed:
```bash
# Check redis is running
docker ps | grep redis

# Try connecting directly
docker exec navgurukul-redis redis-cli ping

# Check logs
docker logs navgurukul-redis | tail -20
```

Dependencies missing:
```bash
# Reinstall all
pnpm install

# Clear cache and reinstall
pnpm store prune && pnpm install
```


STOPPING SERVICES:

To stop all:
```bash
# Stop Docker containers
docker-compose down

# Ctrl+C in terminal tabs to stop frontend/backend
```


DELIVERABLE:
- Database running (PostgreSQL 15)
- Redis running
- Backend server running on port 3001
- Frontend dev server running on port 3000
- All services connected and healthy
- Ready to start building features
```

---

## BACKEND MODULE PROMPTS

### PROMPT B1: Database Schema & Prisma Setup

```
CONTEXT:
You are creating the database schema for the NavGurukul platform.
Reference: PRD Section 6 (Database Schema)

This is the data model that all other modules depend on.
Use Prisma ORM — no raw SQL.


PART 1: Create Prisma Schema

Location: apps/api/prisma/schema.prisma

Complete schema with all tables from PRD Section 6:

```prisma
// This file was auto generated by 'sprout' scaffolding tool.
// https://docs.prisma.io/concepts/components/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  email     String   @unique
  name      String
  role      String   // 'PNC' | 'MANAGER' | 'BUDDY' | 'EMPLOYEE'
  isSuperAdmin Boolean @default(false)
  createdAt DateTime @default(now()) @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @db.Timestamptz(6)
  deletedAt DateTime? @db.Timestamptz(6)

  // Relations
  managedEmployees    EmployeeProfile[] @relation("ManagerRelation")
  buddyEmployees      EmployeeProfile[] @relation("BuddyRelation")
  submissionReviews   Submission[]      @relation("ReviewerRelation")
  approvalGateReviews ApprovalGate[]    @relation("ApprovalGateReviewerRelation")
  auditLogs           AuditLog[]        @relation("ActorRelation")
  notifications       Notification[]

  @@index([email])
  @@index([deletedAt])
}

model EmployeeProfile {
  id                String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String   @unique @db.Uuid
  dateOfJoining     DateTime @db.Date
  department        String?
  designation       String?
  employmentType    String   @default("FULL_TIME")
  managerId         String?  @db.Uuid
  buddyId           String?  @db.Uuid
  currentStage      String   @default("PRE_BOARDING")
  status            String   @default("ON_TRACK")
  createdAt         DateTime @default(now()) @db.Timestamptz(6)
  updatedAt         DateTime @updatedAt @db.Timestamptz(6)

  // Relations
  user              User                    @relation(fields: [userId], references: [id], onDelete: Restrict)
  manager           User?                   @relation("ManagerRelation", fields: [managerId], references: [id], onDelete: SetNull)
  buddy             User?                   @relation("BuddyRelation", fields: [buddyId], references: [id], onDelete: SetNull)
  personalDetails   EmployeePersonalDetails?
  journey           OnboardingJourney?
  tasks             EmployeeTask[]
  approvalGates     ApprovalGate[]
  notifications     Notification[]

  @@index([managerId])
  @@index([buddyId])
  @@index([currentStage])
  @@index([status])
}

model EmployeePersonalDetails {
  id                        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  employeeProfileId         String   @unique @db.Uuid
  phone                     String?
  personalEmail             String?
  address                   String?
  emergencyContactName      String?
  emergencyContactPhone     String?
  bankAccountNumber         String?  // AES-256 encrypted
  bankIfsc                  String?
  profilePhotoUrl           String?
  createdAt                 DateTime @default(now()) @db.Timestamptz(6)
  updatedAt                 DateTime @updatedAt @db.Timestamptz(6)

  // Relations
  employee                  EmployeeProfile @relation(fields: [employeeProfileId], references: [id], onDelete: Cascade)
}

model OnboardingJourney {
  id                    String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  employeeProfileId     String   @unique @db.Uuid
  startedAt             DateTime @default(now()) @db.Timestamptz(6)
  completedAt           DateTime? @db.Timestamptz(6)
  archivedAt            DateTime? @db.Timestamptz(6)
  targetCompletionDate  DateTime? @db.Date
  createdAt             DateTime @default(now()) @db.Timestamptz(6)
  updatedAt             DateTime @updatedAt @db.Timestamptz(6)

  // Relations
  employee              EmployeeProfile @relation(fields: [employeeProfileId], references: [id], onDelete: Cascade)
}

model Task {
  id                        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  slug                      String   @unique
  title                     String
  description               String
  stage                     String   // 'PRE_BOARDING', 'JOINING_DAY', etc.
  sequenceOrder             Int
  reviewType                String   @default("MANUAL_REVIEW")
  submissionType            String   @default("TEXT")
  dueDaysFromStageStart     Int      @default(7)
  isMandatory               Boolean  @default(true)
  isActive                  Boolean  @default(true)
  createdAt                 DateTime @default(now()) @db.Timestamptz(6)
  updatedAt                 DateTime @updatedAt @db.Timestamptz(6)

  // Relations
  employeeTasks             EmployeeTask[]

  @@index([stage])
  @@index([isActive])
}

model EmployeeTask {
  id                String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  employeeProfileId String   @db.Uuid
  taskId            String   @db.Uuid
  status            String   @default("PENDING")
  dueDate           DateTime @db.Timestamptz(6)
  stageStartedAt    DateTime @db.Timestamptz(6)
  completedAt       DateTime? @db.Timestamptz(6)
  createdAt         DateTime @default(now()) @db.Timestamptz(6)
  updatedAt         DateTime @updatedAt @db.Timestamptz(6)

  // Relations
  employee          EmployeeProfile @relation(fields: [employeeProfileId], references: [id], onDelete: Cascade)
  task              Task            @relation(fields: [taskId], references: [id], onDelete: Restrict)
  submissions       Submission[]

  @@unique([employeeProfileId, taskId])
  @@index([status])
  @@index([dueDate])
}

model Submission {
  id                String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  employeeTaskId    String   @db.Uuid
  version           Int      @default(1)
  isActive          Boolean  @default(true)
  reflectionText    String?
  fileUrl           String?
  linkUrl           String?
  reviewStatus      String   @default("PENDING")
  reviewerId        String?  @db.Uuid
  reviewedAt        DateTime? @db.Timestamptz(6)
  reviewerNotes     String?
  submittedAt       DateTime @default(now()) @db.Timestamptz(6)

  // Relations
  employeeTask      EmployeeTask @relation(fields: [employeeTaskId], references: [id], onDelete: Cascade)
  reviewer          User?        @relation("ReviewerRelation", fields: [reviewerId], references: [id], onDelete: SetNull)

  @@index([reviewStatus])
  @@index([submittedAt])
}

model ApprovalGate {
  id                String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  employeeProfileId String   @db.Uuid
  gateType          String
  status            String   @default("PENDING")
  notes             String?
  reviewedBy        String?  @db.Uuid
  reviewedAt        DateTime? @db.Timestamptz(6)
  createdAt         DateTime @default(now()) @db.Timestamptz(6)
  updatedAt         DateTime @updatedAt @db.Timestamptz(6)

  // Relations
  employee          EmployeeProfile @relation(fields: [employeeProfileId], references: [id], onDelete: Cascade)
  reviewer          User?           @relation("ApprovalGateReviewerRelation", fields: [reviewedBy], references: [id], onDelete: SetNull)

  @@unique([employeeProfileId, gateType])
  @@index([status])
}

model Notification {
  id                String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId            String   @db.Uuid
  type              String
  title             String
  body              String?
  isRead            Boolean  @default(false)
  relatedEntityType String?
  relatedEntityId   String?  @db.Uuid
  createdAt         DateTime @default(now()) @db.Timestamptz(6)

  // Relations
  user              User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([isRead])
}

model AuditLog {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  actorId       String?  @db.Uuid
  action        String
  entityType    String
  entityId      String   @db.Uuid
  oldValues     Json?
  newValues     Json?
  reason        String?
  createdAt     DateTime @default(now()) @db.Timestamptz(6)

  // Relations
  actor         User?    @relation("ActorRelation", fields: [actorId], references: [id], onDelete: SetNull)

  @@index([entityType])
  @@index([entityId])
  @@index([createdAt])
}

model MagicLinkToken {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId    String   @db.Uuid
  token     String   @unique
  expiresAt DateTime @db.Timestamptz(6)
  consumedAt DateTime? @db.Timestamptz(6)
  createdAt DateTime @default(now()) @db.Timestamptz(6)

  // Relations
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([token])
}
```

**CRITICAL NOTES:**
- All PKs use `@default(dbgenerated("gen_random_uuid()"))` (NOT uuid-ossp extension)
- All timestamps use `@db.Timestamptz(6)` (timezone-aware)
- `date_of_joining` uses `@db.Date` (no time component)
- NO @unique constraint on EmployeeTask.employeeProfileId (allows multiple submissions via Submission.version)
- Submission table: NO @unique on employeeTaskId (allows revision flow)
- AuditLog: NO @updatedAt, NO UPDATE/DELETE permissions in DB role
- User: soft delete with deletedAt filter on all queries
- All indexes created for frequently-queried fields


PART 2: Create Prisma Seed (prisma/seed.ts)

Location: apps/api/prisma/seed.ts

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Upsert default task catalog (from PRD Section 3 Module 4)
  const tasks = [
    {
      slug: 'joining-day-checklist',
      title: 'Joining Day Checklist',
      stage: 'JOINING_DAY',
      sequenceOrder: 1,
      reviewType: 'AUTO_COMPLETE',
      submissionType: 'NONE',
      dueDaysFromStageStart: 1,
      isMandatory: true,
    },
    {
      slug: 'manager-connect',
      title: 'Manager Connect Meeting',
      stage: 'JOINING_DAY',
      sequenceOrder: 2,
      reviewType: 'MANAGER_CONFIRMED',
      submissionType: 'NONE',
      dueDaysFromStageStart: 2,
      isMandatory: true,
    },
    {
      slug: 'org-values',
      title: 'Org Values Reflection',
      stage: 'WARM_ONBOARDING',
      sequenceOrder: 3,
      reviewType: 'MANUAL_REVIEW',
      submissionType: 'TEXT',
      dueDaysFromStageStart: 5,
      isMandatory: true,
    },
    {
      slug: 'process-principles',
      title: 'Process Principles',
      stage: 'WARM_ONBOARDING',
      sequenceOrder: 4,
      reviewType: 'MANUAL_REVIEW',
      submissionType: 'TEXT',
      dueDaysFromStageStart: 5,
      isMandatory: true,
    },
    {
      slug: 'buddy-connect',
      title: 'Buddy Connect Meeting',
      stage: 'WARM_ONBOARDING',
      sequenceOrder: 5,
      reviewType: 'BUDDY_CONFIRMED',
      submissionType: 'NONE',
      dueDaysFromStageStart: 3,
      isMandatory: true,
    },
    {
      slug: 'alumni-conversations',
      title: 'Alumni Conversations',
      stage: 'WARM_ONBOARDING',
      sequenceOrder: 6,
      reviewType: 'AUTO_COMPLETE',
      submissionType: 'NONE',
      dueDaysFromStageStart: 7,
      isMandatory: false,
    },
    {
      slug: 'org-verticals',
      title: 'Org Verticals Overview',
      stage: 'WARM_ONBOARDING',
      sequenceOrder: 7,
      reviewType: 'AUTO_COMPLETE',
      submissionType: 'NONE',
      dueDaysFromStageStart: 7,
      isMandatory: false,
    },
    {
      slug: 'ai-fluency',
      title: 'AI Fluency Challenge',
      stage: 'INDUCTION_CHALLENGE',
      sequenceOrder: 8,
      reviewType: 'MANUAL_REVIEW',
      submissionType: 'FILE',
      dueDaysFromStageStart: 10,
      isMandatory: true,
    },
    {
      slug: 'campus-visit',
      title: 'Campus Visit',
      stage: 'INDUCTION_CHALLENGE',
      sequenceOrder: 9,
      reviewType: 'MANUAL_REVIEW',
      submissionType: 'FILE',
      dueDaysFromStageStart: 14,
      isMandatory: true,
    },
  ];

  console.log('Seeding tasks...');
  for (const task of tasks) {
    await prisma.task.upsert({
      where: { slug: task.slug },
      update: task,
      create: { ...task, description: task.title, isActive: true },
    });
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add to apps/api/package.json:
```json
"prisma": {
  "seed": "ts-node prisma/seed.ts"
}
```


PART 3: Run Migrations & Seed

From apps/api:
```bash
# Create migration
pnpm exec prisma migrate dev --name init

# Seed database
pnpm exec prisma db seed

# Verify tables
pnpm exec prisma studio
```

Expected output:
```
✓ Migration applied successfully
✓ Seed completed successfully!
```

In Prisma Studio, verify:
- 9 tasks in Task table
- All tables created with correct columns


TESTING:
1. All migrations run without errors
2. Seed inserts 9 default tasks
3. Prisma Studio shows all tables
4. Foreign keys validate correctly
5. Soft delete filters work (add test)


DELIVERABLE:
- Complete Prisma schema with all tables
- Indexes on frequently-queried columns
- Seed script with 9 default tasks
- All migrations run successfully
- Database ready for backend modules
```

---

### PROMPT B2: NestJS Foundation & Response Envelope

```
CONTEXT:
You are setting up the NestJS foundation and global infrastructure.
Reference: PRD Section 5 (API Response Envelope), PRD Section 1

This creates the pipes, filters, interceptors, and guards used by all modules.


PART 1: Create Global Response Interceptor

Location: apps/api/src/common/interceptors/response.interceptor.ts

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  meta?: any;
  error?: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        // If data already has success property, it's already wrapped
        if (data && typeof data === 'object' && 'success' in data) {
          return data;
        }

        // Wrap in success envelope
        return {
          success: true,
          data: data || null,
        };
      }),
    );
  }
}
```


PART 2: Create Global Exception Filter

Location: apps/api/src/common/filters/exception.filter.ts

```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
    };

    // Handle HTTP exceptions
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        errorResponse.error.message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const res = exceptionResponse as any;
        errorResponse.error.message = res.message || 'An error occurred';
        errorResponse.error.code = res.error || 'HTTP_ERROR';

        // Handle validation errors
        if (Array.isArray(res.message)) {
          errorResponse.error.details = res.message.map((msg: any) => ({
            field: msg.property,
            message: Object.values(msg.constraints || {})[0],
          }));
          errorResponse.error.message = 'Validation failed';
          errorResponse.error.code = 'VALIDATION_ERROR';
        }
      }
    }

    // Handle specific exceptions
    if (exception instanceof BadRequestException) {
      errorResponse.error.code = 'BAD_REQUEST';
    } else if (exception instanceof ForbiddenException) {
      errorResponse.error.code = 'FORBIDDEN';
      status = HttpStatus.FORBIDDEN;
    } else if (exception instanceof UnauthorizedException) {
      errorResponse.error.code = 'UNAUTHORIZED';
      status = HttpStatus.UNAUTHORIZED;
    } else if (exception instanceof NotFoundException) {
      errorResponse.error.code = 'NOT_FOUND';
      status = HttpStatus.NOT_FOUND;
    }

    // Log error
    console.error({
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      statusCode: status,
      error: exception.message,
      stack: exception.stack,
    });

    response.status(status).json(errorResponse);
  }
}
```


PART 3: Create Auth Guards

Location: apps/api/src/common/guards/jwt.guard.ts

```typescript
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor() {
    super();
  }
}
```

Location: apps/api/src/common/guards/roles.guard.ts

```typescript
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException('You do not have permission to access this resource');
    }

    return true;
  }
}
```

Location: apps/api/src/common/guards/scope.guard.ts

```typescript
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class ScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const { employeeId } = request.params;

    if (!employeeId) return true; // No employee scope

    // PNC can access all
    if (user.role === 'PNC') return true;

    // TODO: Implement scope logic for other roles
    // MANAGER can only access their direct reports
    // BUDDY can only access assigned employees
    // EMPLOYEE can only access themselves

    throw new ForbiddenException('You do not have permission to access this resource');
  }
}
```


PART 4: Create Custom Decorators

Location: apps/api/src/common/decorators/roles.decorator.ts

```typescript
import { SetMetadata } from '@nestjs/common';

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
```

Location: apps/api/src/common/decorators/current-user.decorator.ts

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
```


PART 5: Update app.module.ts

Location: apps/api/src/app.module.ts

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { GlobalExceptionFilter } from './common/filters/exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Other modules will be added here in later prompts
  ],
  controllers: [],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
```


PART 6: Create Health Check Endpoint

Location: apps/api/src/health.controller.ts

```typescript
import { Controller, Get } from '@nestjs/common';

@Controller('api/v1')
export class HealthController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
```

Add HealthController to app.module.ts imports


TESTING:
1. npm run build → compiles without errors
2. npm run dev → starts without error on port 3001
3. curl http://localhost:3001/api/v1/health → returns { "status": "ok", ... }
4. All response envelopes wrap with { success: true, data: ... }
5. Errors return { success: false, error: { code, message, details } }


DELIVERABLE:
- Global response interceptor (wraps all responses)
- Global exception filter (handles all errors)
- JWT auth guard
- Roles guard
- Scope guard (for employee access control)
- Health check endpoint
- Custom decorators (@Roles, @CurrentUser)
- Error handling follows PRD spec
```

---

[Continued in Part 2 - See NAVGURUKUL_PROMPTS_PART_2.md]

---

## FRONTEND SETUP PROMPTS

### PROMPT F1: Next.js Foundation & Tailwind Setup

```
CONTEXT:
You are setting up the Next.js 14 frontend foundation with Swiss design system.
Reference: PRD Section 4 (UI/UX Design System - Swiss Style) and provided design system document

This creates the design tokens, tailwind config, global styles, and layout foundation.


PART 1: Install Design System Fonts

File: apps/web/app/layout.tsx (modify the <head> section)

Add Google Fonts import:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
```


PART 2: Configure Tailwind

Update: apps/web/tailwind.config.ts

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        swiss: {
          white: '#FFFFFF',
          black: '#000000',
          muted: '#F2F2F2',
          accent: '#FF3000', // Swiss Red
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        xs: ['12px', { lineHeight: '1.5' }],
        sm: ['14px', { lineHeight: '1.5' }],
        base: ['16px', { lineHeight: '1.6' }],
        lg: ['18px', { lineHeight: '1.6' }],
        xl: ['20px', { lineHeight: '1.6' }],
        '2xl': ['24px', { lineHeight: '1.2' }],
        '3xl': ['32px', { lineHeight: '1.2' }],
        '4xl': ['40px', { lineHeight: '1.1' }],
        '5xl': ['48px', { lineHeight: '1.1' }],
        '6xl': ['64px', { lineHeight: '1' }],
        '7xl': ['80px', { lineHeight: '1' }],
        '8xl': ['96px', { lineHeight: '1' }],
        '9xl': ['128px', { lineHeight: '1' }],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
        black: '900',
      },
      borderWidth: {
        DEFAULT: '2px',
        0: '0',
        2: '2px',
        4: '4px',
      },
      borderRadius: {
        none: '0px',
        sm: '0px',
        DEFAULT: '0px',
        md: '0px',
        lg: '0px',
        xl: '0px',
        '2xl': '0px',
        full: '0px',
      },
      boxShadow: {
        none: 'none',
        xs: '0 2px 4px 0 rgba(0, 0, 0, 0.1)',
        sm: '0 4px 6px 0 rgba(0, 0, 0, 0.1)',
        md: '4px 4px 0px 0px rgba(0, 0, 0, 0.15)',
        lg: '8px 8px 0px 0px rgba(0, 0, 0, 0.2)',
        xl: '12px 12px 0px 0px rgba(0, 0, 0, 0.25)',
        '2xl': '16px 16px 0px 0px rgba(0, 0, 0, 0.3)',
      },
      spacing: {
        0: '0',
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        6: '24px',
        8: '32px',
        12: '48px',
        16: '64px',
        24: '96px',
        32: '128px',
      },
      backgroundImage: {
        'swiss-grid': 'linear-gradient(0deg, transparent 23px, #000 24px), linear-gradient(90deg, transparent 23px, #000 24px)',
        'swiss-dots': 'radial-gradient(#000 2px, transparent 2px)',
      },
      backgroundSize: {
        'swiss-grid': '24px 24px',
        'swiss-dots': '16px 16px',
      },
    },
  },
  plugins: [],
}

export default config
```


PART 3: Global Styles

File: apps/web/app/globals.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  background-color: #FFFFFF;
  color: #000000;
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Swiss Grid Pattern */
.swiss-grid-pattern {
  background-image:
    linear-gradient(0deg, transparent 23px, rgba(0, 0, 0, 0.03) 24px),
    linear-gradient(90deg, transparent 23px, rgba(0, 0, 0, 0.03) 24px);
  background-size: 24px 24px;
}

/* Swiss Dot Matrix */
.swiss-dots {
  background-image: radial-gradient(#000 1px, transparent 1px);
  background-size: 16px 16px;
  opacity: 0.04;
}

/* Swiss Diagonal Lines */
.swiss-diagonal {
  background: repeating-linear-gradient(
    45deg,
    transparent,
    transparent 10px,
    rgba(0, 0, 0, 0.02) 10px,
    rgba(0, 0, 0, 0.02) 20px
  );
}

/* Swiss Noise Texture */
.swiss-noise {
  background-image:
    url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noiseFilter)' opacity='0.015'/%3E%3C/svg%3E");
  background-size: 100px 100px;
}

/* Focus visible states (accessibility) */
:focus-visible {
  outline: 4px solid #FF3000;
  outline-offset: 2px;
}

/* Reduce motion for accessibility */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Typography hierarchy */
h1 {
  font-size: 2.5rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

h2 {
  font-size: 2rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: -0.01em;
  line-height: 1.1;
  border-bottom: 4px solid #000;
  padding-bottom: 8px;
}

h3 {
  font-size: 1.5rem;
  font-weight: 900;
  text-transform: uppercase;
  line-height: 1.2;
}

p {
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.6;
}

label {
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
```


PART 4: Create Root Layout

File: apps/web/app/layout.tsx

```typescript
import type { Metadata } from 'next'
import { Providers } from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'NavGurukul Onboarding',
  description: 'Internal employee onboarding platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
```


PART 5: Create Providers Component

File: apps/web/app/providers.tsx

```typescript
'use client'

import { ReactNode } from 'react'
import { SessionProvider } from 'next-auth/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </SessionProvider>
  )
}
```


TESTING:
1. Build completes: pnpm --filter web build
2. Dev server starts: pnpm --filter web dev
3. Open http://localhost:3000 — no console errors
4. Colors render correctly (white bg, black text)
5. Font Inter loads (check in DevTools Fonts)
6. Grid/dot patterns work (if applied to elements)
7. Responsive typography scales correctly


DELIVERABLE:
- Tailwind configured with Swiss color system
- Global CSS with Swiss patterns
- Google Fonts integrated
- Typography hierarchy setup
- Root layout and providers configured
```

---

### PROMPT F2: Component Library & Design System Components

```
CONTEXT:
You are building the shared component library matching Swiss design system.
Reference: PRD Section 4 and design-system document (Swiss International Style)

These components are reused across all pages: buttons, inputs, cards, etc.


[Due to length, I'm showing structure - full component specifications in Part 2]


PART 1: Directory Structure

Create:
```
apps/web/components/
├── ui/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Badge.tsx
│   ├── Modal.tsx
│   ├── Table.tsx
│   ├── Tabs.tsx
│   ├── Toast.tsx
│   └── LoadingSkeleton.tsx
├── layout/
│   ├── Sidebar.tsx
│   ├── TopNav.tsx
│   └── ProtectedRoute.tsx
└── common/
    ├── EmptyState.tsx
    ├── ErrorBoundary.tsx
    └── PageProgressBar.tsx
```


PART 2: Base Button Component

[Detailed in Part 2]


[More components detailed in Part 2...]


TESTING:
1. All components render without errors
2. Styling matches Swiss spec exactly
3. Responsive behavior works (mobile/tablet/desktop)
4. Hover/focus states visible
5. Accessible (keyboard, ARIA, color contrast)


DELIVERABLE:
- Complete component library
- All design system components
- Accessible and responsive
```

---

### PROMPT F3: Authentication Pages & Session Setup

```
CONTEXT:
You are building the login page and authentication flow.
Reference: PRD Section 4 (Screen 7.1 - Login), PRD Section 3 Module 1 (Auth)

Pages:
- /login: Google OAuth + Magic Link
- /auth/magic-link/callback: Magic link verification


[Detailed implementation in Part 2]


DELIVERABLE:
- Login page with Google OAuth and Magic Link
- Magic link callback handler
- Session management
- Protected routes
- Proper error handling
```

---

**Continue with Part 2 for:**
- Complete component library (F2)
- Authentication pages (F3)
- P&C Dashboard (F4)
- Employee pages (F5)
- Task review system (F6)
- Employee dashboard (F7)
- Journey & task pages (F8)
- Submissions (F9)
- Manager/Buddy dashboards (F10)
- Notification system (F11)
- Reports & Settings (F12)
- Employee profile (F13)
- Integration & testing (I1)
- Debugging prompts (DEBUG P1-P5)
- Deployment (D1)

---

## HOW TO USE THIS DOCUMENT

### 1. **Reading Both Parts**
This is Part 1. Go to Part 2 for the remaining prompts.
They are separate files for easier navigation.

### 2. **Build in Order**
- Start with P0 (Monorepo)
- Then P1 (Local Dev)
- Then B1 (Database)
- Then B2 (NestJS Foundation)
- Continue with other B prompts
- Then F prompts
- Then I prompts
- Then D prompts

### 3. **Using with AI**
- Copy entire prompt (all PARTS)
- Paste into your AI assistant (Cursor, Claude Code, etc.)
- AI will ask clarifying questions
- AI will implement completely
- You review, test, and move forward

### 4. **When Stuck**
- Skip to relevant DEBUG prompt in Part 2
- Copy full prompt + your error
- AI will diagnose and fix

### 5. **Timeline**
- Foundation (P0-P1): 2-3 hours
- Backend (B1-B10): 20-25 hours
- Frontend (F1-F13): 25-30 hours
- Integration (I1): 5-8 hours
- Debugging & Fixes: 5-10 hours (as needed)
- Deployment (D1): 2-3 hours

**Total: ~60-80 hours with AI assistance**

---

**Next:** Open NAVGURUKUL_PROMPTS_PART_2.md for remaining prompts
