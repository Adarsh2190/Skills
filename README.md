# SkillTrackr - Skill And Career Growth Tracker

## Architecture Positioning
Flow:
- User -> Frontend -> API Gateway -> Skill Service -> Skill DB
- Redis is used for analytics/projection cache
- Optional integrations:
- Skill Service -> AI Service (career prediction)
- Skill Service -> Market Data API (salary and demand insights)

## Core Modules
1. Skill Level Progress Bars
- Current level, target level, total hours, learning velocity
- Manual + weighted progression models

2. Time Invested Analytics
- Hours per skill
- Weekly consistency and streak
- Monthly improvement rate
- Deep work vs shallow work ratio

3. Market Demand Comparison
- Demand score, salary, growth rate, competition ratio
- Skill Market Score formula

4. Career Growth Score
- Weighted score combining mastery, relevance, consistency, income growth

5. Certification Tracking
- Certification metadata + expiry-aware records

6. 5-Year Projection Engine
- Velocity + market growth -> projected mastery, salary, role prediction
- Cached in Redis

## API Endpoints
### Skill Service
- `POST /api/skills`
- `GET /api/skills`
- `GET /api/skills/:id`
- `POST /api/skills/log-hours`
- `GET /api/skills/analytics`

### Certification
- `POST /api/certifications`
- `GET /api/certifications`
- `DELETE /api/certifications/:id`

### Market
- `GET /api/market/:skill`
- `POST /api/market/sync-data` (admin)

### Career
- `GET /api/career/score`
- `GET /api/career/projection`

## Database Design (Prisma)
- `skills`
- `skill_logs`
- `certifications`
- `market_data`

## Frontend Pages
- Skill Dashboard (`/dashboard`)
- Skill Paths (`/skills`)
- Skill Detail (`/skills/:id`)
- Career Projection (`/career/projection`)

## Execution Order Implemented
1. Skill CRUD
2. Hour logging
3. Analytics engine
4. Certification module
5. Market data integration
6. Career score formula
7. Projection engine
8. AI integration ready via architecture hooks
