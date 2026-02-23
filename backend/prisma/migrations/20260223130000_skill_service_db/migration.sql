-- SkillTrackr baseline migration

-- Users (auth)
CREATE TABLE IF NOT EXISTS "users" (
  "id" SERIAL NOT NULL,
  "name" TEXT,
  "email" TEXT NOT NULL,
  "password_hash" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'USER',
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

-- Enum for skill log session type
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'SessionType') THEN
    CREATE TYPE "SessionType" AS ENUM ('course', 'project', 'practice');
  END IF;
END $$;

-- skills
CREATE TABLE IF NOT EXISTS "skills" (
  "id" SERIAL NOT NULL,
  "user_id" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "target_level" INTEGER NOT NULL DEFAULT 100,
  "current_level" INTEGER NOT NULL DEFAULT 0,
  "total_hours" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "skills_user_id_idx" ON "skills"("user_id");

-- skill_logs
CREATE TABLE IF NOT EXISTS "skill_logs" (
  "id" SERIAL NOT NULL,
  "skill_id" INTEGER NOT NULL,
  "hours" DOUBLE PRECISION NOT NULL,
  "session_type" "SessionType" NOT NULL,
  "date" DATE NOT NULL,
  CONSTRAINT "skill_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "skill_logs_skill_id_date_idx" ON "skill_logs"("skill_id", "date");

-- certifications
CREATE TABLE IF NOT EXISTS "certifications" (
  "id" SERIAL NOT NULL,
  "skill_id" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "issuer" TEXT NOT NULL,
  "issue_date" DATE NOT NULL,
  "expiry_date" DATE,
  "file_url" TEXT,
  CONSTRAINT "certifications_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "certifications_skill_id_idx" ON "certifications"("skill_id");

-- market_data
CREATE TABLE IF NOT EXISTS "market_data" (
  "id" SERIAL NOT NULL,
  "skill_name" TEXT NOT NULL,
  "demand_score" DOUBLE PRECISION NOT NULL,
  "avg_salary" DOUBLE PRECISION NOT NULL,
  "growth_rate" DOUBLE PRECISION NOT NULL,
  "last_updated" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "market_data_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "market_data_skill_name_key" ON "market_data"("skill_name");

-- Foreign keys
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'skills_user_id_fkey'
  ) THEN
    ALTER TABLE "skills"
      ADD CONSTRAINT "skills_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "users"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'skill_logs_skill_id_fkey'
  ) THEN
    ALTER TABLE "skill_logs"
      ADD CONSTRAINT "skill_logs_skill_id_fkey"
      FOREIGN KEY ("skill_id") REFERENCES "skills"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'certifications_skill_id_fkey'
  ) THEN
    ALTER TABLE "certifications"
      ADD CONSTRAINT "certifications_skill_id_fkey"
      FOREIGN KEY ("skill_id") REFERENCES "skills"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
