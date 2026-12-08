export type ContentType = 'Project' | 'Achievement' | 'Idea' | 'Learning' | 'Interest' | 'Experience' | 'Journal'
export type Visibility = 'Public' | 'Private' | 'Unlisted'
export type ContentStatus = 'Published' | 'Draft' | 'Archived'

export interface ArchiveItem {
  id: string
  title: string
  type: ContentType
  description: string
  date: string
  tags: string[]
  visibility: Visibility
  status: ContentStatus
  link?: string
  fileName?: string
  fileData?: string
}

export interface Profile {
  name: string
  tagline: string
  bio: string
  location: string
  email: string
  website: string
}