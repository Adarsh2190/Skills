---
name: backend-progress-brief
description: Use this note to explain current backend implementation status for the Skill and Career Growth project.
---

# Backend Progress Brief (SkillTrackr)

## 1) Current Backend Position
The backend is now focused on **Skill Service architecture**:

Flow:
- User -> Frontend -> API Gateway -> Skill Service -> Skill DB
- Redis is used for analytics/projection cache
- Optional integration points are kept for AI and market APIs

Main backend root: `backend/`

## 2) What Has Been Implemented

### Auth Service
Files:
- `backend/app/api/auth/register/route.ts`
- `backend/app/api/auth/login/route.ts`
- `backend/app/api/auth/me/route.ts`
- `backend/lib/auth.ts`

### Skill Service APIs
Files:
- `backend/app/api/skills/route.ts`
- `backend/app/api/skills/[id]/route.ts`
- `backend/app/api/skills/log-hours/route.ts`
- `backend/app/api/skills/analytics/route.ts`

Capabilities:
- Skill CRUD (create/list/detail)
- Hour logging
- Level computation models
- Analytics engine with cache hooks

### Certification APIs
Files:
- `backend/app/api/certifications/route.ts`
- `backend/app/api/certifications/[id]/route.ts`

Capabilities:
- Create, list, delete certifications

### Market APIs
Files:
- `backend/app/api/market/[skill]/route.ts`
- `backend/app/api/market/sync-data/route.ts`

Capabilities:
- Skill market demand/salary/growth read
- Admin sync endpoint

### Career Score + Projection
Files:
- `backend/app/api/career/score/route.ts`
- `backend/app/api/career/projection/route.ts`

Capabilities:
- Weighted career score
- 5-year projection (mastery/salary/role)

### Core Business Logic
File:
- `backend/services/skill-growth-service.ts`

Contains:
- Progress formulas
- Analytics aggregation
- Market score calculation
- Projection model

## 3) Database Design Status

Prisma schema file:
- `backend/prisma/schema.prisma`

Active tables:
- `users`
- `skills`
- `skill_logs`
- `certifications`
- `market_data`

## 4) Prisma Migrations (No Script-Based DB Setup)

Migration files:
- `backend/prisma/migrations/migration_lock.toml`
- `backend/prisma/migrations/20260223130000_skill_service_db/migration.sql`

This migration creates and wires:
- `skills`
- `skill_logs`
- `certifications`
- `market_data`
plus required auth table `users` and FKs.

## 5) Backend Cleanup Completed
Removed old BusHub backend modules:
- admin/booking/bus/payment routes
- seat lock/payment gateway/notification worker libs

Backend now contains only skill/career relevant APIs and services.

## 6) Execution Order Mapping
Implemented in this order:
1. Skill CRUD
2. Hour logging
3. Analytics engine
4. Certification module
5. Market data integration
6. Career score formula
7. Projection engine
8. AI integration hooks kept at architecture level

## 7) Current Blocker
From this environment, direct Supabase DB apply is blocked by network reachability (`P1001` to Supabase host), so migration application must be run from a network-enabled machine.

## 8) Commands To Run (on your machine)
From `backend/`:
1. `npx prisma generate`
2. `npx prisma migrate deploy`
3. `npm run db:seed`

These will apply migration-based DB setup and seed sample skill/career data.
