const SITE_BASE_URL = import.meta.env.BASE_URL;

export const CLUB_LOGO_URL = `${SITE_BASE_URL}assets/aistudio/image_bf7b664a.png`;

export const EDITORIAL_IMAGES = {
  heroCampus: `${SITE_BASE_URL}src/assets/images/hero_steam_campus_1796392154450.jpg`,
  aboutWorkshop: `${SITE_BASE_URL}src/assets/images/about_editorial_workshop_1796392156604.jpg`,
  steamStillLife: `${SITE_BASE_URL}src/assets/images/steam_arts_mathematics_1796392154816.jpg`,
  roboticsLab: `${SITE_BASE_URL}src/assets/images/robotics_engineering_lab_1796392156024.jpg`,
  innovationHall: `${SITE_BASE_URL}src/assets/images/campus_innovation_hall_1796392156834.jpg`,
} as const;

export interface SteamPillar {
  letter: 'S' | 'T' | 'E' | 'A' | 'M';
  title: string;
  line: string;
  accent: string;
  image: string;
  alt: string;
}

export const STEAM_PILLARS: SteamPillar[] = [
  {
    letter: 'S',
    title: 'Science',
    line: 'Observation, experiment, and evidence.',
    accent: '#2563EB',
    image: EDITORIAL_IMAGES.heroCampus,
    alt: 'Students conducting optical and robotics experiments in the campus lab',
  },
  {
    letter: 'T',
    title: 'Technology',
    line: 'Software, embedded hardware, and computing.',
    accent: '#E5B34B',
    image: EDITORIAL_IMAGES.aboutWorkshop,
    alt: 'Students testing microcontroller sensors and data waveforms',
  },
  {
    letter: 'E',
    title: 'Engineering',
    line: 'Prototyping mechanisms built to work.',
    accent: '#142B45',
    image: EDITORIAL_IMAGES.roboticsLab,
    alt: 'Student robotics arm prototype and diagnostic oscilloscope',
  },
  {
    letter: 'A',
    title: 'Arts',
    line: 'Human-centered design and visual clarity.',
    accent: '#7C3AED',
    image: EDITORIAL_IMAGES.innovationHall,
    alt: 'Students presenting structural models in a sunlit exhibition hall',
  },
  {
    letter: 'M',
    title: 'Mathematics',
    line: 'Pattern, geometry, and quantitative rigor.',
    accent: '#059669',
    image: EDITORIAL_IMAGES.steamStillLife,
    alt: 'Geometric polyhedra, drafting compass, prism, and circuit board',
  },
];

export const SITE_INFO = {
  clubName: 'Durgalaxmi STEAM Club',
  institution: 'Durga Laxmi Model Secondary School',
  location: 'Godawari Municipality-02, Attariya, Kailali',
  estdDate: 'Estd. 2083/03/10 B.S.',
  email: 'contact@durgalaxmisteam.org',
  githubUrl: 'https://github.com/pujaraishwar33-web',
};

export const ABOUT_CONTENT = {
  headline: 'Where curiosity becomes craft.',
  intro:
    'Durgalaxmi STEAM Club unites students at Durga Laxmi Model Secondary School to explore Science, Technology, Engineering, Arts, and Mathematics through real experimentation.',
  vision:
    'Independent thinkers equipped with scientific rigor, engineering discipline, and creative clarity.',
  mission:
    'Hands-on workshops, open collaboration, and student-led innovation across every STEAM discipline.',
};
