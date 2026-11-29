/* ==========================================================================
   Single Source of Truth for Portfolio Content & On-Demand Phone-Free PDF
   ========================================================================== */

export interface ExternalLink {
  label: string;
  url: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  team?: string;
  period: string;
  location: string;
  isInternship?: boolean;
  skills: string[];
  bullets: string[];
  links?: ExternalLink[];
}

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  domain: 'Agentic AI / RAG' | 'ML / Forecasting' | 'NLP Research' | 'Distributed Systems';
  year: string;
  stars?: number;
  repoUrl: string;
  summary: string;
  architectureNote: string;
  stack: string[];
}

export interface CertificationItem {
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const PROFILE = {
  name: 'Ong Seeu Sim',
  roleLine: 'Software Engineer — ML Systems, Distributed Infrastructure & Agentic AI',
  location: 'Singapore',
  summary:
    'Software Engineer on Content Safety at Google, working on Gemini safety training, serving efficiency, and low-latency embedding models. Previously built multi-agent workflow systems and evaluation pipelines at JPMorganChase, and self-serve airgapped MLOps infrastructure at GovTech Singapore.',
  focusNote:
    'Interested in production ML systems, agentic AI deployment, evaluation infrastructure, and applied forward-deployed engineering.',
  githubUrl: 'https://github.com/SeeuSim',
  linkedinUrl: 'https://www.linkedin.com/in/seeu-sim-ong/',
} as const;

export const EDUCATION = {
  institution: 'National University of Singapore (NUS)',
  degree: 'Bachelor of Computing (Honours) in Computer Science',
  honours: 'Honours (Distinction) · Second Upper Class',
  period: 'Aug 2021 – May 2025',
  focusAreas: [
    'Artificial Intelligence (Merit)',
    'Computer Security (Merit)',
    'Software Engineering (Merit)',
  ],
  coursework: [
    'Natural Language Processing',
    'Computer Vision',
    'Foundations of Machine Learning',
    'Parallel & Concurrent Programming',
    'Software Security',
  ],
} as const;

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'google-swe2',
    company: 'Google',
    role: 'Software Engineer II',
    team: 'Content Safety',
    period: 'Sep 2026 – Present',
    location: 'Singapore',
    skills: ['Python', 'C++', 'TensorFlow', 'JAX', 'Google Antigravity'],
    bullets: [
      'Built training and serving optimizations for the Gemini safety stack across production Gemini model releases.',
      'Built and deployed embedding models for low-latency safety lookups in production.',
    ],
  },
  {
    id: 'jpmc-swe',
    company: 'JPMorganChase',
    role: 'Software Engineer',
    team: 'Infrastructure Platforms — Data & Specialty Services',
    period: 'Aug 2025 – Sep 2026',
    location: 'Singapore',
    skills: [
      'Claude Agent SDK',
      'Google ADK',
      'FastMCP',
      'AWS Bedrock',
      'DeepEval',
      'Arize',
      'TensorFlow',
      'PySpark',
      'Temporal',
      'EKS',
      'Airflow',
      'Terraform',
      'React',
    ],
    bullets: [
      'Built a workflow automation system with Claude Agent SDK and scaled it using Google ADK and AWS Bedrock to automate, schedule, and route governance workflows—cutting cycle time for architecture stakeholders by up to 12 months.',
      'Built an agent evaluation and observability stack on EKS with DeepEval, Arize, dataset versioning, and custom per-agent Jaeger trace dashboards.',
      'Automated daily data engineering and XGBoost training on AWS EMR with PySpark—reducing 5GB daily telemetry processing time by 12×—alongside TensorFlow forecasting models for server failure prediction.',
    ],
  },
  {
    id: 'jpmc-intern',
    company: 'JPMorganChase',
    role: 'Software Engineer Summer Analyst',
    team: 'Global Private Bank Core Technology',
    period: 'Jun 2024 – Aug 2024',
    location: 'Singapore',
    isInternship: true,
    skills: ['Python', 'Java', 'Spring Boot', 'Spark', 'React', 'TypeScript', 'Jest', 'PostgreSQL', 'EKS', 'AWS'],
    bullets: [
      'Implemented an event-driven in-document translation API on AWS Lambda and SQS using a tree-walking algorithm over Word/HTML nodes to preserve document formatting.',
      'Built a Spark ETL application on EKS processing millions of daily messages, speeding up existing pipelines by 3×.',
    ],
  },
  {
    id: 'govtech-intern',
    company: 'GovTech Singapore',
    role: 'Software Engineer Intern',
    team: 'DSAID — Analytics.gov',
    period: 'May 2023 – Dec 2023',
    location: 'Singapore',
    isInternship: true,
    skills: [
      'Next.js',
      'TypeScript',
      'Terraform',
      'AWS SageMaker',
      'CloudFormation',
      'ECS',
      'Lambda',
      'DynamoDB',
      'AWS KMS',
      'WAF',
    ],
    bullets: [
      'Built a full-stack portal with Next.js, AWS CloudFormation, and Lambda to provision airgapped SageMaker MLOps environments for government data scientists and ML engineers, reducing on-prem deployment and DevOps costs by 3×.',
      'Implemented serverless APIs, authentication, and RBAC using Next.js middleware, AWS IAM, KMS encryption, and AWS WAF.',
      'Streamlined CI/CD pipelines across GitLab, Docker, Kubernetes, AWS CodePipeline, and Lambda.',
    ],
    links: [
      {
        label: 'GovTech Engineering Blog',
        url: 'https://medium.com/ytpo-govtech/enabling-machine-learning-operations-mlops-for-wog-with-dsaid-de-37245a01863e',
      },
      {
        label: 'GovInsider Feature',
        url: 'https://govinsider.asia/intl-en/article/analyticsgov-singapores-whole-of-government-data-exploitation-platform-provides-advanced-analytics-and-machine-learning-capabilities-with-cloud',
      },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'local-llm-chat',
    name: 'Local LLM Chat',
    tagline: 'Privacy-first local LLM interface with persistent document RAG',
    domain: 'Agentic AI / RAG',
    year: '2024',
    stars: 24,
    repoUrl: 'https://github.com/SeeuSim/local_llm_chat',
    summary:
      'Runs document ingestion, embeddings, and conversation history strictly on-device with Ollama and PostgreSQL—no external model API calls or third-party data retention.',
    architectureNote:
      'Persistent knowledge base lets uploaded files be reused across separate chats, paired with stream cancellation, context breakpoints, and Drizzle-backed vector/message storage.',
    stack: ['Next.js', 'TypeScript', 'Ollama', 'PostgreSQL', 'Drizzle ORM', 'Docker Compose'],
  },
  {
    id: 'ecomrag',
    name: 'EcomRAG',
    tagline: 'Multimodal product retrieval chatbot for Shopify storefronts',
    domain: 'Agentic AI / RAG',
    year: '2024',
    repoUrl: 'https://github.com/SeeuSim/ecomrag',
    summary:
      'Plug-and-play merchant assistant that vectorizes catalog text, product imagery, and behavioral metadata to return sub-3-second natural-language and image-based recommendations.',
    architectureNote:
      'Designed for multi-tenant store onboarding with catalog sync, add-to-cart attribution tracking, pricing-tier access control, and an AWS-backed inference/retrieval pipeline.',
    stack: ['TypeScript', 'Python', 'AWS', 'HCL / IaC', 'Multimodal RAG', 'Shopify'],
  },
  {
    id: 'cs3264-ml',
    name: 'Transit Demand & Flow Forecasting',
    tagline: 'End-to-end Singapore LTA forecasting models and serverless inference API',
    domain: 'ML / Forecasting',
    year: '2025',
    repoUrl: 'https://github.com/SeeuSim/cs3264-project',
    summary:
      'Trained global and station-level Gradient Boosting and Random Forest forecasting models on Singapore Land Transport Authority (LTA) datasets and served predictions through a containerized API.',
    architectureNote:
      'Split cleanly into reproducible model training pipelines, Alembic-migrated persistence, a Flask prediction API, and AWS Lambda ingestion/serving handlers.',
    stack: ['Python', 'Scikit-Learn', 'Gradient Boosting', 'Flask', 'Alembic', 'AWS Lambda', 'Docker'],
  },
  {
    id: 'cs4248-nmt',
    name: 'Neural Machine Translation Study',
    tagline: 'Controlled comparison of tokenization and architectures on IWSLT-2017 En–Zh',
    domain: 'NLP Research',
    year: '2024',
    repoUrl: 'https://github.com/SeeuSim/cs4248-neural-translation',
    summary:
      'Evaluated how subword segmentation, embeddings, and sequence architectures impact English-to-Chinese translation quality on the IWSLT-2017 benchmark.',
    architectureNote:
      'Benchmarked spaCy, Stanza, SentencePiece BPE (16k vocab), and fine-tuned HuggingFace BERT WordPiece (32k vocab) across consistent preprocessing and evaluation harnesses.',
    stack: ['Python', 'PyTorch', 'HuggingFace Tokenizers', 'SentencePiece', 'spaCy', 'Stanza'],
  },
  {
    id: 'peerprep',
    name: 'PeerPrep',
    tagline: 'Real-time collaborative coding platform on GKE microservices',
    domain: 'Distributed Systems',
    year: '2024',
    stars: 3,
    repoUrl: 'https://github.com/CS3219-AY2425S1/cs3219-ay2425s1-project-g16',
    summary:
      'Distributed technical interview platform decomposed into five isolated services covering user auth, question banks, real-time matching, CRDT code collaboration, and chat.',
    architectureNote:
      'Uses Redis Streams + WebSockets for low-latency matching, Yjs for conflict-free shared editing, and Kubernetes manifests targeting Google Kubernetes Engine (GKE).',
    stack: ['TypeScript', 'Kubernetes (GKE)', 'Redis Streams', 'Yjs', 'WebSockets', 'Express', 'React', 'Docker'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'AI, ML & Agent Systems',
    items: [
      'Google ADK',
      'Claude Agent SDK',
      'FastMCP',
      'LangChain',
      'TensorFlow',
      'JAX',
      'PyTorch',
      'HuggingFace Transformers',
      'Scikit-Learn',
      'Ollama',
      'DeepEval',
      'Arize',
      'Promptfoo',
      'AWS Bedrock / SageMaker',
      'Vertex AI',
    ],
  },
  {
    category: 'Distributed Systems & Backend',
    items: [
      'Kubernetes (EKS / GKE)',
      'Apache Spark',
      'Temporal',
      'Apache Airflow',
      'Kafka',
      'RabbitMQ',
      'Redis',
      'Celery',
      'FastAPI',
      'Spring Boot',
      'Flask',
      'Django',
      'PostgreSQL',
      'DynamoDB',
    ],
  },
  {
    category: 'Cloud, Security & IaC',
    items: [
      'Terraform',
      'AWS (EC2, ECS, VPC, KMS, Lambda, EMR, StepFunctions, WAF)',
      'GCP',
      'Azure',
      'Docker',
      'Secure Model Architecture',
      'Prompt Injection Defense',
    ],
  },
  {
    category: 'Languages & Frontend',
    items: ['Python', 'TypeScript', 'C++', 'Go', 'Rust', 'Java', 'React', 'Next.js', 'Vite'],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    name: 'Deploying and Operating AI Solutions',
    issuer: 'NUS ISS',
    date: 'Jul 2026',
    url: 'https://nexus.accredify.io/short/01a04126-4413-7266-b817-51b04e81d5ff',
  },
  {
    name: 'AI and Cybersecurity',
    issuer: 'NUS ISS',
    date: 'Jul 2026',
    url: 'https://credentials.nus.edu.sg/3ab0364d-97c4-4743-95fe-dac8dd2c709e',
  },
  {
    name: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    date: 'Jul 2026',
    url: 'https://www.credly.com/badges/9453b6ab-7913-47a6-bd37-47e457289201/linked_in_profile',
  },
  {
    name: 'Claude Code 101',
    issuer: 'Anthropic',
    date: 'Apr 2026',
    url: 'https://verify.skilljar.com/c/w5udij2z3amb',
  },
  {
    name: 'Claude Code in Action',
    issuer: 'Anthropic',
    date: 'Mar 2026',
    url: 'https://verify.skilljar.com/c/r9erpa2f69rt',
  },
  {
    name: 'Computer Security Focus Area (Merit)',
    issuer: 'NUS Computing',
    date: 'Jan 2025',
    url: 'https://credentials.nus.edu.sg/1b378f3f-caab-4463-b340-8949471bb72a',
  },
  {
    name: 'Software Engineering Focus Area (Merit)',
    issuer: 'NUS Computing',
    date: 'Jan 2025',
    url: 'https://credentials.nus.edu.sg/902a0c65-eadd-46e2-b139-3b4682ee49e8',
  },
  {
    name: 'Artificial Intelligence Focus Area (Merit)',
    issuer: 'NUS Computing',
    date: 'Jun 2024',
    url: 'https://credentials.nus.edu.sg/c106050d-27f1-4519-89c8-90f303a45363',
  },
  {
    name: 'AI4I® – Foundations in AI',
    issuer: 'AI Singapore',
    date: 'May 2024',
    url: 'https://learn.aisingapore.org/certificate-verification/83899E684D-734954AF75-1453BAA68/',
  },
];
