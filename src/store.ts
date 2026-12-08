import { starterItems, starterProfile } from './data'
import type { ArchiveItem, Profile } from './types'

const ITEMS_KEY = 'psvwood_items_v1'
const PROFILE_KEY = 'psvwood_profile_v1'
const AUTH_KEY = 'psvwood_demo_auth_v1'

export function getItems(): ArchiveItem[] {
  try {
    const raw = localStorage.getItem(ITEMS_KEY)
    return raw ? JSON.parse(raw) as ArchiveItem[] : starterItems
  } catch { return starterItems }
}
export function saveItems(items: ArchiveItem[]) { localStorage.setItem(ITEMS_KEY, JSON.stringify(items)) }
export function getProfile(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    return raw ? { ...starterProfile, ...JSON.parse(raw) } : starterProfile
  } catch { return starterProfile }
}
export function saveProfile(profile: Profile) { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)) }
export function isDemoLoggedIn() { return localStorage.getItem(AUTH_KEY) === 'yes' }
export function setDemoLoggedIn(value: boolean) {
  if (value) localStorage.setItem(AUTH_KEY, 'yes')
  else localStorage.removeItem(AUTH_KEY)
}
export function resetDemoData() {
  localStorage.removeItem(ITEMS_KEY)
  localStorage.removeItem(PROFILE_KEY)
  localStorage.removeItem(AUTH_KEY)
}