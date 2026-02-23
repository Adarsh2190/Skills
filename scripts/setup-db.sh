#!/bin/bash
# Setup database: start Docker services, run migrations, seed data
set -e

cd "$(dirname "$0")/.."

echo "Starting PostgreSQL and Redis..."
docker compose up -d

echo "Waiting for PostgreSQL to be ready..."
sleep 5

echo "Running migrations..."
cd backend && npx prisma migrate deploy

echo "Seeding database..."
npm run db:seed

echo "Done! Database is ready."
echo "Start the backend: cd backend && npm run dev"
echo "Start the frontend: cd frontend && npm run dev"
