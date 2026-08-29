/**
 * SkillScope — Role Taxonomy
 * -------------------------------------------------------------
 * Canonical role categories used to segment the market analysis.
 * `role_category` on each posting maps to one of these. Slugs are
 * used in URLs (/roles/[slug]). `coreSkills` are the skills the
 * dataset generator biases toward for that role — they are NOT the
 * source of truth for demand (that is computed from the data), they
 * only shape a realistic demo distribution.
 */

export interface RoleDefinition {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  /** Skills that characterize this role (used to shape demo data). */
  coreSkills: string[];
  /** Secondary skills that appear with lower probability. */
  supportingSkills: string[];
}

export const ROLES: RoleDefinition[] = [
  {
    slug: "java-backend",
    name: "Java Backend Developer",
    shortName: "Java Backend",
    description:
      "Server-side development on the JVM — building APIs and services with Java and the Spring ecosystem.",
    coreSkills: ["Java", "Spring Boot", "REST API", "SQL", "Git", "OOP"],
    supportingSkills: ["MySQL", "PostgreSQL", "Docker", "Testing", "Microservices", "Redis", "Data Structures", "Maven"],
  },
  {
    slug: "python-developer",
    name: "Python Developer",
    shortName: "Python Dev",
    description:
      "Backend and automation work in Python, spanning web frameworks, scripting, and data tooling.",
    coreSkills: ["Python", "REST API", "SQL", "Git", "Django"],
    supportingSkills: ["Flask", "FastAPI", "PostgreSQL", "Docker", "Pandas", "Testing", "Linux"],
  },
  {
    slug: "full-stack",
    name: "Full Stack Developer",
    shortName: "Full Stack",
    description:
      "End-to-end web development across frontend interfaces and backend services.",
    coreSkills: ["JavaScript", "React", "Node.js", "REST API", "SQL", "Git"],
    supportingSkills: ["TypeScript", "Next.js", "MongoDB", "Express", "HTML", "CSS", "Docker", "PostgreSQL"],
  },
  {
    slug: "frontend",
    name: "Frontend Developer",
    shortName: "Frontend",
    description:
      "Building responsive, accessible user interfaces with modern JavaScript frameworks.",
    coreSkills: ["JavaScript", "React", "HTML", "CSS", "Git"],
    supportingSkills: ["TypeScript", "Next.js", "Tailwind CSS", "Angular", "Vue.js", "REST API", "Testing"],
  },
  {
    slug: "data-analyst",
    name: "Data Analyst",
    shortName: "Data Analyst",
    description:
      "Turning data into insight with SQL, spreadsheets, and business-intelligence tools.",
    coreSkills: ["SQL", "Excel", "Python", "Statistics", "Power BI"],
    supportingSkills: ["Pandas", "Tableau", "NumPy", "MySQL", "Git"],
  },
  {
    slug: "data-scientist",
    name: "Data Scientist",
    shortName: "Data Science",
    description:
      "Statistical modelling and machine learning to extract predictions from data.",
    coreSkills: ["Python", "Machine Learning", "Statistics", "Pandas", "SQL"],
    supportingSkills: ["NumPy", "Scikit-learn", "TensorFlow", "Deep Learning", "NLP", "Git"],
  },
  {
    slug: "ml-engineer",
    name: "Machine Learning Engineer",
    shortName: "ML Engineer",
    description:
      "Productionizing machine-learning models — training pipelines, serving, and MLOps.",
    coreSkills: ["Python", "Machine Learning", "Deep Learning", "PyTorch", "TensorFlow"],
    supportingSkills: ["Docker", "AWS", "Scikit-learn", "NumPy", "Pandas", "NLP", "SQL"],
  },
  {
    slug: "devops",
    name: "DevOps / Cloud Engineer",
    shortName: "DevOps",
    description:
      "Automating infrastructure, CI/CD, and cloud deployments for reliable delivery.",
    coreSkills: ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux"],
    supportingSkills: ["Azure", "GCP", "Git", "Python", "PostgreSQL", "Testing"],
  },
  {
    slug: "software-developer",
    name: "Software Developer",
    shortName: "Software Dev",
    description:
      "General-purpose software engineering with strong CS fundamentals across the stack.",
    coreSkills: ["Java", "Data Structures", "Algorithms", "OOP", "Git", "SQL"],
    supportingSkills: ["Python", "C++", "System Design", "Testing", "REST API", "Agile"],
  },
];

export const ROLE_SLUGS = ROLES.map((r) => r.slug);
export const ROLE_NAMES = ROLES.map((r) => r.name);

const SLUG_TO_ROLE = new Map(ROLES.map((r) => [r.slug, r]));
const NAME_TO_ROLE = new Map(ROLES.map((r) => [r.name, r]));

export function getRoleBySlug(slug: string): RoleDefinition | undefined {
  return SLUG_TO_ROLE.get(slug);
}

export function getRoleByName(name: string): RoleDefinition | undefined {
  return NAME_TO_ROLE.get(name);
}
