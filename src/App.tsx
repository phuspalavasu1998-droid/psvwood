
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  Archive, ArrowDownRight, ArrowRight, Award, BookOpen,
  BriefcaseBusiness, Check, Code2, Compass, ExternalLink,
  FileText, FolderKanban, Globe2, Heart, Lightbulb,
  LockKeyhole, LogOut, Menu, Plus, Search, Settings2,
  ShieldCheck, Sparkles, Trash2, UploadCloud, X
} from 'lucide-react'

import type {
  ArchiveItem,
  ContentType,
  Profile,
  Visibility,
  ContentStatus
} from './types'

import {
  getItems,
  saveItems,
  getProfile,
  saveProfile
} from './store'

import { supabase } from './lib/supabaseClient'
import { adminLogin, adminLogout } from './lib/authService'

const types: ContentType[] = [
  'Project',
  'Achievement',
  'Idea',
  'Learning',
  'Interest',
  'Experience',
  'Journal'
]

const icons: Record<ContentType, typeof FolderKanban> = {
  Project: FolderKanban,
  Achievement: Award,
  Idea: Lightbulb,
  Learning: BookOpen,
  Interest: Heart,
  Experience: BriefcaseBusiness,
  Journal: FileText
}

const dateLabel = (value: string) =>
  value
    ? new Date(value + 'T00:00:00').toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : 'No date'

export default function App() {
  const [items, setItems] = useState<ArchiveItem[]>(getItems)
  const [profile, setProfile] = useState<Profile>(getProfile)

  // Supabase authentication state
  const [loggedIn, setLoggedIn] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Application state
  const [admin, setAdmin] = useState(
    window.location.pathname.startsWith('/admin')
  )
  const [activeType, setActiveType] = useState('All')
  const [query, setQuery] = useState('')
  const [showLogin, setShowLogin] = useState(false)
  const [showEditor, setShowEditor] = useState(false)
  const [editing, setEditing] = useState<ArchiveItem | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [toast, setToast] = useState('')
  const [profileEditor, setProfileEditor] = useState(false)

  // Restore and validate the Supabase session.
  useEffect(() => {
    let mounted = true

    const checkSession = async () => {
      try {
        const {
          data: { session },
          error
        } = await supabase.auth.getSession()

        if (error) throw error

        if (!session) {
          if (mounted) setLoggedIn(false)
          return
        }

        // A valid Supabase session alone is not enough.
        // The user must also have an admin profile.
        const { data: adminProfile, error: profileError } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', session.user.id)
          .maybeSingle()

        if (profileError || !adminProfile) {
          await supabase.auth.signOut()
          if (mounted) setLoggedIn(false)
          return
        }

        if (mounted) setLoggedIn(true)
      } catch (error) {
        console.error('Session check failed:', error)

        if (mounted) setLoggedIn(false)
      } finally {
        if (mounted) setAuthLoading(false)
      }
    }

    void checkSession()

    // Listen for logout events.
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event) => {
      if (!mounted) return

      if (event === 'SIGNED_OUT') {
        setLoggedIn(false)
      }
    })

    // Keep the UI route synchronized with browser Back/Forward.
    const handlePopState = () => {
      if (!mounted) return
      setAdmin(window.location.pathname.startsWith('/admin'))
      setActiveType('All')
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      mounted = false
      subscription.unsubscribe()
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  const updateItems = (next: ArchiveItem[]) => {
    setItems(next)
    saveItems(next)
  }

  const publicItems = items.filter(
    item => item.status === 'Published' && item.visibility === 'Public'
  )

  const visibleItems = useMemo(() => {
    const base = admin ? items : publicItems

    return base.filter(item =>
      (activeType === 'All' || item.type === activeType) &&
      (
        item.title +
        ' ' +
        item.description +
        ' ' +
        item.tags.join(' ')
      )
        .toLowerCase()
        .includes(query.toLowerCase())
    )
  }, [items, admin, activeType, query])

  const goAdmin = () => {
    window.history.pushState({}, '', '/admin')
    setAdmin(true)
    setActiveType('All')
    setMobileMenu(false)
    window.scrollTo(0, 0)
  }

  const goHome = () => {
    window.history.pushState({}, '', '/')
    setAdmin(false)
    setActiveType('All')
    setMobileMenu(false)
    window.scrollTo(0, 0)
  }

  // Supabase email/password login.
  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!loginEmail.trim() || !loginPassword) {
      notify('Please enter your admin email and password.')
      return
    }

    try {
      const result = await adminLogin(
        loginEmail.trim(),
        loginPassword
      )

      setLoggedIn(true)
      setShowLogin(false)
      setLoginEmail('')
      setLoginPassword('')

      goAdmin()

      notify(`Welcome, ${result.profile.display_name}`)
    } catch (error) {
      console.error('Admin login failed:', error)

      const message =
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.'

      notify(message)
    }
  }

  // Supabase logout.
  const logout = async () => {
    try {
      await adminLogout()

      setLoggedIn(false)
      setLoginEmail('')
      setLoginPassword('')
      setShowLogin(false)

      goHome()

      notify('Successfully logged out.')
    } catch (error) {
      console.error('Logout failed:', error)

      notify(
        error instanceof Error
          ? error.message
          : 'Logout failed. Please try again.'
      )
    }
  }

  const saveEntry = (entry: ArchiveItem) => {
    const next = editing
      ? items.map(item => item.id === entry.id ? entry : item)
      : [entry, ...items]

    updateItems(next)
    setShowEditor(false)
    setEditing(null)
    notify('Entry saved on this device.')
  }

  const deleteEntry = (id: string) => {
    if (!window.confirm('Delete this entry from this browser?')) return

    updateItems(items.filter(item => item.id !== id))
    notify('Entry deleted.')
  }

  const editProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const data = new FormData(e.currentTarget)

    const next = {
      name: String(data.get('name')),
      tagline: String(data.get('tagline')),
      bio: String(data.get('bio')),
      location: String(data.get('location')),
      email: String(data.get('email')),
      website: String(data.get('website'))
    }

    setProfile(next)
    saveProfile(next)
    setProfileEditor(false)
    notify('Profile saved on this device.')
  }

  const openNew = () => {
    setEditing(null)
    setShowEditor(true)
  }

  const openEdit = (item: ArchiveItem) => {
    setEditing(item)
    setShowEditor(true)
  }

  // Prevent displaying the admin page before session validation.
  if (authLoading) {
    return (
      <div className="app-shell">
        <main className="login-wrap">
          <div className="login-card">
            <div className="login-icon">
              <LockKeyhole />
            </div>
            <div className="eyebrow">PSVWOOD SECURITY</div>
            <h1>Loading PSVWOOD...</h1>
            <p>Checking your secure admin session.</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button
          className="brand"
          onClick={goHome}
          aria-label="PSVWOOD home"
        >
          <span className="brand-mark">P</span>
          <span>
            PSV<span className="brand-light">WOOD</span>
          </span>
        </button>

        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <button onClick={goHome}>Home</button>
          <a href="#archive" onClick={() => setMobileMenu(false)}>
            Archive
          </a>
          <a href="#about" onClick={() => setMobileMenu(false)}>
            About
          </a>
        </nav>

        <div className="top-actions">
          {admin && loggedIn ? (
            <button
              className="btn btn-outline btn-small"
              onClick={goHome}
            >
              <Globe2 size={15} />
              Public view
            </button>
          ) : (
            <button
              className="btn btn-outline btn-small"
              onClick={() => loggedIn ? goAdmin() : setShowLogin(true)}
            >
              <LockKeyhole size={15} />
              Owner login
            </button>
          )}

          <button
            className="icon-btn mobile-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            <Menu />
          </button>
        </div>
      </header>

      {admin ? (
        loggedIn ? (
          <main className="admin-layout">
            <aside className="admin-sidebar">
              <div className="admin-user">
                <div className="avatar">
                  {profile.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <strong>{profile.name}</strong>
                  <small>Secure admin workspace</small>
                </div>
              </div>

              <div className="side-label">WORKSPACE</div>

              <button className="side-link active">
                <Archive size={17} />
                Overview
              </button>

              <button
                className="side-link"
                onClick={() => {
                  setActiveType('All')
                  document.getElementById('manager')?.scrollIntoView({
                    behavior: 'smooth'
                  })
                }}
              >
                <FolderKanban size={17} />
                All content
              </button>

              {types.map(type => {
                const Icon = icons[type]

                return (
                  <button
                    key={type}
                    className="side-link"
                    onClick={() => {
                      setActiveType(type)
                      document.getElementById('manager')?.scrollIntoView({
                        behavior: 'smooth'
                      })
                    }}
                  >
                    <Icon size={17} />
                    {type}s
                  </button>
                )
              })}

              <div className="side-spacer" />

              <button
                className="side-link"
                onClick={() => setProfileEditor(true)}
              >
                <Settings2 size={17} />
                Profile settings
              </button>

              <button className="side-link" onClick={logout}>
                <LogOut size={17} />
                Sign out
              </button>
            </aside>

            <section className="admin-main">
              <div className="admin-heading">
                <div>
                  <div className="eyebrow">YOUR PRIVATE WORKSPACE</div>
                  <h1>Good to see you.</h1>
                  <p>
                    Manage the things that make up your digital world.
                  </p>
                </div>

                <button className="btn btn-primary" onClick={openNew}>
                  <Plus size={17} />
                  Add new entry
                </button>
              </div>

              <div className="notice">
                <ShieldCheck size={18} />
                <div>
                  <strong>Supabase authentication enabled</strong>
                  <span>
                    Your admin login uses Supabase. Archive entries and
                    profile edits are still stored only in this browser
                    until we connect the content database and Storage.
                    Do not use this local storage for sensitive files.
                  </span>
                </div>
              </div>

              <div className="stats-grid">
                <Stat
                  icon={<Archive />}
                  label="Total entries"
                  value={items.length}
                />
                <Stat
                  icon={<Globe2 />}
                  label="Public entries"
                  value={publicItems.length}
                />
                <Stat
                  icon={<FileText />}
                  label="Drafts"
                  value={items.filter(item => item.status === 'Draft').length}
                />
                <Stat
                  icon={<Sparkles />}
                  label="Categories"
                  value={new Set(items.map(item => item.type)).size}
                />
              </div>

              <div className="panel" id="manager">
                <div className="panel-heading">
                  <div>
                    <h2>Content manager</h2>
                    <p>Create and organize your archive.</p>
                  </div>

                  <button
                    className="btn btn-primary btn-small"
                    onClick={openNew}
                  >
                    <Plus size={15} />
                    New entry
                  </button>
                </div>

                <FilterBar
                  activeType={activeType}
                  setActiveType={setActiveType}
                  query={query}
                  setQuery={setQuery}
                />

                <div className="manage-list">
                  {visibleItems.map(item => (
                    <div className="manage-row" key={item.id}>
                      <div className="item-icon">
                        <ItemIcon type={item.type} />
                      </div>

                      <div className="manage-info">
                        <strong>{item.title}</strong>
                        <small>
                          {item.type} · {dateLabel(item.date)}
                        </small>
                      </div>

                      <span className={'pill ' + item.status.toLowerCase()}>
                        {item.status}
                      </span>

                      <span className={'pill ' + item.visibility.toLowerCase()}>
                        {item.visibility}
                      </span>

                      <button
                        className="icon-btn"
                        onClick={() => openEdit(item)}
                        aria-label="Edit"
                      >
                        <Settings2 size={17} />
                      </button>

                      <button
                        className="icon-btn danger"
                        onClick={() => deleteEntry(item.id)}
                        aria-label="Delete"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}

                  {visibleItems.length === 0 && (
                    <EmptyState text="No entries found. Add your first archive item." />
                  )}
                </div>
              </div>
            </section>
          </main>
        ) : (
          <main className="login-wrap">
            <div className="login-card">
              <div className="login-icon">
                <LockKeyhole />
              </div>

              <div className="eyebrow">PRIVATE AREA</div>
              <h1>Owner sign in</h1>

              <p>
                Sign in with your authorized PSVWOOD administrator
                email and password.
              </p>

              <form onSubmit={login}>
                <label>Email address</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  placeholder="Enter your admin email"
                  autoComplete="username"
                  autoFocus
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  placeholder="Enter your admin password"
                  autoComplete="current-password"
                  required
                />

                <button className="btn btn-primary full" type="submit">
                  Sign in
                  <ArrowRight size={16} />
                </button>
              </form>

              <button className="text-btn" onClick={goHome}>
                ← Back to public website
              </button>
            </div>
          </main>
        )
      ) : (
        <main>
          <section className="hero">
            <div className="hero-orb orb-one" />
            <div className="hero-orb orb-two" />

            <div className="hero-content">
              <div className="eyebrow hero-eyebrow">
                <span className="live-dot" />
                PERSONAL DIGITAL ARCHIVE
              </div>

              <h1>
                {profile.name === 'PSVWOOD' ? (
                  <>
                    A home for
                    <br />
                    <em>everything</em> that is you.
                  </>
                ) : (
                  <>
                    {profile.name}
                    <br />
                    <em>My digital world.</em>
                  </>
                )}
              </h1>

              <p className="hero-tagline">{profile.tagline}</p>
              <p className="hero-description">{profile.bio}</p>

              <div className="hero-buttons">
                <a className="btn btn-primary" href="#archive">
                  Explore my archive
                  <ArrowDownRight size={17} />
                </a>

                <a className="btn btn-ghost" href="#about">
                  Discover my story
                  <ArrowRight size={16} />
                </a>
              </div>

              <div className="hero-meta">
                <span>
                  <Globe2 size={14} />
                  {profile.location || 'Personal archive'}
                </span>
                <span>
                  <ShieldCheck size={14} />
                  Curated by me
                </span>
              </div>
            </div>

            <div className="hero-art">
              <div className="orbit orbit-a" />
              <div className="orbit orbit-b" />

              <div className="art-core">
                <span>PSV</span>
                <small>WOOD</small>
              </div>

              <div className="float-card card-project">
                <Code2 />
                <span>Things I build</span>
              </div>

              <div className="float-card card-ideas">
                <Lightbulb />
                <span>Ideas to explore</span>
              </div>

              <div className="float-card card-moments">
                <Award />
                <span>Milestones</span>
              </div>
            </div>
          </section>

          <section className="quick-stats">
            <div>
              <strong>{publicItems.length.toString().padStart(2, '0')}</strong>
              <span>Public entries</span>
            </div>

            <div>
              <strong>
                {new Set(publicItems.map(item => item.type))
                  .size.toString().padStart(2, '0')}
              </strong>
              <span>Archive categories</span>
            </div>

            <div>
              <strong>∞</strong>
              <span>Room to grow</span>
            </div>

            <div className="stats-note">
              A living record of
              <br />
              the journey so far.
            </div>
          </section>

          <section className="section archive-section" id="archive">
            <div className="section-heading">
              <div>
                <div className="eyebrow">THE COLLECTION</div>
                <h2>
                  Explore my <em>world.</em>
                </h2>
                <p>
                  Projects, moments, ideas and experiences worth keeping.
                </p>
              </div>

              <div className="archive-count">
                {publicItems.length} PUBLIC ITEMS
                <ArrowDownRight size={16} />
              </div>
            </div>

            <FilterBar
              activeType={activeType}
              setActiveType={setActiveType}
              query={query}
              setQuery={setQuery}
            />

            <div className="content-grid">
              {visibleItems.map(item => (
                <ContentCard key={item.id} item={item} />
              ))}
            </div>

            {visibleItems.length === 0 && (
              <EmptyState text="Nothing published here yet. Check back as this archive grows." />
            )}
          </section>

          <section className="about-section" id="about">
            <div className="about-symbol">
              <Compass size={34} />
            </div>

            <div>
              <div className="eyebrow">A WORK IN PROGRESS</div>
              <h2>
                Every chapter
                <br />
                deserves a <em>place.</em>
              </h2>

              <p>
                PSVWOOD is my personal digital archive — a space to
                preserve what I create, learn, experience and imagine.
                It will grow with every new project, milestone and idea.
              </p>

              {profile.email && (
                <a className="text-link" href={`mailto:${profile.email}`}>
                  Get in touch
                  <ArrowRight size={15} />
                </a>
              )}
            </div>

            <div className="about-mark">
              P<span>.</span>
            </div>
          </section>
        </main>
      )}

      {!admin && (
        <footer className="footer">
          <button className="brand footer-brand" onClick={goHome}>
            <span className="brand-mark">P</span>
            <span>
              PSV<span className="brand-light">WOOD</span>
            </span>
          </button>

          <span>
            © {new Date().getFullYear()} PSVWOOD. A personal digital archive.
          </span>

          <button
            className="footer-admin"
            onClick={() => loggedIn ? goAdmin() : setShowLogin(true)}
          >
            Owner access
            <ArrowRight size={14} />
          </button>
        </footer>
      )}

      {showLogin && (
        <Modal
          title="Owner access"
          onClose={() => {
            setShowLogin(false)
            setLoginEmail('')
            setLoginPassword('')
          }}
        >
          <form onSubmit={login} className="form-stack">
            <p className="muted">
              Sign in with your authorized PSVWOOD administrator account.
            </p>

            <label>Email address</label>
            <input
              type="email"
              value={loginEmail}
              onChange={e => setLoginEmail(e.target.value)}
              placeholder="Enter your admin email"
              autoComplete="username"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={loginPassword}
              onChange={e => setLoginPassword(e.target.value)}
              placeholder="Enter your admin password"
              autoComplete="current-password"
              required
            />

            <button className="btn btn-primary full" type="submit">
              Sign in
              <ArrowRight size={16} />
            </button>
          </form>
        </Modal>
      )}

      {showEditor && (
        <Modal
          title={editing ? 'Edit archive entry' : 'Add to your archive'}
          onClose={() => {
            setShowEditor(false)
            setEditing(null)
          }}
        >
          <EntryForm initial={editing} onSave={saveEntry} />
        </Modal>
      )}

      {profileEditor && (
        <Modal
          title="Profile settings"
          onClose={() => setProfileEditor(false)}
        >
          <form className="form-stack" onSubmit={editProfile}>
            <label>Display name</label>
            <input name="name" defaultValue={profile.name} />

            <label>Tagline</label>
            <input name="tagline" defaultValue={profile.tagline} />

            <label>About</label>
            <textarea name="bio" rows={4} defaultValue={profile.bio} />

            <label>Location</label>
            <input name="location" defaultValue={profile.location} />

            <label>Contact email (optional)</label>
            <input
              name="email"
              type="email"
              defaultValue={profile.email}
            />

            <label>Website link (optional)</label>
            <input name="website" defaultValue={profile.website} />

            <button className="btn btn-primary full" type="submit">
              Save profile
              <Check size={16} />
            </button>
          </form>
        </Modal>
      )}

      {toast && (
        <div className="toast">
          <Check size={16} />
          {toast}
        </div>
      )}
    </div>
  )
}

function Stat({
  icon,
  label,
  value
}: {
  icon: ReactNode
  label: string
  value: number
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <strong>{value.toString().padStart(2, '0')}</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}

function ItemIcon({ type }: { type: ContentType }) {
  const Icon = icons[type]
  return <Icon size={19} />
}

function FilterBar({
  activeType,
  setActiveType,
  query,
  setQuery
}: {
  activeType: string
  setActiveType: (value: string) => void
  query: string
  setQuery: (value: string) => void
}) {
  return (
    <div className="filter-row">
      <div className="filter-tabs">
        <button
          className={activeType === 'All' ? 'selected' : ''}
          onClick={() => setActiveType('All')}
        >
          All
        </button>

        {types.map(type => (
          <button
            key={type}
            className={activeType === type ? 'selected' : ''}
            onClick={() => setActiveType(type)}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="search-box">
        <Search size={15} />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search archive..."
        />
      </div>
    </div>
  )
}

function ContentCard({ item }: { item: ArchiveItem }) {
  return (
    <article className="content-card">
      <div className="content-card-top">
        <div className="item-icon large">
          <ItemIcon type={item.type} />
        </div>
        <span className="card-date">{dateLabel(item.date)}</span>
      </div>

      <div className="card-type">{item.type.toUpperCase()}</div>
      <h3>{item.title}</h3>
      <p>{item.description}</p>

      {item.tags.length > 0 && (
        <div className="tag-list">
          {item.tags.map(tag => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      )}

      {item.link && (
        <a
          className="card-link"
          href={item.link}
          target="_blank"
          rel="noreferrer"
        >
          Explore
          <ExternalLink size={14} />
        </a>
      )}

      {item.fileName && (
        <div className="file-chip">
          <FileText size={14} />
          {item.fileName}
        </div>
      )}
    </article>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="empty-state">
      <Archive size={28} />
      <p>{text}</p>
    </div>
  )
}

function Modal({
  title,
  onClose,
  children
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose}>
            <X />
          </button>
        </div>

        {children}
      </div>
    </div>
  )
}

function EntryForm({
  initial,
  onSave
}: {
  initial: ArchiveItem | null
  onSave: (entry: ArchiveItem) => void
}) {
  const [title, setTitle] = useState(initial?.title || '')
  const [type, setType] = useState<ContentType>(initial?.type || 'Project')
  const [description, setDescription] = useState(initial?.description || '')
  const [date, setDate] = useState(
    initial?.date || new Date().toISOString().slice(0, 10)
  )
  const [tags, setTags] = useState(initial?.tags.join(', ') || '')
  const [visibility, setVisibility] = useState<Visibility>(
    initial?.visibility || 'Public'
  )
  const [status, setStatus] = useState<ContentStatus>(
    initial?.status || 'Draft'
  )
  const [link, setLink] = useState(initial?.link || '')
  const [fileName, setFileName] = useState(initial?.fileName || '')
  const [fileData, setFileData] = useState(initial?.fileData || '')
  const [fileError, setFileError] = useState('')

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    onSave({
      id: initial?.id || crypto.randomUUID(),
      title,
      type,
      description,
      date,
      tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
      visibility,
      status,
      link,
      fileName,
      fileData
    })
  }

  const attach = (file?: File) => {
    if (!file) return

    if (file.size > 1_500_000) {
      setFileError(
        'Local storage supports attachments up to 1.5 MB. Use Supabase Storage for larger files.'
      )
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setFileData(String(reader.result))
      setFileName(file.name)
      setFileError('')
    }

    reader.onerror = () => {
      setFileError('Unable to read this file.')
    }

    reader.readAsDataURL(file)
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <label>Title *</label>
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Give this entry a title"
        required
      />

      <div className="form-two">
        <div>
          <label>Category</label>
          <select
            value={type}
            onChange={e => setType(e.target.value as ContentType)}
          >
            {types.map(type => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>
      </div>

      <label>Description</label>
      <textarea
        rows={4}
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Write a little about this..."
      />

      <label>Tags (comma separated)</label>
      <input
        value={tags}
        onChange={e => setTags(e.target.value)}
        placeholder="e.g. Python, Design, Learning"
      />

      <label>External link (optional)</label>
      <input
        value={link}
        onChange={e => setLink(e.target.value)}
        placeholder="https://..."
      />

      <label>Attachment (local storage, max 1.5 MB)</label>

      <div className="upload-control">
        <UploadCloud size={18} />
        <input
          type="file"
          onChange={e => attach(e.target.files?.[0])}
        />
        {fileName && <span>{fileName}</span>}
      </div>

      {fileError && (
        <small className="error-text">{fileError}</small>
      )}

      <div className="form-two">
        <div>
          <label>Visibility</label>
          <select
            value={visibility}
            onChange={e => setVisibility(e.target.value as Visibility)}
          >
            <option>Public</option>
            <option>Private</option>
            <option>Unlisted</option>
          </select>
        </div>

        <div>
          <label>Status</label>
          <select
            value={status}
            onChange={e => setStatus(e.target.value as ContentStatus)}
          >
            <option>Draft</option>
            <option>Published</option>
            <option>Archived</option>
          </select>
        </div>
      </div>

      <div className="form-hint">
        <ShieldCheck size={15} />
        Only Published + Public entries appear on the public homepage.
      </div>

      <button className="btn btn-primary full" type="submit">
        {initial ? 'Save changes' : 'Create entry'}
        <Check size={16} />
      </button>
    </form>
  )
}
