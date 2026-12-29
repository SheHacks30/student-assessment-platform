export const SITE_STORAGE_KEY = 'sunrise-site-content-v1'

export const defaultSiteContent = {
  hero: {
    eyebrow: 'EC-Council accredited · Since 2016',
    title: 'An accredited institute built by working',
    accent: 'security professionals.',
    description:
      'Hands-on training. Real-world tools. Placement support. We prepare you for a successful career in cyber security.',
    primaryLabel: 'Explore Programmes',
    primaryHref: '/programmes',
    secondaryLabel: 'Open Student Portal',
    secondaryHref: '/exams',
    stats: [
      { value: '2016', label: 'Training since' },
      { value: '500+', label: 'Students trained' },
      { value: '₹3–21 LPA', label: 'Alumni salary range' },
      { value: 'ISO 9001', label: 'Certified institute' },
    ],
    trust: ['EC-Council Accredited Training Center', 'ISO 9001:2015 Certified Institute', 'OffSec & EC-Council Partner'],
    visualBadge: 'Career-ready cyber security labs',
    visualTitle: 'Live threat lab',
    visualSubtitle: 'Hands-on classroom simulation',
    visualStatus: 'Enrolling now',
    visualChips: ['Recon & OSINT', 'Web pentesting', 'Network VAPT', 'AI security'],
    visualImage: 'site/hero-security-ops.webp',
    visualCaption: 'Security operations lab',
    portalTitle: 'Already a student? Your assessments live here.',
    portalText:
      'Open the Sunrise Assessment Portal to take tests, track faculty approvals and manage your account from any device.',
    portalLabel: 'Open Assessment Portal',
    portalHref: '/exams',
  },
  services: [
    {
      id: 'svc-diploma',
      title: 'Advance Diploma in Cyber Security',
      category: 'Career programme',
      status: 'Enrolling now',
      duration: '6 months',
      level: 'Any graduate',
      mode: 'Blended',
      description:
        'Our flagship track — CEH v13, penetration testing, network VAPT, forensics and AI security in one job-ready programme.',
      highlights: [
        'CEH v13, pentesting, Android & API security modules',
        'Network VAPT + cyber forensics + AI security',
        'Global certification & placement support',
      ],
      image: 'site/services/diploma.jpg',
      price: 'On request',
      priceNote: 'batch-wise fee',
    },
    {
      id: 'svc-ceh',
      title: 'CEH v13 — EC-Council',
      category: 'Certification',
      status: 'Enrolling now',
      duration: '8–10 weeks',
      level: 'Beginner friendly',
      mode: 'Online / Offline',
      description:
        'The industry-standard ethical hacking certification — footprinting, system hacking, malware, wireless and web attacks.',
      highlights: [
        'Official EC-Council certification exam',
        'Hands-on labs for every attack vector',
        'Covers cloud, IoT & mobile hacking',
      ],
      image: 'site/services/ceh.jpg',
      price: 'On request',
      priceNote: 'batch-wise fee',
    },
    {
      id: 'svc-pentest',
      title: 'Web & Network Penetration Testing',
      category: 'Offensive security',
      status: 'Few seats left',
      duration: '8 weeks',
      level: 'Intermediate',
      mode: 'Lab intensive',
      description:
        'Hands-on web and network penetration testing — from SQL injection to Metasploit-based exploitation.',
      highlights: [
        'Manual XSS, SQLi, SSRF, RCE and more',
        'Live bug reporting practice',
        'OSCP-aligned methodology',
      ],
      image: 'site/services/pentest.jpg',
      price: 'On request',
      priceNote: 'batch-wise fee',
    },
    {
      id: 'svc-mobile-api',
      title: 'Android & API Penetration Testing',
      category: 'Offensive security',
      status: 'Upcoming batch',
      duration: '6 weeks',
      level: 'Intermediate',
      mode: 'Hands-on labs',
      description:
        'Decompile Android apps, analyse traffic and attack APIs — BOLA, BFLA, broken auth and insecure storage.',
      highlights: [
        'Kali Linux, Genymotion & Frida labs',
        'Burp Suite & Postman workflows',
        'Real API vulnerability challenges',
      ],
      image: 'site/services/mobile-api.jpg',
      price: 'On request',
      priceNote: 'batch-wise fee',
    },
    {
      id: 'svc-network-vapt',
      title: 'Network VAPT',
      category: 'Defensive & VAPT',
      status: 'Upcoming batch',
      duration: '6 weeks',
      level: 'Intermediate',
      mode: 'Online / Offline',
      description:
        'Network fundamentals through to vulnerability exploitation, secure protocols, segmentation and incident response.',
      highlights: [
        'Nmap, Nessus, Wireshark & Qualys labs',
        'Wireless security & network segmentation',
        'Reporting & documentation standards',
      ],
      image: 'site/services/network-vapt.jpg',
      price: 'On request',
      priceNote: 'batch-wise fee',
    },
    {
      id: 'svc-ai-security',
      title: 'AI Security',
      category: 'New-age security',
      status: 'New launch',
      duration: '4 weeks',
      level: 'Advanced',
      mode: 'Mentor-led',
      description:
        'Threat-model AI/ML systems, secure LLM usage and defend the AI supply chain in our newest specialist track.',
      highlights: [
        'Attacks on AI & secure model deployment',
        'Governance, risk & compliance for AI',
        'AI incident monitoring & response',
      ],
      image: 'site/services/ai-security.jpg',
      price: 'On request',
      priceNote: 'batch-wise fee',
    },
  ],
  gallery: [
    {
      id: 'gal-classroom',
      image: 'site/gallery/classroom.jpg',
      title: 'Classroom session',
      alt: 'Students learning in a Sunrise classroom session',
    },
    {
      id: 'gal-lab',
      image: 'site/gallery/lab.jpg',
      title: 'Machine learning lab',
      alt: 'A machine learning workshop station at Sunrise Institute',
    },
    {
      id: 'gal-award',
      image: 'site/gallery/award.jpg',
      title: 'Live project review',
      alt: 'Learners reviewing a live analytics dashboard during a project session',
    },
    {
      id: 'gal-group',
      image: 'site/gallery/group.jpg',
      title: 'Collaborative lab',
      alt: 'Students collaborating around a laptop during a hands-on lab',
    },
    {
      id: 'gal-workshop',
      image: 'site/gallery/workshop.jpg',
      title: 'Infrastructure lab',
      alt: 'A learner working inside a server and networking lab',
    },
    {
      id: 'gal-team',
      image: 'site/gallery/team.jpg',
      title: 'Peer learning circle',
      alt: 'Sunrise learners working together around laptops',
    },
  ],
}

/* --------------------------------------------------------------------------
   Editorial sections that stay consistent across the public website.
   The three CMS-managed areas (hero, services, gallery) live above.
   -------------------------------------------------------------------------- */

export const siteInfo = {
  name: 'Sunrise Institute of Cyber Security',
  shortName: 'Sunrise',
  tagline: 'Cyber Security & Ethical Hacking Training · Thane, Mumbai',
  phone: '+91 77009 65216',
  phoneHref: 'tel:+917700965216',
  whatsappHref: 'https://wa.me/917700965216',
  email: 'sunrisecybersec@gmail.com',
  emailHref: 'mailto:sunrisecybersec@gmail.com',
  address:
    'Office No 201, 2nd Floor, Shreeji Villa, Lohar Ali Rd, near Thane Railway Station, Jambli Naka, Thane West, Maharashtra 400601',
  hours: 'Mon–Sat · 10:00 AM – 7:00 PM',
  locality: 'Thane West, Maharashtra 400601',
}

export const siteAbout = {
  eyebrow: 'Learn. Practice. Protect.',
  title: 'Real labs. Real tools.',
  titleAccent: 'Real careers.',
  paragraphs: [
    'Sunrise is an EC-Council & OffSec-aligned institute in Thane, training students since 2016 under practising security professionals.',
    'Every course is hands-on — you work with the tools and attacks used in the industry today, not slides and theory alone.',
  ],
  badges: ['ISO 9001 certified', 'OSCP · OffSec partner', 'CEH · EC-Council partner'],
  reasons: [
    'Trainers with real industry experience',
    'Blended learning — online & offline',
    'Hands-on labs with real tools',
    'Globally recognised certifications',
    'Placement support with top companies',
  ],
  snapshot: [
    { value: '1:1', label: 'Mentor guidance' },
    { value: '24×7', label: 'Lab access' },
    { value: '100%', label: 'Practical first' },
  ],
}

export const siteOffer = {
  kicker: 'Early enrollment offer · New batch',
  title: 'Lock your seat for the Advance Diploma in Cyber Security',
  text: 'Enroll before the batch fills and save on your admission with code',
  code: 'SUNRISE500',
  ctaLabel: 'Claim my seat',
  ctaHref: '/contact',
}

export const curriculum = [
  {
    title: 'CEH v13 — EC-Council',
    count: '20 modules',
    items: [
      'Introduction to Ethical Hacking',
      'Footprinting & Reconnaissance',
      'Scanning Networks',
      'Enumeration',
      'Vulnerability Analysis',
      'System Hacking',
      'Malware Threats',
      'Sniffing',
      'Social Engineering',
      'Denial of Service',
      'Session Hijacking',
      'Evading IDS, Firewalls & Honeypots',
      'Hacking Web Servers',
      'Hacking Web Applications',
      'SQL Injections',
      'Hacking Wireless Networks',
      'Hacking Mobile Platforms',
      'IoT Hacking',
      'Cloud Computing',
      'Cryptography',
    ],
  },
  {
    title: 'Penetration Testing',
    count: '17 modules',
    items: [
      'Introduction to Penetration Testing',
      'Web Application Introduction & API',
      'Clickjacking Attack',
      'PHP Programming Basics',
      'Cross Site Scripting Attacks: Manual',
      'Advanced SQL Injections',
      'Cross Site Request Forgery in Depth',
      'Host Header Injection',
      'Privilege Escalation',
      'Directory Traversal',
      'Insecure Deserialization',
      'Remote Code Execution',
      'Hacking Web Server with Metasploit',
      'Brute Forcing Web App / No Rate Limit',
      'Server-Side Request Forgery',
      'Subdomain Takeover',
      'Reporting Bugs',
    ],
  },
  {
    title: 'Android Penetration Testing',
    count: '12 modules',
    items: [
      'Introduction to Android Penetration Testing',
      'Preparing Kali Linux & Genymotion',
      'Using ADB and Installing Apps',
      'Decompiling Android Applications',
      'DEX File Analysis',
      'Capturing Android Traffic',
      'Insecure Logging',
      'Hardcoding Issues',
      'Insecure Data Storage',
      'Input Validation Issues',
      'Access Control Issues',
      'Android Pentesting with Frida',
    ],
  },
  {
    title: 'API Penetration Testing',
    count: '9 modules',
    items: [
      'Introduction to APIs & Interacting with APIs',
      'Types of APIs & API Security',
      'Lab Setup & Tool Installation',
      'Burp Suite & Postman Introduction',
      'Enumeration & Fuzzing APIs',
      'Discovery via Source Code',
      'Attacking Authorization — BOLA & BFLA Labs',
      'Attacking Authentication',
      'Challenge Solutions',
    ],
  },
  {
    title: 'Network VAPT',
    count: '12 modules',
    items: [
      'Network Fundamentals',
      'Network Scanning & Enumeration',
      'Vulnerability Scanning & Analysis',
      'Network Penetration Testing Methodologies',
      'Wireless Network Security',
      'Network Defence & Countermeasures',
      'Network Vulnerability Exploitation',
      'Reporting & Documentation',
      'Network Segmentation & Isolation',
      'Secure Communication Protocols & Encryption',
      'Firewalls & Access Control',
      'Incident Response & Recovery',
    ],
  },
  {
    title: 'AI Security',
    count: '10 modules',
    items: [
      'AI System Threat Modeling',
      'Vulnerabilities in AI/ML Systems & Attacks on AI',
      'Secure AI Model Development & Deployment',
      'Privacy & Confidentiality in AI',
      'Security Controls for AI Systems',
      'Supply Chain Attacks in AI',
      'Governance, Risk & Compliance for AI',
      'Secure Use of LLMs',
      'Secure Data Collection, Preprocessing & Storage',
      'AI System Monitoring, Incident Detection & Rapid Response',
    ],
  },
  {
    title: 'Cyber Forensics',
    count: '12 modules',
    items: [
      'Computer Forensics in Today’s World',
      'Computer Forensics Investigation Process',
      'Understanding Hard Disks & File Systems',
      'Data Acquisition & Duplication',
      'Defeating Anti-Forensics Techniques',
      'Windows, Linux & MAC Forensics',
      'Network Forensics',
      'Investigating Web Attacks & Email Crimes',
      'Dark Web Forensics',
      'Database, Cloud & IoT Forensics',
      'Malware Forensics',
      'Mobile Forensics',
    ],
  },
]

export const labTools = [
  'Burp Suite',
  'OWASP ZAP',
  'Nmap',
  'Wireshark',
  'Metasploit',
  'Nessus',
  'OpenVAS',
  'John the Ripper',
  'Hydra',
  'Aircrack-ng',
  'Snort',
  'Nikto',
  'Tor',
  'Qualys',
  'Terraform',
  'Genymotion',
]

export const journeySteps = [
  {
    title: 'Enrollment',
    text: 'Register and pick the track that fits your goals — beginner to advanced.',
  },
  {
    title: 'Academic training',
    text: 'Attend online or offline classes — theory paired with hands-on lab practice.',
  },
  {
    title: 'Certification',
    text: 'Sit globally recognised certifications aligned to your course.',
  },
  {
    title: 'Placement support',
    text: 'Get resume, interview and placement support through our hiring partners.',
  },
]

export const salaryBands = [
  { value: '₹3–6 LPA', label: '0 years experience' },
  { value: '₹7–12 LPA', label: '2 years experience' },
  { value: '₹13–21 LPA', label: '4 years experience' },
  { value: 'Growing', label: '6–8 years experience' },
]

export const jobRoles = [
  'IT Security Specialist',
  'Security Engineer',
  'Security Consultant',
  'Security Analyst',
  'Network Security Engineer',
  'Forensic Analyst',
  'Security Manager',
  'CISO',
]

export const hiringCompanies = [
  { name: 'Capgemini', slug: 'capgemini', logo: 'site/logos/capgemini.svg' },
  { name: 'Amazon', slug: 'amazon', logo: 'site/logos/amazon.svg' },
  { name: 'HSBC', slug: 'hsbc', logo: 'site/logos/hsbc.svg' },
  { name: 'EY', slug: 'ey', logo: 'site/logos/ey.svg' },
  { name: 'Deloitte', slug: 'deloitte', logo: 'site/logos/deloitte.svg' },
  { name: 'WNS', slug: 'wns', logo: 'site/logos/wns.png' },
  { name: 'HDFC Bank', slug: 'hdfc', logo: 'site/logos/hdfc.svg' },
  { name: 'Accenture', slug: 'accenture', logo: 'site/logos/accenture.svg' },
  { name: 'TCS', slug: 'tcs', logo: 'site/logos/tcs.svg' },
  { name: 'Oracle', slug: 'oracle', logo: 'site/logos/oracle.svg' },
  { name: 'Genpact', slug: 'genpact', logo: 'site/logos/genpact.png' },
]

export const team = [
  {
    name: 'Priya Nair',
    role: 'Director of Training',
    bio: 'Leads curriculum design and academic quality across all cyber security tracks.',
    image: 'site/team/trainer-2.jpg',
  },
  {
    name: 'Rohan Deshmukh',
    role: 'Lead Penetration Testing Mentor',
    bio: 'OSCP-focused offensive security mentor with hands-on red team experience.',
    image: 'site/team/trainer-1.jpg',
  },
  {
    name: 'Sneha Kulkarni',
    role: 'Cyber Forensics & IR Mentor',
    bio: 'Guides incident response, digital forensics and investigation workflows.',
    image: 'site/team/trainer-3.jpg',
  },
  {
    name: 'Ananya Menon',
    role: 'Cloud & AI Security Mentor',
    bio: 'Focuses on secure cloud architecture, LLM safety and AI threat modelling.',
    image: 'site/team/trainer-4.jpg',
  },
]

export const testimonials = [
  {
    name: 'Ananya S.',
    detail: 'Security Analyst · Pune',
    quote:
      'The hands-on labs made all the difference — I was doing real penetration tests within weeks, not just reading theory.',
    avatar: 'site/avatars/student-3.jpg',
  },
  {
    name: 'Rohit K.',
    detail: 'Penetration Tester · Mumbai',
    quote:
      'Trainers actually work in the field. Every session felt current, and the placement support helped me land my first role.',
    avatar: 'site/avatars/student-1.jpg',
  },
  {
    name: 'Meera J.',
    detail: 'SOC Analyst · Thane',
    quote:
      'From zero background to CEH certified in six months — the structured curriculum made a hard subject approachable.',
    avatar: 'site/avatars/student-2.jpg',
  },
]

export const blogPosts = [
  {
    date: 'Sep 2026',
    title: '5 skills every ethical hacker needs in 2026',
    excerpt: 'A practical look at the tools and mindset that separate hobbyists from hireable pentesters.',
    image: 'site/blog/ethical-hacker-skills.jpg',
    readTime: '5 min read',
  },
  {
    date: 'Aug 2026',
    title: 'CEH vs OSCP: which certification should you start with?',
    excerpt: 'Breaking down the difference in depth, cost and career outcomes.',
    image: 'site/blog/ceh-vs-oscp.jpg',
    readTime: '6 min read',
  },
  {
    date: 'Jul 2026',
    title: 'Why AI security is the fastest-growing niche in cyber',
    excerpt: 'What AI threat modelling and secure LLM use mean for your next role.',
    image: 'site/blog/ai-security.jpg',
    readTime: '4 min read',
  },
]

export const events = [
  {
    day: '09',
    month: 'JAN',
    title: 'Free Ethical Hacking Bootcamp — Thane',
    text: 'A hands-on introduction to reconnaissance and scanning for beginners.',
    tag: 'In-person',
  },
  {
    day: '24',
    month: 'JAN',
    title: 'Live Bug Bounty Walkthrough',
    text: 'Watch a real bug get discovered, exploited and responsibly reported.',
    tag: 'Online',
  },
  {
    day: '07',
    month: 'FEB',
    title: 'AI Security Masterclass',
    text: 'Threat modelling for AI systems and secure LLM deployment.',
    tag: 'Online',
  },
]

export const faqs = [
  {
    question: 'Who can join the Advance Diploma in Cyber Security?',
    answer:
      'Any graduate — completed or currently pursuing — can enroll. No prior cyber security background is required for the foundational modules.',
  },
  {
    question: 'What is the duration and mode of training?',
    answer:
      'The job-ready track runs for six months through blended learning — attend online or offline classes in Thane based on your convenience.',
  },
  {
    question: 'What certifications will I receive?',
    answer:
      'You will work toward globally recognised certifications aligned to your track, including EC-Council CEH v13 and OffSec-aligned penetration testing skills.',
  },
  {
    question: 'Do you provide placement assistance?',
    answer:
      'Yes. Our alumni have been placed at companies including Accenture, TCS, Oracle, Genpact, Capgemini, Amazon, HSBC, EY, Deloitte, WNS and HDFC Bank.',
  },
  {
    question: 'What payment options are available?',
    answer:
      'We accept UPI, cards, cash and bank transfers. Speak to our counsellor about instalment options for your batch.',
  },
  {
    question: 'Where is the institute located?',
    answer:
      'Office No 201, 2nd Floor, Shreeji Villa, Lohar Ali Rd, near Thane Railway Station, Jambli Naka, Thane West, Maharashtra 400601.',
  },
]

export const serviceCategories = ['All', 'Career programme', 'Certification', 'Offensive security', 'Defensive & VAPT', 'New-age security']

export const navLinks = [
  { label: 'Programmes', href: '/programmes' },
  { label: 'About', href: '/about' },
  { label: 'Certifications', href: '/certifications' },
  { label: 'Placements', href: '/placements' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
]

/* Old single-page anchors (#services, #about, ...) now forward to dedicated
   routes. Shared by the router bridge, index.html and CMS link migration. */
export const LEGACY_ANCHOR_ROUTES = {
  home: '/',
  about: '/about',
  team: '/about',
  mentors: '/about',
  courses: '/programmes',
  services: '/programmes',
  programmes: '/programmes',
  curriculum: '/certifications',
  certifications: '/certifications',
  journey: '/placements',
  placements: '/placements',
  testimonials: '/placements',
  blog: '/insights',
  insights: '/insights',
  events: '/events',
  gallery: '/gallery',
  faq: '/faq',
  contact: '/contact',
}

export function cloneSiteContent(content = defaultSiteContent) {
  return JSON.parse(JSON.stringify(content))
}

export function normalizeSiteContent(raw) {
  const base = cloneSiteContent()
  if (!raw || typeof raw !== 'object') return base

  const hero = { ...base.hero, ...(raw.hero || {}) }
  // Migrate older default hero photos/captions to the current cyber visual so
  // returning visitors do not keep seeing the replaced stock photo.
  const previousHeroVisuals = [
    ['site/gallery/classroom.jpg', 'Inside a Sunrise classroom'],
    ['site/gallery/workshop.jpg', 'Inside our security lab'],
    ['site/hero-campus.webp', 'Sunrise Institute campus'],
    ['site/blog/ethical-hacker-skills.jpg', 'Live threat lab'],
    ['site/hero-security-ops.webp', 'Security operations lab'],
  ]
  if (previousHeroVisuals.some(([image, caption]) => hero.visualImage === image && hero.visualCaption === caption)) {
    hero.visualImage = base.hero.visualImage
    hero.visualCaption = base.hero.visualCaption
  }
  if (hero.title === 'Learn today. Lead tomorrow.' && hero.accent === 'Secure every future.') {
    hero.title = base.hero.title
    hero.accent = base.hero.accent
    hero.description = base.hero.description
    hero.secondaryLabel = base.hero.secondaryLabel
    hero.secondaryHref = base.hero.secondaryHref
  }
  // Pages now have their own routes; migrate any hero/offer links saved with
  // the old single-page anchors so returning CMS editors keep working links.
  const legacyHrefMap = {
    ...Object.fromEntries(Object.entries(LEGACY_ANCHOR_ROUTES).map(([key, route]) => [`#${key}`, route])),
    '#/services': '/programmes',
    '#/courses': '/programmes',
    '#/about': '/about',
    '#/curriculum': '/certifications',
    '#/journey': '/placements',
    '#/gallery': '/gallery',
    '#/contact': '/contact',
    '/services': '/programmes',
    '/courses': '/programmes',
    '/curriculum': '/certifications',
    '/journey': '/placements',
    '/blog': '/insights',
    '/team': '/about',
  }
  const normalizeHref = (href) => {
    if (typeof href !== 'string') return href
    if (legacyHrefMap[href]) return legacyHrefMap[href]
    if (href === '#/login' || href === '/login') return '/exams'
    return href
  }
  hero.primaryHref = normalizeHref(hero.primaryHref)
  hero.secondaryHref = normalizeHref(hero.secondaryHref)
  hero.portalHref = normalizeHref(hero.portalHref)
  if (!Array.isArray(hero.stats) || !hero.stats.length) hero.stats = base.hero.stats
  if (!Array.isArray(hero.trust) || !hero.trust.length) hero.trust = base.hero.trust
  if (!Array.isArray(hero.visualChips) || !hero.visualChips.length) hero.visualChips = base.hero.visualChips

  const services = Array.isArray(raw.services) && raw.services.length
    ? raw.services.map((service, index) => ({
        id: service.id || `svc-${index + 1}`,
        title: service.title || 'Untitled programme',
        category: service.category || 'Career programme',
        status: service.status || 'Enrolling now',
        duration: service.duration || '',
        level: service.level || '',
        mode: service.mode || '',
        description: service.description || '',
        highlights: Array.isArray(service.highlights) ? service.highlights.filter(Boolean) : [],
        image: service.image || 'site/services/diploma.jpg',
        price: service.price || 'On request',
        priceNote: service.priceNote || 'batch-wise fee',
      }))
    : base.services

  const gallery = Array.isArray(raw.gallery) && raw.gallery.length
    ? raw.gallery.map((item, index) => ({
        id: item.id || `gal-${index + 1}`,
        image: item.image || 'site/gallery/classroom.jpg',
        title: item.title || `Gallery image ${index + 1}`,
        alt: item.alt || item.title || 'Sunrise Institute gallery image',
      }))
    : base.gallery

  return { hero, services, gallery }
}
