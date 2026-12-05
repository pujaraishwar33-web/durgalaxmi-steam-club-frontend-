import type { LucideIcon } from 'lucide-react';
import {
  CalendarDays,
  Images,
  Users,
  Newspaper,
  FolderKanban,
  Video,
  MessageSquare,
  ImagePlus,
  Quote,
} from 'lucide-react';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'date'
  | 'datetime-local'
  | 'number'
  | 'checkbox'
  | 'file'
  | 'url'
  | 'email';

export interface FieldOption {
  label: string;
  value: string;
}

export interface AdminField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: FieldOption[];
  accept?: string;
  preview?: string;
  help?: string;
}

export interface AdminResource {
  key: string;
  title: string;
  singular: string;
  endpoint: string;
  icon: LucideIcon;
  description: string;
  readOnly?: boolean;
  columns: string[];
  fields: AdminField[];
}

const yesNo: FieldOption[] = [
  { label: 'Yes', value: 'true' },
  { label: 'No', value: 'false' },
];

export const adminResources: AdminResource[] = [
  {
    key: 'events',
    title: 'Events & Programs',
    singular: 'event',
    endpoint: '/api/admin/events/',
    icon: CalendarDays,
    description: 'Create events, update schedules, and publish club activities.',
    columns: ['title', 'category', 'event_date', 'location', 'active'],
    fields: [
      { name: 'title', label: 'Event title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'text', help: 'Leave blank to generate it from the title.' },
      { name: 'category', label: 'Category', type: 'select', required: true, options: ['Workshop', 'Competition', 'Hackathon', 'Science Fair', 'Seminar', 'Exhibition', 'Training', 'Robotics', 'AI', 'Coding', 'Engineering', 'Other'].map((value) => ({ label: value, value })) },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'event_date', label: 'Event date and time', type: 'datetime-local', required: true },
      { name: 'time', label: 'Display time', type: 'text', help: 'Example: 10:00 AM – 3:00 PM' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'poster', label: 'Poster image', type: 'file', accept: 'image/*', preview: 'poster_url' },
      { name: 'banner', label: 'Banner image', type: 'file', accept: 'image/*', preview: 'banner_url' },
      { name: 'video', label: 'Event video', type: 'file', accept: 'video/*', preview: 'video_url' },
      { name: 'featured', label: 'Featured event', type: 'checkbox' },
      { name: 'registration_open', label: 'Registration open', type: 'checkbox' },
      { name: 'registration_url', label: 'Registration URL', type: 'url' },
      { name: 'participants_count', label: 'Participants', type: 'number' },
      { name: 'achievements', label: 'Achievements', type: 'textarea' },
      { name: 'active', label: 'Visible on public website', type: 'checkbox' },
    ],
  },
  {
    key: 'gallery',
    title: 'Main Gallery',
    singular: 'photo',
    endpoint: '/api/admin/gallery/',
    icon: Images,
    description: 'Upload and organize photographs shown on the public gallery.',
    columns: ['title', 'category', 'uploaded_at'],
    fields: [
      { name: 'title', label: 'Photo title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'image', label: 'Image file', type: 'file', required: true, accept: 'image/*', preview: 'image_url' },
    ],
  },
  {
    key: 'team',
    title: 'Executive Team & Advisors',
    singular: 'team member',
    endpoint: '/api/admin/team/',
    icon: Users,
    description: 'Manage executive roles, advisory designations, biographies, and portraits.',
    columns: ['full_name', 'section', 'position', 'active'],
    fields: [
      { name: 'section', label: 'Section', type: 'select', required: true, options: [{ label: 'Executive Team', value: 'executive' }, { label: 'Advisory Committee', value: 'advisory' }] },
      { name: 'full_name', label: 'Full name', type: 'text', required: true },
      { name: 'position', label: 'Position (Executive Team)', type: 'text' },
      { name: 'designation', label: 'Designation (Advisory Committee)', type: 'text' },
      { name: 'photo', label: 'Profile photo', type: 'file', accept: 'image/*', preview: 'photo_url' },
      { name: 'introduction', label: 'Introduction', type: 'textarea' },
      { name: 'biography', label: 'Biography', type: 'textarea' },
      { name: 'facebook_url', label: 'Facebook URL', type: 'url' },
      { name: 'tiktok_url', label: 'TikTok URL', type: 'url' },
      { name: 'linkedin_url', label: 'LinkedIn URL', type: 'url' },
      { name: 'github_url', label: 'GitHub URL', type: 'url' },
      { name: 'instagram_url', label: 'Instagram URL', type: 'url' },
      { name: 'website_url', label: 'Website URL', type: 'url' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'active', label: 'Visible on public website', type: 'checkbox' },
    ],
  },
  {
    key: 'news',
    title: 'News & Notices',
    singular: 'article',
    endpoint: '/api/admin/news/',
    icon: Newspaper,
    description: 'Write announcements, publish achievements, and manage drafts.',
    columns: ['title', 'category', 'status', 'featured', 'published_at'],
    fields: [
      { name: 'title', label: 'Article title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'text', help: 'Leave blank to generate it from the title.' },
      { name: 'category', label: 'Category', type: 'select', required: true, options: ['Announcement', 'Achievement', 'Media Coverage', 'Competition', 'Workshop', 'Project', 'Other'].map((value) => ({ label: value, value })) },
      { name: 'summary', label: 'Short summary', type: 'textarea' },
      { name: 'content', label: 'Full article', type: 'textarea', required: true },
      { name: 'cover_image', label: 'Cover image', type: 'file', accept: 'image/*', preview: 'cover_image_url' },
      { name: 'image_alt', label: 'Image alternative text', type: 'text' },
      { name: 'source_name', label: 'Source / publisher', type: 'text' },
      { name: 'source_url', label: 'Source URL', type: 'url' },
      { name: 'status', label: 'Publishing status', type: 'select', required: true, options: [{ label: 'Draft', value: 'draft' }, { label: 'Published', value: 'published' }, { label: 'Archived', value: 'archived' }] },
      { name: 'featured', label: 'Featured article', type: 'checkbox' },
      { name: 'published_at', label: 'Publish date and time', type: 'datetime-local', required: true },
    ],
  },
  {
    key: 'projects',
    title: 'Student Projects',
    singular: 'project',
    endpoint: '/api/admin/projects/',
    icon: FolderKanban,
    description: 'Showcase student inventions, research, prototypes, and outcomes.',
    columns: ['title', 'category', 'stage', 'featured', 'active'],
    fields: [
      { name: 'title', label: 'Project title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'text', help: 'Leave blank to generate it from the title.' },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'summary', label: 'Short summary', type: 'text', required: true },
      { name: 'description', label: 'Full description', type: 'textarea' },
      { name: 'stage', label: 'Project stage', type: 'select', required: true, options: [{ label: 'New project', value: 'new' }, { label: 'In progress', value: 'in_progress' }, { label: 'Completed', value: 'completed' }] },
      { name: 'cover_image', label: 'Cover image', type: 'file', accept: 'image/*', preview: 'cover_image_url' },
      { name: 'video', label: 'Project video', type: 'file', accept: 'video/*', preview: 'video_url' },
      { name: 'technologies', label: 'Technologies (comma-separated)', type: 'text' },
      { name: 'team_members', label: 'Team members (comma-separated)', type: 'text' },
      { name: 'project_lead', label: 'Project lead', type: 'text' },
      { name: 'outcome', label: 'Outcome', type: 'textarea' },
      { name: 'start_date', label: 'Start date', type: 'date' },
      { name: 'completion_date', label: 'Completion date', type: 'date' },
      { name: 'demo_url', label: 'Demo URL', type: 'url' },
      { name: 'source_code_url', label: 'Source code URL', type: 'url' },
      { name: 'featured', label: 'Featured project', type: 'checkbox' },
      { name: 'active', label: 'Visible on public website', type: 'checkbox' },
      { name: 'display_order', label: 'Display order', type: 'number' },
    ],
  },
  {
    key: 'homepage-videos',
    title: 'Homepage Videos',
    singular: 'homepage video',
    endpoint: '/api/admin/homepage-videos/',
    icon: Video,
    description: 'Control the hero background video and featured video slides.',
    columns: ['title', 'placement', 'display_order', 'active'],
    fields: [
      { name: 'title', label: 'Video title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'placement', label: 'Placement', type: 'select', required: true, options: [{ label: 'Homepage background video', value: 'hero' }, { label: 'Featured video slide', value: 'featured' }] },
      { name: 'video', label: 'Video file', type: 'file', required: true, accept: 'video/*', preview: 'video_url' },
      { name: 'poster_image', label: 'Poster image', type: 'file', accept: 'image/*', preview: 'poster_image_url' },
      { name: 'button_text', label: 'Button text', type: 'text' },
      { name: 'button_url', label: 'Button URL', type: 'url' },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'active', label: 'Active', type: 'checkbox' },
    ],
  },
  {
    key: 'event-gallery',
    title: 'Event Gallery Images',
    singular: 'event gallery image',
    endpoint: '/api/admin/event-gallery/',
    icon: ImagePlus,
    description: 'Attach photographs to an existing event using its event ID.',
    columns: ['event', 'alt', 'created_at'],
    fields: [
      { name: 'event', label: 'Event ID', type: 'number', required: true, help: 'Open Events & Programs to find the event ID.' },
      { name: 'image', label: 'Image file', type: 'file', required: true, accept: 'image/*', preview: 'image_url' },
      { name: 'alt', label: 'Alternative text', type: 'text' },
    ],
  },
  {
    key: 'testimonials',
    title: 'Testimonials',
    singular: 'testimonial',
    endpoint: '/api/admin/testimonials/',
    icon: Quote,
    description: 'Manage feedback and testimonials shown with club events.',
    columns: ['name', 'role', 'event', 'active'],
    fields: [
      { name: 'event', label: 'Event ID (optional)', type: 'number' },
      { name: 'name', label: 'Person name', type: 'text', required: true },
      { name: 'role', label: 'Role or designation', type: 'text' },
      { name: 'comment', label: 'Testimonial', type: 'textarea', required: true },
      { name: 'avatar', label: 'Avatar image', type: 'file', accept: 'image/*', preview: 'avatar_url' },
      { name: 'active', label: 'Active', type: 'checkbox' },
    ],
  },
  {
    key: 'project-images',
    title: 'Project Images',
    singular: 'project image',
    endpoint: '/api/admin/project-images/',
    icon: ImagePlus,
    description: 'Add gallery images to a project using its project ID.',
    columns: ['project', 'caption', 'display_order', 'uploaded_at'],
    fields: [
      { name: 'project', label: 'Project ID', type: 'number', required: true, help: 'Open Student Projects to find the project ID.' },
      { name: 'image', label: 'Image file', type: 'file', required: true, accept: 'image/*' },
      { name: 'caption', label: 'Caption', type: 'text' },
      { name: 'alt_text', label: 'Alternative text', type: 'text' },
      { name: 'display_order', label: 'Display order', type: 'number' },
    ],
  },
  {
    key: 'messages',
    title: 'Contact Messages',
    singular: 'message',
    endpoint: '/api/admin/messages/',
    icon: MessageSquare,
    description: 'Review messages submitted through the public contact form.',
    readOnly: true,
    columns: ['name', 'email', 'subject', 'created_at'],
    fields: [],
  },
];

export const findAdminResource = (key: string): AdminResource | undefined =>
  adminResources.find((resource) => resource.key === key);
