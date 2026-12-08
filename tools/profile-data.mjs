// The profile's facts - ONE place. tools/build-svgs.mjs draws every animated SVG from this file and README.md links
// to them. The personal website is NOT linked from this profile: it is shared on request (DM or email).
// To update the profile: edit this file, run `node tools/build-svgs.mjs`, commit.

/** the personal website is shared on request only: these open a DM or a pre-written email */
export const LINKEDIN = 'https://www.linkedin.com/in/howard-woon-hao-zhe-730b9337a/';
export const ASK = (what) => `mailto:howardwoonhz06@gmail.com?subject=${encodeURIComponent(`${what} access request`)}`;

export const PERSON = {
  name: 'HOWARD WOON',
  roles: 'AI ENGINEER · SOFTWARE ENGINEER',
  claim: 'I build full-stack systems and governed AI agents, then ship them on a hackathon clock.',
  school: 'CS (SOFTWARE ENGINEERING) @ UNIVERSITI MALAYA',
  open: 'OPEN TO 2027 INTERNSHIPS',
  now: 'Part-Time Software Engineer, Operations and Automation @ SAPU',
  figures: [
    { value: '4.00', label: 'CGPA', sig: 'academic' },
    { value: '07', label: 'PROJECTS BUILT', sig: null },
    { value: '07', label: 'PODIUMS IN 2026', sig: 'podium' },
    { value: '03', label: 'FINANCE & LEAD ROLES', sig: 'leadership' },
  ],
};

/** one colour, one meaning - the American retro palette (board, beige, brick red, field green) */
export const SIG = {
  podium: { fill: '#B83A2D', label: 'PODIUM', ink: '#DCC9A9' },
  qualifier: { fill: '#4E6851', label: 'QUALIFIER', ink: '#DCC9A9' },
  academic: { fill: '#C9B38E', label: 'ACADEMIC', ink: '#141311' },
  leadership: { fill: '#8E2C22', label: 'LEADERSHIP', ink: '#DCC9A9' },
  ai: { fill: '#4E6851', label: 'AI', ink: '#DCC9A9' },
  live: { fill: '#B83A2D', label: 'LIVE', ink: '#DCC9A9' },
  industry: { fill: '#35483A', label: 'INDUSTRY', ink: '#DCC9A9' },
};

export const PROJECTS = [
  {
    n: '01', t: 'ZEROLAG', c: ['#4E6851', '#DCC9A9'], s: 'Governed AI Workforce & Autonomous Sales Pipeline', sig: 'podium',
    b: '2nd Place Winner · Supervity Asia Hackathon 2026', r: 'Co-engineer, Team LEARNERS',
    tags: ['FastAPI', 'LangGraph', 'PostgreSQL', 'Python'], key: 'REQUEST', href: ASK('ZeroLag project file'),
  },
  {
    n: '02', t: 'PROOFPAY', c: ['#B83A2D', '#DCC9A9'], s: 'Delivery-linked B2B Escrow & Settlement Platform', sig: 'podium',
    b: '2nd Runner Up (Sui) & Top 6 (Gonka AI) · MUBA 2026', r: 'Team Chain Reaction',
    tags: ['Sui Move', 'Next.js', 'TypeScript', 'Gonka Router'], key: 'LIVE', href: 'https://proofpay-choong-zhuo-lins-projects.vercel.app/',
  },
  {
    n: '03', t: 'MONSUN BRIDGE', c: ['#DCC9A9', '#141311'], s: 'The monsoon is predictable. Now, so is the plan.', sig: 'podium',
    b: 'Top 5 Finalist & Consolation Prize · DOSM Datathon 2026', r: 'Dashboard and Product Lead, Team DATAVENGERS',
    tags: ['Python', 'Scikit-Learn', 'SciPy', 'Power BI'], key: 'LIVE', href: 'https://shenenleow10521.github.io/monsun-bridge/web.html',
  },
  {
    n: '04', t: 'BILAHUJAN', c: ['#35483A', '#DCC9A9'], s: 'Decentralised Swarm Intelligence for Flood First Response', sig: 'qualifier',
    b: 'V HACK 2026 QUALIFIER', r: 'Lead Software Engineer & AI Integrator',
    tags: ['React', 'TypeScript', 'Gemini 2.5 Flash', 'MCP Architecture'], key: 'LIVE', href: 'https://bilahujan-vhack.web.app/',
  },
  {
    n: '05', t: 'CATFISH DETECTOR AI', c: ['#C9B38E', '#141311'], s: 'Detecting Deception Through Mathematical Behavioral Intelligence', sig: 'academic',
    b: 'WIA1006 Machine Learning', r: 'Universiti Malaya',
    tags: ['Python', 'Scikit-Learn', 'SHAP', 'SMOTE'], key: 'REPO', href: 'https://github.com/HowardWoon/Catfish-Detector-ML-Models',
  },
  {
    n: '06', t: 'SLOTIFY', c: ['#8E2C22', '#DCC9A9'], s: 'Multi-Data Structure Architecture & Algorithmic Router', sig: 'academic',
    b: 'Java Spring Boot · Data Structures', r: 'Universiti Malaya',
    tags: ['Java 21', 'Spring Boot', 'Dijkstra', 'AVL BST'], key: 'REPO', href: 'https://github.com/HowardWoon/Slotify',
  },
  {
    n: '07', t: 'SENSOR X SENSEI', c: ['#E9DCC4', '#141311'], s: 'Automated Energy Management & Micro-Grid Telemetry', sig: 'qualifier',
    b: 'UM Technothon 2026 Finalist · IoT Energy Grid', r: 'UM Technothon 2026',
    tags: ['ESP32', 'C++', 'Next.js 15', 'MQTT'], key: 'REPO', href: 'https://github.com/HowardWoon/Sensor-X-Sensei---UM-Technothon-2026',
  },
];

export const STACK = [
  { label: 'LANGUAGES', sig: null, keys: ['Python', 'TypeScript', 'Java 21', 'C++', 'Sui Move'] },
  { label: 'AI / ML', sig: 'ai', keys: ['LangGraph', 'Gemini 2.5 Flash', 'MCP Architecture', 'Scikit-Learn', 'SHAP', 'SMOTE', 'Gonka Router'] },
  { label: 'BACKEND', sig: null, keys: ['FastAPI', 'Spring Boot', 'Flask', 'PostgreSQL', 'Firebase RTDB', 'HubSpot API'] },
  { label: 'FRONTEND', sig: null, keys: ['React', 'Next.js 15', 'Tailwind CSS', 'Power BI', 'Google Maps'] },
  { label: 'IOT', sig: null, keys: ['ESP32', 'MQTT'] },
];

export const EXPERIENCE = [
  { role: 'Part-Time Software Engineer, Operations and Automation', org: 'SAPU', when: 'PRESENT', sig: 'industry' },
  { role: 'Finance Lead & Executive Treasurer', org: 'Persatuan Komputer Universiti Malaya (PEKOM)', when: '2025 - PRESENT', sig: 'leadership',
    sub: ['MYTECH Career Fair 2026', 'UM Alphathon 2025', 'PEKOM CodeFest 2025', 'Mental Health Week & Share Your Love'] },
  { role: 'Assistant Finance Executive & Intern', org: 'KRAIBURG TPE Technology (M) Sdn Bhd', when: 'MAR 2024 - JUN 2024 · JUN 2025 - SEP 2025', sig: 'industry' },
  { role: 'Assistant Head of Subject (Computer Science)', org: 'KMNS PAL Leader Club', when: '2024', sig: 'leadership' },
];

export const HONOURS = [
  ['2nd', '2nd Place Winner - Sales Intelligence', 'Supervity AutoPilot Asia Hackathon 2026', 'August 2026', 'podium'],
  ['3rd', '2nd Runner Up (Payments & Stablecoins)', 'MUBA Blockchain Hackathon 2026', '2026', 'podium'],
  ['#1', '1st Place (Public Choice Award)', 'UM Game Jam 2026 (PEKOM)', 'April 2026', 'podium'],
  ['Top 5', 'Top 5 Finalist & Consolation Prize (Hadiah Sagu Hati)', 'DOSM Datathon 2026', 'October 2026', 'podium'],
  ['1st', 'Champion - Smart Water Utilities Track', 'Water Nexus Symposium 2026', '2026', 'podium'],
  ['4th', '4th Place - Agentic AI Challenge', 'Festival IDEA 2026', '2026', 'podium'],
  ['Prize', 'Consolation Prize - Innovation & Technopreneurship', 'UMSprouts 9.0', '2026', 'podium'],
  ['Top 15', 'Top 15 Finalist (Innovation Track)', 'UM Technothon 2026', 'May 2026', 'qualifier'],
  ['Qual', 'Case Study 3: First Responder of the Future', 'Varsity Hackathon (V Hack) 2026', '2026', 'qualifier'],
  ['4.00', "Dean's Honours List (4.00 CGPA)", 'Faculty of Computer Science & IT, Universiti Malaya', '2025 - 2026', 'academic'],
  ['4.00', 'Academic Excellence Award (4.00 CGPA)', 'Kolej Matrikulasi Negeri Sembilan', '2024', 'academic'],
  ['Gold', 'Gold Medalist (Emas)', 'Hari Inovasi PPAL 4.0 (Kebangsaan)', '2024', 'podium'],
  ['Gold', 'Gold Medalist (Emas)', 'Chemcreative-Innovation (Digital Learning)', '2024', 'podium'],
  ['Silver', 'Silver Medalist (Perak)', 'Simposium Peer Assisted Learning (PAL) KPM', '2024', 'podium'],
].map(([v, title, by, when, sig]) => ({ v, title, by, when, sig }));

export const CONTACT = [
  { label: 'PORTFOLIO', sub: 'ON REQUEST', href: ASK('Portfolio'), fill: '#B83A2D', ink: '#DCC9A9' },
  { label: 'RESUME', sub: 'ON REQUEST', href: ASK('Resume'), fill: '#DCC9A9', ink: '#141311' },
  { label: 'LINKEDIN', sub: 'DM ME', href: 'https://www.linkedin.com/in/howard-woon-hao-zhe-730b9337a/', fill: '#DCC9A9', ink: '#141311' },
  { label: 'EMAIL', sub: 'WRITE TO ME', href: 'mailto:howardwoonhz06@gmail.com', fill: '#DCC9A9', ink: '#141311' },
];

/** the achievements that run along the hero's ticker */
export const TICKER = [
  '2ND PLACE · SUPERVITY AUTOPILOT ASIA 2026',
  '3RD · MUBA BLOCKCHAIN 2026',
  'TOP 5 · DOSM DATATHON 2026',
  '4TH · FESTIVAL IDEA AGENTIC AI 2026',
  'CHAMPION · WATER NEXUS 2026',
  "4.00 CGPA · DEAN'S HONOURS LIST",
];
