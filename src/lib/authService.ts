import { supabase } from './supabaseClient'

export async function adminLogin(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error

  if (!data.user) {
    throw new Error('Login failed. Please try again.')
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, display_name')
    .eq('id', data.user.id)
    .maybeSingle()

  if (profileError || !profile) {
    await supabase.auth.signOut()
    throw new Error('This account is not authorized for PSVWOOD Admin.')
  }

  return { user: data.user, profile }
}

export async function adminLogout() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}