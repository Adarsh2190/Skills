import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    gateway: {
      name: 'API Gateway',
      responsibilities: ['Authentication', 'Routing', 'Request validation', 'API orchestration'],
    },
    flow: [
      'User',
      'Frontend',
      'API Gateway',
      'Skill Service',
      'Skill DB',
    ],
    services: [
      {
        name: 'Skill Service',
        routes: [
          'POST /api/skills',
          'GET /api/skills',
          'GET /api/skills/:id',
          'POST /api/skills/log-hours',
          'GET /api/skills/analytics',
        ],
      },
      {
        name: 'Certification Module',
        routes: [
          'POST /api/certifications',
          'GET /api/certifications',
          'DELETE /api/certifications/:id',
        ],
      },
      {
        name: 'Market Intelligence Module',
        routes: [
          'GET /api/market/:skill',
          'POST /api/market/sync-data',
        ],
      },
      {
        name: 'Career Score + Projection Module',
        routes: ['GET /api/career/score', 'GET /api/career/projection'],
      },
      {
        name: 'Optional AI Module',
        routes: ['Skill Service -> AI service for skill gap + career prediction'],
      },
    ],
    dataLayer: {
      databases: ['Skill Service DB'],
      cache: 'Redis (analytics cache, streak counter, projection cache)',
    },
    integrations: ['Market Data API', 'AI Service (optional)'],
  });
}
