export type CareerTrack = {
  id: number;
  title: string;
  domain: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  projects: number;
  salaryRange: string;
  skills: string[];
  description: string;
  milestones: string[];
};

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 101,
    title: 'Frontend Developer',
    domain: 'Web Development',
    level: 'Beginner',
    duration: '12 weeks',
    projects: 5,
    salaryRange: '4-9 LPA',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
    description: 'Build modern responsive web apps and ship production-ready UI features.',
    milestones: [
      'Master HTML/CSS foundations',
      'Build React component architecture',
      'Deploy portfolio with 3 projects',
    ],
  },
  {
    id: 102,
    title: 'Backend Developer',
    domain: 'Web Development',
    level: 'Intermediate',
    duration: '14 weeks',
    projects: 6,
    salaryRange: '6-14 LPA',
    skills: ['Node.js', 'Express', 'SQL', 'APIs', 'System Design'],
    description: 'Design scalable APIs, databases, and secure backend workflows.',
    milestones: [
      'Build REST APIs with auth',
      'Design relational data models',
      'Ship a production backend project',
    ],
  },
  {
    id: 103,
    title: 'Data Analyst',
    domain: 'Data',
    level: 'Beginner',
    duration: '10 weeks',
    projects: 4,
    salaryRange: '5-10 LPA',
    skills: ['Excel', 'SQL', 'Python', 'Power BI', 'Statistics'],
    description: 'Analyze business datasets, uncover insights, and present dashboards.',
    milestones: [
      'Learn SQL analysis workflows',
      'Create dashboard case studies',
      'Complete end-to-end analytics capstone',
    ],
  },
  {
    id: 104,
    title: 'Machine Learning Engineer',
    domain: 'AI/ML',
    level: 'Advanced',
    duration: '16 weeks',
    projects: 6,
    salaryRange: '10-24 LPA',
    skills: ['Python', 'Pandas', 'Scikit-learn', 'MLOps', 'Model Evaluation'],
    description: 'Train, evaluate, and deploy ML models for real-world use cases.',
    milestones: [
      'Master supervised learning',
      'Deploy ML API service',
      'Implement monitoring and retraining',
    ],
  },
  {
    id: 105,
    title: 'Product Manager',
    domain: 'Product',
    level: 'Intermediate',
    duration: '8 weeks',
    projects: 3,
    salaryRange: '9-20 LPA',
    skills: ['Roadmapping', 'User Research', 'Metrics', 'PRD Writing', 'Prioritization'],
    description: 'Lead product strategy, execution planning, and cross-team delivery.',
    milestones: [
      'Draft product requirement docs',
      'Run user interviews and synthesize findings',
      'Build measurable product roadmap',
    ],
  },
  {
    id: 106,
    title: 'UI/UX Designer',
    domain: 'Design',
    level: 'Beginner',
    duration: '9 weeks',
    projects: 4,
    salaryRange: '4-11 LPA',
    skills: ['Figma', 'Design Systems', 'Wireframing', 'Usability Testing', 'Prototyping'],
    description: 'Design intuitive digital experiences with strong design systems.',
    milestones: [
      'Build component library',
      'Design end-to-end app flow',
      'Validate designs with user tests',
    ],
  },
];
