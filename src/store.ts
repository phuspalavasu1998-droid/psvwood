
import { starterItems, starterProfile } from './data'
import type { ArchiveItem, Profile } from './types'

const ITEMS_KEY = 'psvwood_items_v1'
const PROFILE_KEY = 'psvwood_profile_v1'

export function getItems(): ArchiveItem[] {
  try {
    const stored = localStorage.getItem(ITEMS_KEY)

    if (!stored) {
      return starterItems
    }

    return JSON.parse(stored) as ArchiveItem[]
  } catch (error) {
    console.error('Failed to load archive items:', error)
    return starterItems
  }
}

export function saveItems(items: ArchiveItem[]): void {
  try {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items))
  } catch (error) {
    console.error('Failed to save archive items:', error)
    throw new Error('Unable to save archive items in this browser.')
  }
}

export function getProfile(): Profile {
  try {
    const stored = localStorage.getItem(PROFILE_KEY)

    if (!stored) {
      return starterProfile
    }

    return JSON.parse(stored) as Profile
  } catch (error) {
    console.error('Failed to load profile:', error)
    return starterProfile
  }
}

export function saveProfile(profile: Profile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch (error) {
    console.error('Failed to save profile:', error)
    throw new Error('Unable to save profile in this browser.')
  }
}

export function resetDemoData(): void {
  localStorage.removeItem(ITEMS_KEY)
  localStorage.removeItem(PROFILE_KEY)
}
