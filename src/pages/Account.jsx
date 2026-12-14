import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sendPasswordResetEmail, signOut, updateProfile } from 'firebase/auth'
import { motion } from 'framer-motion'
import { auth } from '../firebase'
import { APP_THEMES, AVATAR_OPTIONS, isSafeAvatarSrc, saveUserPrefs } from '../store'
import { AvatarBadge, DoodleSparkles, DoodleSquiggle } from '../components/CartoonDoodles'

const MOOD_PRESETS = [
  'Ready for a trip',
  'Doodling memories',
  'Listening to old tracks',
  'Sealing a time capsule',
  'Collecting film snaps',
]

function resizeImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const max = 220
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.onerror = () => reject(new Error('Could not load image file.'))
      img.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.readAsDataURL(file)
  })
}

export default function Account({ user, prefs, onUserUpdated }) {
  const [displayName, setDisplayName] = useState(user.displayName || '')
  const [bio, setBio] = useState(prefs.bio || '')
  const [mood, setMood] = useState(prefs.mood || MOOD_PRESETS[0])
  const [avatarId, setAvatarId] = useState(prefs.avatarId || 'slime-mint')
  const [customPhotoUrl, setCustomPhotoUrl] = useState(prefs.customPhotoUrl || '')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const handleSaveProfile = async e => {
    e.preventDefault()
    setSaving(true)
    setStatus('')
    setError('')
    try {
      const trimmedPhoto = customPhotoUrl.trim()
      if (trimmedPhoto && !isSafeAvatarSrc(trimmedPhoto)) {
        setError('Please enter a valid http:// or https:// image URL.')
        setSaving(false)
        return
      }
      if (auth?.currentUser && displayName.trim()) {
        await updateProfile(auth.currentUser, { displayName: displayName.trim() })
        await auth.currentUser.reload()
        onUserUpdated?.()
      }
      await saveUserPrefs(user.uid, {
        bio: bio.trim(),
        mood,
        avatarId,
        customPhotoUrl: trimmedPhoto,
      })
      setStatus('Profile saved!')
    } catch (err) {
      setError(err?.message || 'Unable to save profile.')
    } finally {
      setSaving(false)
    }
  }

  const handlePickAvatar = async id => {
    setAvatarId(id)
    setCustomPhotoUrl('')
    await saveUserPrefs(user.uid, { avatarId: id, customPhotoUrl: '' })
  }

  const handlePhotoUpload = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const dataUrl = await resizeImageToDataUrl(file)
      setCustomPhotoUrl(dataUrl)
      await saveUserPrefs(user.uid, { customPhotoUrl: dataUrl })
      setStatus('Profile picture updated!')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleThemeSelect = async themeId => {
    await saveUserPrefs(user.uid, { theme: themeId })
    setStatus('Theme applied!')
  }

  const handleToggleDoodles = async () => {
    await saveUserPrefs(user.uid, { showFloatingDoodles: !prefs.showFloatingDoodles })
  }

  const handleResetPassword = async () => {
    if (!auth || !user.email) return
    setError('')
    setStatus('')
    try {
      await sendPasswordResetEmail(auth, user.email)
      setStatus('Password reset email sent to ' + user.email)
    } catch (err) {
      setError(err?.message || 'Could not send reset email.')
    }
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Account Header */}
      <div className="glass-panel flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <AvatarBadge avatarId={avatarId} customPhotoUrl={customPhotoUrl} size="xl" />
          <div>
            <Link to="/" className="text-xs font-bold text-violet-700 hover:underline dark:text-violet-300">
              ← Back to Rooms
            </Link>
            <div className="mt-1 flex items-center gap-2">
              <h1 className="font-cartoon text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                {displayName || user.displayName || 'Your Account'}
              </h1>
              <DoodleSparkles className="h-7 w-7" />
            </div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{user.email}</p>
            <DoodleSquiggle className="mt-1.5 h-3 w-32" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => auth && signOut(auth)}
          className="btn-secondary self-start px-5 py-2 text-xs sm:self-center"
        >
          Sign out
        </button>
      </div>

      {status && (
        <div className="rounded-2xl border-2 border-slate-900 bg-emerald-100 px-4 py-2.5 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a]">
          {status}
        </div>
      )}
      {error && (
        <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-4 py-2.5 text-xs font-bold text-slate-900 shadow-[0_3px_0_#0f172a]">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Profile Name, Bio, Mood & Avatar Picker */}
        <form onSubmit={handleSaveProfile} className="glass-panel space-y-5">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">Identity</p>
            <h2 className="font-cartoon text-2xl font-bold text-slate-950 dark:text-white">Profile &amp; Picture</h2>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Choose a Cartoon Buddy Icon</label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_OPTIONS.map(opt => {
                const active = !customPhotoUrl && avatarId === opt.id
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handlePickAvatar(opt.id)}
                    title={opt.label}
                    className={`rounded-full p-1 transition ${
                      active ? 'ring-4 ring-violet-400' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <AvatarBadge avatarId={opt.id} size="md" />
                  </motion.button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border-2 border-dashed border-slate-900/25 bg-sky-50/60 p-4 dark:border-violet-300/30 dark:bg-slate-800/60">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Or Upload / Link a Profile Picture</label>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="text-xs font-semibold text-slate-600 dark:text-slate-300 file:mr-3 file:cursor-pointer file:rounded-full file:border-2 file:border-slate-900 file:bg-pink-200 file:px-3.5 file:py-1 file:text-xs file:font-bold file:text-slate-900 hover:file:bg-pink-300 dark:file:border-violet-300/60"
              />
              {customPhotoUrl && (
                <button
                  type="button"
                  onClick={() => handlePickAvatar(avatarId)}
                  className="btn-secondary px-3 py-1 text-xs"
                >
                  Use Icon Instead
                </button>
              )}
            </div>
            <input
              type="url"
              className="input text-xs"
              placeholder="Or paste an image URL (https://...)"
              value={customPhotoUrl.startsWith('data:') ? '' : customPhotoUrl}
              onChange={e => setCustomPhotoUrl(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="acc-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Display Name
            </label>
            <input
              id="acc-name"
              type="text"
              required
              className="input"
              placeholder="Your display name"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="acc-bio" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Scrapbook Bio
            </label>
            <textarea
              id="acc-bio"
              className="input min-h-[72px]"
              placeholder="A short note about your favorite memories..."
              value={bio}
              onChange={e => setBio(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">Current Mood</span>
            <div className="flex flex-wrap gap-1.5">
              {MOOD_PRESETS.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`rounded-full border-2 border-slate-900 px-3 py-1 text-xs font-bold transition dark:border-violet-300/50 ${
                    mood === m
                      ? 'bg-emerald-200 text-slate-950 shadow-[0_2px_0_#0f172a] dark:bg-emerald-400/30 dark:text-emerald-100 dark:shadow-[0_2px_0_#020617]'
                      : 'bg-white text-slate-600 hover:bg-sky-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn w-full py-2.5" disabled={saving}>
            {saving ? 'Saving…' : 'Save Profile Changes'}
          </button>
        </form>

        {/* Right: Website Theme & Preferences */}
        <div className="space-y-6">
          <div className="glass-panel space-y-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
                Appearance
              </p>
              <h2 className="font-cartoon text-2xl font-bold text-slate-950 dark:text-white">Website Themes</h2>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Keep your favorite light pastel theme or switch to the Midnight Dark theme across the site.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {APP_THEMES.map(t => {
                const selected = prefs.theme === t.id
                return (
                  <motion.button
                    key={t.id}
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleThemeSelect(t.id)}
                    className={`rounded-2xl border-2 border-slate-900 p-4 text-left transition dark:border-violet-300/50 ${
                      selected
                        ? 'bg-violet-100 shadow-[0_4px_0_#0f172a] ring-2 ring-violet-400 dark:bg-violet-500/25 dark:shadow-[0_4px_0_#020617]'
                        : t.isDark
                          ? 'bg-slate-900 text-slate-100 hover:bg-slate-800 shadow-[0_3px_0_#0f172a] dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:shadow-[0_3px_0_#020617]'
                          : 'bg-white hover:bg-sky-50/70 shadow-[0_3px_0_#0f172a] dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:shadow-[0_3px_0_#020617]'
                    }`}
                  >
                    <div className="mb-2.5 flex items-center justify-between">
                      <div className="flex gap-1.5">
                        {t.swatch.map((sw, idx) => (
                          <span
                            key={idx}
                            className={`h-4 w-4 rounded-full border border-slate-900 dark:border-violet-200/60 ${sw}`}
                          />
                        ))}
                      </div>
                      {selected ? (
                        <span className="rounded-full border border-slate-900 bg-emerald-200 px-2 py-0.5 text-[10px] font-bold text-slate-900 dark:border-emerald-300/60">
                          Active
                        </span>
                      ) : t.isDark ? (
                        <span className="rounded-full border border-violet-300/60 bg-violet-500/30 px-2 py-0.5 text-[10px] font-bold text-violet-200">
                          Dark Mode
                        </span>
                      ) : null}
                    </div>
                    <p
                      className={`font-cartoon text-base font-bold ${
                        t.isDark && !selected ? 'text-white' : 'text-slate-950 dark:text-white'
                      }`}
                    >
                      {t.name}
                    </p>
                    <p
                      className={`text-[11px] font-semibold ${
                        t.isDark && !selected ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t.desc}
                    </p>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <div className="glass-panel space-y-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
                Preferences &amp; Security
              </p>
              <h2 className="font-cartoon text-xl font-bold text-slate-950 dark:text-white">Extras</h2>
            </div>

            <div className="flex items-center justify-between rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 shadow-[0_3px_0_#0f172a] dark:border-violet-300/45 dark:bg-slate-800/80 dark:shadow-[0_3px_0_#020617]">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Floating Margin Doodles</p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Show cute animated stickers floating around the page
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleDoodles}
                className={`rounded-full border-2 border-slate-900 px-4 py-1.5 text-xs font-bold transition dark:border-violet-300/50 ${
                  prefs.showFloatingDoodles
                    ? 'bg-emerald-200 text-slate-950 dark:bg-emerald-400/30 dark:text-emerald-100'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                {prefs.showFloatingDoodles ? 'On' : 'Off'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-slate-900 bg-sky-50/80 px-4 py-3 shadow-[0_3px_0_#0f172a] dark:border-violet-300/45 dark:bg-slate-800/80 dark:shadow-[0_3px_0_#020617]">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Password &amp; Sign-in</p>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Signed in as {user.email}</p>
              </div>
              <button
                type="button"
                onClick={handleResetPassword}
                className="btn-secondary px-4 py-1.5 text-xs"
              >
                Send Reset Email
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
