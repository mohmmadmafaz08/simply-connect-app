export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'mentor';
  avatar: string;
  bio: string;
  skills: string[];
  interests: string[];
  branch: string;
  year: number;
  compatibility?: number;
  badges: string[];
  banner?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  members: string[];
  owner?: string;
  status: 'ongoing' | 'completed' | 'idea';
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  date: string;
  location: string;
  type: 'hackathon' | 'workshop' | 'seminar' | 'meetup' | 'conference';
  organizer?: string;
  capacity?: number;
  registeredCount?: number;
  tags?: string[];
  image?: string;
}

export interface MicroTask {
  id: string;
  title: string;
  description: string;
  author: string;
  skillsRequired: string[];
  reward: string;
  createdAt: string;
}

export interface Feedback {
  id: string;
  fromUser: { id: string; name: string; avatar: string } | null;
  event: { id: string; title: string; type: string } | null;
  rating: number;
  skillRatings: Record<string, number>;
  comment: string;
  createdAt: string;
}

export interface FeedbackSummary {
  averageRating: number;
  totalReviews: number;
  skillAverages: Record<string, number>;
}

export interface EventPerformance {
  id: string;
  userId: string;
  eventId: string;
  eventName: string;
  eventType: 'hackathon' | 'workshop' | 'seminar' | 'meetup' | 'conference' | 'competition';
  participationRole: string;
  performanceScore: number;
  skillsDemonstrated: string[];
  date: string;
  feedback?: string;
  teamRating?: number;
  leadershipScore?: number;
  technicalScore?: number;
  communicationScore?: number;
}

export const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Alex Johnson',
    email: 'alex@example.edu',
    role: 'student',
    avatar: 'https://picsum.photos/seed/alex/200',
    bio: 'Full-stack developer passionate about AI and sustainability.',
    skills: ['React', 'Node.js', 'Python', 'TensorFlow'],
    interests: ['Green Tech', 'Machine Learning', 'Open Source'],
    branch: 'Computer Science',
    year: 3,
    compatibility: 95,
    badges: ['Hackathon Pro', 'Top Contributor']
  },
  {
    id: '2',
    name: 'Sarah Chen',
    email: 'sarah@example.edu',
    role: 'student',
    avatar: 'https://picsum.photos/seed/sarah/200',
    bio: 'UI/UX Designer with a love for clean aesthetics and user-centric design.',
    skills: ['Figma', 'Adobe XD', 'CSS', 'Tailwind'],
    interests: ['Design Systems', 'Accessibility', 'Web3'],
    branch: 'Information Technology',
    year: 2,
    compatibility: 88,
    badges: ['Design Guru']
  },
  {
    id: '3',
    name: 'Dr. Robert Miller',
    email: 'robert@example.edu',
    role: 'mentor',
    avatar: 'https://picsum.photos/seed/robert/200',
    bio: 'Professor of Data Science with 15 years of industry experience.',
    skills: ['Data Analysis', 'R', 'Statistics', 'Leadership'],
    interests: ['Big Data', 'Ethics in AI'],
    branch: 'Data Science',
    year: 0,
    badges: ['Expert Mentor']
  },
  {
    id: '4',
    name: 'Priya Sharma',
    email: 'priya@example.edu',
    role: 'student',
    avatar: 'https://picsum.photos/seed/priya/200',
    bio: 'Backend enthusiast and competitive programmer.',
    skills: ['C++', 'Java', 'SQL', 'Docker'],
    interests: ['Distributed Systems', 'Cloud Computing'],
    branch: 'Computer Science',
    year: 4,
    compatibility: 82,
    badges: ['Code Master']
  },
  {
    id: '5',
    name: 'Dr. Arjun Reddy',
    email: 'arjun@newhorizon.edu',
    role: 'mentor',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
    bio: 'Associate Professor at New Horizon College of Engineering. Decades of experience in Data Structures and Algorithms.',
    skills: ['Algorithms', 'C++', 'Java', 'Mentorship'],
    interests: ['Competitive Programming', 'Graph Theory'],
    branch: 'Computer Science',
    year: 0,
    badges: ['NHCE Faculty']
  },
  {
    id: '6',
    name: 'Prof. Neha Gupta',
    email: 'neha@newhorizon.edu',
    role: 'mentor',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop',
    bio: 'HOD of Information Technology at New Horizon College of Engineering. Passionate about guiding young minds.',
    skills: ['Blockchain', 'Cybersecurity', 'Leadership'],
    interests: ['Cryptography', 'Web3'],
    branch: 'Information Technology',
    year: 0,
    badges: ['NHCE Faculty', 'Top Mentor']
  },
  {
    id: '7',
    name: 'Dr. Rajesh Kumar',
    email: 'rajesh@newhorizon.edu',
    role: 'mentor',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop',
    bio: 'Senior Lecturer at New Horizon College of Engineering. IoT and Embedded Systems expert.',
    skills: ['IoT', 'Arduino', 'Raspberry Pi', 'Python'],
    interests: ['Hardware', 'Robotics'],
    branch: 'Electronics',
    year: 0,
    badges: ['NHCE Faculty']
  },
  {
    id: '8',
    name: 'Prof. Anjali Desai',
    email: 'anjali@newhorizon.edu',
    role: 'mentor',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop',
    bio: 'Assistant Professor at New Horizon College of Engineering. Focuses on AI and Machine Learning.',
    skills: ['Machine Learning', 'TensorFlow', 'Python'],
    interests: ['Computer Vision', 'NLP'],
    branch: 'Computer Science',
    year: 0,
    badges: ['NHCE Faculty']
  },
  {
    id: '9',
    name: 'Rahul Sharma',
    email: 'rahul.s@example.edu',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1544168190-79c154273140?w=200&h=200&fit=crop',
    bio: 'Pre-final year student exploring mobile app development and cross-platform frameworks.',
    skills: ['Flutter', 'Dart', 'Firebase'],
    interests: ['Mobile Dev', 'Open Source'],
    branch: 'Information Science',
    year: 3,
    compatibility: 91,
    badges: ['App Builder']
  },
  {
    id: '10',
    name: 'Aditi Verma',
    email: 'aditi.v@example.edu',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
    bio: 'Aspiring Full Stack Engineer. I love building scalable backend architectures.',
    skills: ['Node.js', 'Express', 'MongoDB', 'AWS'],
    interests: ['Cloud Architecture', 'Backend Dev'],
    branch: 'Computer Science',
    year: 4,
    compatibility: 85,
    badges: ['Cloud Expert']
  },
  {
    id: '11',
    name: 'Vikram Singh',
    email: 'vikram.s@example.edu',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop',
    bio: 'Frontend wizard. I make things look pretty and run fast.',
    skills: ['React', 'Next.js', 'Tailwind', 'Framer Motion'],
    interests: ['UI/UX', 'Web Animation'],
    branch: 'Information Technology',
    year: 2,
    compatibility: 89,
    badges: ['UI Maestro']
  }
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'EcoTrack App',
    description: 'A mobile app to track personal carbon footprint using real-time data.',
    tags: ['Mobile', 'Sustainability', 'React Native'],
    members: ['1', '2'],
    status: 'ongoing'
  },
  {
    id: 'p2',
    title: 'Campus Marketplace',
    description: 'A peer-to-peer marketplace for students to buy and sell textbooks.',
    tags: ['Web', 'E-commerce', 'Firebase'],
    members: ['4'],
    status: 'idea'
  }
];

export const MOCK_EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'Spring Hackathon 2026',
    date: '2026-03-15',
    location: 'Main Hall',
    type: 'hackathon'
  },
  {
    id: 'e2',
    title: 'AI Ethics Workshop',
    date: '2026-03-20',
    location: 'Online',
    type: 'workshop'
  }
];

export const MOCK_TASKS: MicroTask[] = [
  {
    id: 't1',
    title: 'Need help with CSS Grid',
    description: 'I am struggling with a complex layout for my portfolio.',
    author: 'Sarah Chen',
    skillsRequired: ['CSS', 'HTML'],
    reward: 'Coffee / Shoutout',
    createdAt: '2026-02-25'
  },
  {
    id: 't2',
    title: 'Python Script Debugging',
    description: 'My data processing script is throwing a memory error.',
    author: 'Alex Johnson',
    skillsRequired: ['Python', 'Debugging'],
    reward: 'Peer Review',
    createdAt: '2026-02-26'
  }
];

export const MOCK_EVENT_PERFORMANCE: EventPerformance[] = [
  {
    id: 'ep1',
    userId: '1',
    eventId: 'e1',
    eventName: 'Spring Hackathon 2026',
    eventType: 'hackathon',
    participationRole: 'Team Lead',
    performanceScore: 85,
    skillsDemonstrated: ['React', 'Node.js', 'Leadership', 'Problem Solving'],
    date: '2026-03-15',
    feedback: 'Excellent leadership skills and technical implementation',
    teamRating: 90,
    leadershipScore: 88,
    technicalScore: 82,
    communicationScore: 85
  },
  {
    id: 'ep2',
    userId: '1',
    eventId: 'e2',
    eventName: 'AI Ethics Workshop',
    eventType: 'workshop',
    participationRole: 'Participant',
    performanceScore: 92,
    skillsDemonstrated: ['Machine Learning', 'Critical Thinking', 'Communication'],
    date: '2026-03-20',
    feedback: 'Active participation and insightful contributions',
    teamRating: 94,
    leadershipScore: 75,
    technicalScore: 95,
    communicationScore: 90
  },
  {
    id: 'ep3',
    userId: '1',
    eventId: 'e3',
    eventName: 'Web Development Challenge',
    eventType: 'competition',
    participationRole: 'Frontend Developer',
    performanceScore: 78,
    skillsDemonstrated: ['React', 'CSS', 'UI/UX Design', 'TypeScript'],
    date: '2026-02-28',
    feedback: 'Good design implementation, needs optimization work',
    teamRating: 80,
    leadershipScore: 70,
    technicalScore: 75,
    communicationScore: 82
  }
];
