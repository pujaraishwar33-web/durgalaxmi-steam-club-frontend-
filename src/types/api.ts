export interface EventGalleryItem {
  id: number;
  image: string;
  image_url: string | null;
  alt: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  comment: string;
  avatar?: string | null;
  avatar_url: string | null;
}

export type EventCategory =
  | 'Workshop'
  | 'Competition'
  | 'Hackathon'
  | 'Science Fair'
  | 'Seminar'
  | 'Exhibition'
  | 'Training'
  | 'Robotics'
  | 'AI'
  | 'Coding'
  | 'Engineering'
  | 'Other';

export interface EventItem {
  id: number;
  slug: string;
  title: string;
  category: EventCategory | string;
  description: string;
  event_date: string;
  time: string;
  location: string;
  poster?: string | null;
  poster_url: string | null;
  banner?: string | null;
  banner_url: string | null;
  video?: string | null;
  video_url: string | null;
  featured: boolean;
  registration_open: boolean;
  registration_url: string | null;
  participants_count: number;
  achievements: string | null;
  is_past: boolean;
  gallery: EventGalleryItem[];
  testimonials: Testimonial[];
  active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  description: string;
  category: string;
  image: string | null;
  uploaded_at: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse extends ContactPayload {
  id: number;
  created_at: string;
}

export type FieldErrors = Record<string, string[]>;


export interface NewsArticle {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  cover_image_url: string | null;
  image_alt: string;
  source_name: string;
  source_url: string;
  featured: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}


export interface HomePageVideo {
  id: number;
  title: string;
  description: string;
  placement: 'hero' | 'featured';
  video_url: string | null;
  poster_image_url: string | null;
  button_text: string;
  button_url: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type ProjectStage = 'new' | 'in_progress' | 'completed';

export interface ProjectImage {
  id: number;
  image_url: string | null;
  caption: string;
  alt_text: string;
  display_order: number;
  uploaded_at: string;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  stage: ProjectStage;
  cover_image_url: string | null;
  video_url: string | null;
  technologies: string;
  team_members: string;
  project_lead: string;
  outcome: string;
  start_date: string | null;
  completion_date: string | null;
  demo_url: string;
  source_code_url: string;
  featured: boolean;
  images: ProjectImage[];
  display_order: number;
  created_at: string;
  updated_at: string;
}
