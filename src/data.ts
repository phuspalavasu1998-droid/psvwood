import type { ArchiveItem, Profile } from './types'

export const starterProfile: Profile = {
  name: 'PSVWOOD',
  tagline: 'My Life. My Work. My Ideas. My Legacy.',
  bio: 'A personal space to document my journey, showcase the things I build, preserve meaningful achievements, and collect ideas for what comes next.',
  location: 'India',
  email: '',
  website: ''
}

export const starterItems: ArchiveItem[] = [
  { id: 'sample-1', title: 'My personal digital archive', type: 'Project', description: 'The home for my projects, milestones, ideas, learning notes and experiences. This is a sample entry — replace it with your own work.', date: '2026-12-08', tags: ['Personal', 'Digital Archive'], visibility: 'Public', status: 'Published' },
  { id: 'sample-2', title: 'Build a lifelong learning habit', type: 'Idea', description: 'Capture useful lessons, experiments and ideas as they happen instead of letting them disappear into scattered notes.', date: '2026-12-08', tags: ['Ideas', 'Learning'], visibility: 'Public', status: 'Published' },
  { id: 'sample-3', title: 'A milestone worth remembering', type: 'Achievement', description: 'Add certificates, awards, completed goals and meaningful personal milestones here.', date: '2026-12-08', tags: ['Milestone'], visibility: 'Private', status: 'Draft' }
]