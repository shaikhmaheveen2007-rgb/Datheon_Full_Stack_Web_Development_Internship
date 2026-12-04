export const personalInfo = {
  displayName: 'MAHEVEEN SHAIKH',
  fullName: 'Shaikh Maheveen Jahan',
  monogram: 'MS',
  headline: 'Computer Engineering Student | Aspiring Full Stack Developer',
  tagline: 'Building ideas into meaningful digital experiences.',
  heroIntro:
    'Third-year Computer Engineering student pairing full-stack curiosity with editorial UI/UX sensibility to build practical, human-centered digital products.',
  education: 'Third-Year B.E. Computer Engineering Student',
  college: 'Vasantdada Patil College of Engineering',
  expectedGraduation: '2028',
  careerGoal: 'Full Stack Developer',
  interests: [
    'Web Development',
    'Full Stack Development',
    'UI/UX Design',
    'Artificial Intelligence',
    'Data Science',
    'Creative Technology',
  ],
  footerQuote: 'Designed with creativity. Built with technology.',
};

export const aboutContent = {
  lead: 'I am a third-year Computer Engineering student at Vasantdada Patil College of Engineering (Class of 2028) who enjoys working at the intersection of clean engineering, visual craft, and real-world problem solving.',
  paragraphs: [
    'My approach to building software starts with clarity: understanding the user problem first, shaping an intuitive interface around it, and writing structured code that brings the product to life. Whether planning an e-commerce rental flow or architecting an AI-assisted civic concept, I care deeply about both how a system works and how it feels to use.',
    'Beyond coursework, I stay actively involved in college technical committees, creative teams, and campus events—leading visual identity, designing posters and presentations, and collaborating across teams. Exploring emerging AI tools, Data Science fundamentals, and modern full-stack architectures keeps me steadily sharpening my craft every semester.',
  ],
  pillars: [
    {
      index: '01',
      title: 'Developer',
      description:
        'Building responsive web interfaces and studying full-stack backend architectures with JavaScript, Python, Node.js, and relational/NoSQL databases.',
    },
    {
      index: '02',
      title: 'Creative Thinker',
      description:
        'Approaching interfaces through layout rhythm, typography, and visual storytelling shaped by hands-on UI/UX, Canva, and presentation design.',
    },
    {
      index: '03',
      title: 'Leader & Collaborator',
      description:
        'Serving as Creative Head for CESA × CSI and ISTE, supporting publicity for large-scale campus events, and leading project planning in teams.',
    },
  ],
};

export const skillCategories = [
  {
    index: '01',
    title: 'Programming & Web Development',
    subtitle: 'Core languages & front-end foundation',
    skills: ['HTML', 'CSS', 'JavaScript', 'Python', 'Java', 'C'],
  },
  {
    index: '02',
    title: 'Backend & Database Technologies',
    subtitle: 'Server-side & structured data study',
    skills: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'SQL', 'REST APIs'],
  },
  {
    index: '03',
    title: 'Tools & Platforms',
    subtitle: 'Development workflow & modern tooling',
    skills: ['Git and GitHub', 'Visual Studio Code', 'AI Development Tools'],
  },
  {
    index: '04',
    title: 'Creative & Design Skills',
    subtitle: 'Visual identity & interface craft',
    skills: ['UI/UX Design', 'Canva', 'Presentation Design', 'Visual Design'],
  },
  {
    index: '05',
    title: 'Additional Knowledge',
    subtitle: 'Analytical & engineering fundamentals',
    skills: ['Data Science Fundamentals', 'Responsive Web Design', 'Problem Solving'],
  },
];

export const projectsData = [
  {
    id: 'rent-style-in-india',
    index: '01',
    type: 'Live Web Platform',
    title: 'Rent Style in India',
    shortSubtitle: 'Peer-to-Peer & Curated Clothing Rental Marketplace',
    problemStatement:
      'Occasion wear and statement outfits in India are expensive for single-use events while remaining idle in wardrobes afterward. Rent Style in India explores an accessible circular-fashion marketplace for both renters and outfit owners.',
    contribution:
      'Served as Project Lead alongside Design and UI Planning—structuring the end-to-end user journey, admin operations, seller listing workflow, and visual interface.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    features: [
      'User registration, login, and dedicated Admin portal',
      'Curated clothing catalog with search, filters, and sorting',
      'INR-based pricing with date-based outfit booking calendar',
      'Delivery, payment integration, and return management flow',
      'Seller listing support with 15% platform commission & post-return payout',
      'Clothing condition & damage photo documentation',
      'Customer reviews & AI-powered outfit styling concept',
    ],
    liveUrl: 'https://rent-style-in-india.lovable.app',
    githubUrl: '',
    visualTheme: 'fashion',
  },
  {
    id: 'healthconnect-india',
    index: '02',
    type: 'Civic Tech Concept',
    title: 'HealthConnect India',
    shortSubtitle: 'AI-Assisted Healthcare Scheme Discovery & Onboarding',
    problemStatement:
      'Millions of eligible citizens struggle to discover relevant government healthcare schemes, verify required documents accurately, and navigate complex application portals across language barriers.',
    contribution:
      'Conceptualized the problem framing, accessibility-first user onboarding flow, OCR verification touchpoints, and multilingual mobile-friendly interface design.',
    technologies: ['AI-Assisted Workflows', 'OCR Concept', 'Voice Accessibility', 'Responsive UI Design'],
    features: [
      'Government healthcare scheme discovery & eligibility assistance',
      'OCR-based document verification concept to reduce manual errors',
      'Guided user onboarding and application status tracking',
      'Integrated hospital finder for nearby care access',
      'Voice-based assistance and multilingual accessibility',
      'Mobile-first design tailored for low-friction public access',
    ],
    liveUrl: '',
    githubUrl: '',
    visualTheme: 'healthcare',
  },
  {
    id: 'vigileye',
    index: '03',
    type: 'AI Systems Concept',
    title: 'VIGILEYE — Intelligent Surveillance System',
    shortSubtitle: 'Human-in-the-Loop Anomaly Detection Architecture',
    problemStatement:
      'Traditional multi-camera CCTV monitoring relies heavily on continuous manual observation, causing operator fatigue and delayed response when anomalous activity occurs.',
    contribution:
      'Designed the system concept and full-stack telemetry architecture—mapping computer-vision pipelines with real-time alerting and mandatory human-in-the-loop verification.',
    technologies: [
      'Python',
      'YOLOv8',
      'DeepSORT',
      '3D-CNN / LSTM',
      'React',
      'Node.js',
      'Express.js',
      'MongoDB / PostgreSQL',
      'MQTT / Firebase',
      'AWS / Azure',
    ],
    features: [
      'Concept models for loitering, trespassing, and unattended object detection',
      'Forced entry and crowd violence pattern recognition pipeline',
      'Real-time alert dispatch concept with structured event logs',
      'Human-in-the-loop review workflow to keep operators in final control',
    ],
    disclaimer:
      'Presented as an academic technical concept and architectural exploration; not a production-deployed system.',
    liveUrl: '',
    githubUrl: '',
    visualTheme: 'surveillance',
  },
  {
    id: 'apaar-platform',
    index: '04',
    type: 'EdTech Concept',
    title: 'APAAR-Based Student Data Management & Verification Platform',
    shortSubtitle: 'Academic Identity & Record Integrity for AICTE-Approved Institutes',
    problemStatement:
      'Educational institutions frequently deal with fragmented student records, manual verification bottlenecks, and data mismatches across semester transcripts and national academic IDs.',
    contribution:
      'Planned the dual-portal platform concept covering institutional onboarding, consent-driven APAAR ID mapping, mismatch detection, and structured academic record views.',
    technologies: ['Platform Architecture', 'UI/UX Planning', 'Database Modeling', 'Consent Workflows'],
    features: [
      'Dedicated Student login, Admin login, and new-user registration',
      'APAAR ID mapping with automated student data mismatch identification',
      'Explicit student consent management for record sharing',
      'AICTE / UGC institutional onboarding structure',
      'Semester-wise academic records, CGPA tracking, and document management',
    ],
    liveUrl: '',
    githubUrl: '',
    visualTheme: 'academic',
  },
];

export const experienceTimeline = [
  {
    id: 'codezia-2025',
    period: '15 September 2025',
    role: 'Publicity Team',
    organization: 'Codezia 2025 (Intra-College Technical Event)',
    category: 'Event Coordination',
    highlights: [
      'Participated in the publicity team for the intra-college technical event held on 15 September 2025.',
      'Contributed to outreach and promotion for an event engaging approximately 400–500 participants.',
    ],
  },
  {
    id: 'social-media-team',
    period: '2024–25',
    role: 'Creative Contributor',
    organization: 'College Social Media Team',
    category: 'Creative & Media',
    highlights: [
      'Contributed creative visual assets and collaborative content support for official college social media initiatives.',
    ],
  },
  {
    id: 'creative-head-cesa-csi',
    period: 'Leadership Role',
    role: 'Creative Head',
    organization: 'CESA × CSI',
    category: 'Leadership',
    highlights: [
      'Designed creative posters and presentation decks for committee initiatives and technical sessions.',
      'Contributed to the cohesive visual identity of college activities.',
      'Coordinated creative deliverables and supported members of the creative team.',
    ],
  },
  {
    id: 'creative-head-iste',
    period: 'Leadership Role',
    role: 'Creative Head',
    organization: 'ISTE (Indian Society for Technical Education)',
    category: 'Leadership',
    highlights: [
      'Led creative responsibilities and visual asset preparation across ISTE student chapter activities.',
    ],
  },
  {
    id: 'publicity-cesa',
    period: 'Committee Member',
    role: 'Publicity Team',
    organization: 'CESA',
    category: 'Outreach',
    highlights: [
      'Supported publicity campaigns, student outreach, and event coordination across college programs.',
    ],
  },
  {
    id: 'ed-cell',
    period: 'Member',
    role: 'ED Cell Member',
    organization: 'Entrepreneurship Development Cell',
    category: 'Campus Involvement',
    highlights: [
      'Participated in entrepreneurship-focused college activities, discussions, and student initiatives.',
    ],
  },
  {
    id: 'adverk-internship',
    period: 'Course & Internship',
    role: 'Data Science Course & Internship',
    organization: 'Adverk Institute',
    category: 'Learning Experience',
    highlights: [
      'Completed structured Data Science coursework and practical internship training, strengthening analytical and Python fundamentals.',
    ],
  },
];

export const achievementsData = [
  {
    index: '01',
    tag: 'National Hackathon',
    title: 'Smart India Hackathon (SIH) Participant',
    description:
      'Participated in Smart India Hackathon problem-solving, collaborating on structured solution ideation under real-world constraints.',
  },
  {
    index: '02',
    tag: 'Technical Event',
    title: 'IEEE Techuthon Participant',
    description:
      'Took part in IEEE Techuthon, engaging with peers on technical concepts and rapid collaborative ideation.',
  },
  {
    index: '03',
    tag: 'Campus Sports',
    title: 'Sportivo — Tug of War Participant',
    description:
      'Competed as part of the Tug of War team at Sportivo, reinforcing team coordination, grit, and collective spirit.',
  },
  {
    index: '04',
    tag: 'Creative & Technical',
    title: 'College Technical & Creative Activities',
    description:
      'Active contributor across campus technical committees, event publicity campaigns, and visual design initiatives.',
  },
  {
    index: '05',
    tag: 'Teamwork',
    title: 'Leadership & Cross-Team Collaboration',
    description:
      'Trusted with Creative Head responsibilities across CESA × CSI and ISTE while supporting multi-team event execution.',
  },
];

export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
];
