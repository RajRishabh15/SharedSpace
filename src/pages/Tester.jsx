import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DoodleCloud,
  DoodleCoffee,
  DoodleHeart,
  DoodleMusicNote,
  DoodleSparkles,
  DoodleSquiggle,
  StickerCamera,
  StickerCapsule,
  StickerPlane,
  StickerStar,
} from '../components/CartoonDoodles'
import SlimeBuddy from '../components/SlimeBuddy'
import { Magnet, SplitText } from '../components/ReactBits'
import { readSubmittedBetaTester, submitBetaTesterRequest } from '../store'

const TESTER_QUOTES = [
  "Hey! I'm Memo — drop your name & email to join our early beta!",
  'We love testers who click around and tell us what feels off!',
  'Your feedback helps shape Memory Rooms before we open up.',
  'Keep an eye on your inbox — we send invites in small waves!',
]

export default function Tester() {
  const [submitted, setSubmitted] = useState(() => readSubmittedBetaTester())
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [willingToTest, setWillingToTest] = useState(true)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const saved = await submitBetaTesterRequest({
        name,
        email,
        willingToTest,
        note,
      })
      setSubmitted(saved)
    } catch (err) {
      setError(err?.message || 'Could not submit your request right now.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[72vh] max-w-4xl items-center justify-center py-2 sm:py-6">
      <div className="glass-panel grid w-full overflow-hidden p-0 md:grid-cols-2">
        {/* Left Scrapbook Doodle Showcase */}
        <div className="dm-panel-grad hidden flex-col justify-between border-r-2 border-slate-900 bg-gradient-to-br from-sky-100/80 via-violet-100/75 to-pink-100/80 p-6 sm:p-7 md:flex">
          <div className="flex items-center justify-between">
            <span className="glass-pill dm-chip bg-white text-slate-900">Closed Beta Access</span>
            <DoodleCoffee className="h-10 w-10" />
          </div>

          <div className="my-auto flex flex-col items-center py-3">
            <div className="relative flex w-full items-center justify-center">
              <div className="pointer-events-none absolute -top-4 left-2 animate-bob">
                <DoodleCloud className="h-8 w-12" />
              </div>
              <div className="pointer-events-none absolute -top-2 right-3">
                <DoodleSparkles className="h-7 w-7" />
              </div>
              <div className="pointer-events-none absolute bottom-1 left-4">
                <StickerCamera className="h-8 w-8 -rotate-12" />
              </div>
              <div className="pointer-events-none absolute bottom-2 right-4">
                <StickerPlane className="h-8 w-8 rotate-12" />
              </div>

              <SlimeBuddy
                variant="mint"
                size="lg"
                name="Memo"
                quotes={TESTER_QUOTES}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="dm-chip inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-sky-100 px-3 py-1 text-[11px] font-bold text-slate-900 shadow-[0_2px_0_#0f172a]">
                <StickerStar className="h-4 w-4" /> Early Beta
              </span>
              <span className="dm-chip inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-emerald-100 px-3 py-1 text-[11px] font-bold text-slate-900 shadow-[0_2px_0_#0f172a]">
                <StickerCapsule className="h-4 w-4" /> Feedback First
              </span>
              <span className="dm-chip inline-flex items-center gap-1 rounded-full border-2 border-slate-900 bg-pink-100 px-3 py-1 text-[11px] font-bold text-slate-900 shadow-[0_2px_0_#0f172a]">
                <DoodleHeart className="h-4 w-4" /> Invite Wave
              </span>
            </div>
          </div>

          <div className="dm-card flex items-center justify-between rounded-2xl border-2 border-slate-900 bg-white/85 px-4 py-2.5 shadow-[0_3px_0_#0f172a]">
            <div className="flex items-center gap-2">
              <DoodleMusicNote className="h-5 w-5" />
              <span className="dm-heading text-xs font-bold text-slate-800">
                Help us test before public launch
              </span>
            </div>
            <DoodleSquiggle className="h-3 w-14" />
          </div>
        </div>

        {/* Right Tester Application Form */}
        <div className="dm-card-solid flex flex-col justify-center bg-white/95 p-5 sm:p-8">
          {/* Compact Mobile Header Strip */}
          <div className="dm-chip mb-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-900 bg-gradient-to-r from-sky-100 via-violet-100 to-pink-100 px-3.5 py-2.5 shadow-[0_2px_0_#0f172a] md:hidden">
            <div className="flex items-center gap-2.5">
              <StickerStar className="h-6 w-6 shrink-0" />
              <span className="text-xs font-bold text-slate-900">Early Beta · Small Invite Waves</span>
            </div>
            <DoodleHeart className="h-5 w-5 shrink-0" />
          </div>

          <div className="mb-5 text-center md:mb-6 md:text-left">
            <div className="mx-auto mb-2 hidden md:inline-flex">
              <StickerStar className="h-9 w-9" />
            </div>
            <p className="dm-accent text-[11px] font-bold uppercase tracking-[0.2em] text-violet-600">
              Early Beta
            </p>
            <SplitText
              as="h1"
              text={submitted ? 'You’re on the list!' : 'Want to try Memory Rooms early?'}
              className="dm-heading mt-1 font-cartoon text-2xl font-bold tracking-tight text-slate-950"
            />
            <p className="dm-body mt-1 text-sm font-medium text-slate-600">
              {submitted
                ? 'Got it — we saved your spot and will reach out when your wave opens.'
                : 'Drop your name and email below. We are letting testers in slowly so everything feels smooth.'}
            </p>
          </div>

          {submitted ? (
            <div className="space-y-4">
              <div className="dm-chip rounded-2xl border-2 border-slate-900 bg-emerald-50 p-4 shadow-[0_3px_0_#0f172a]">
                <p className="dm-heading font-cartoon text-sm font-bold text-slate-950">
                  Thanks, {submitted.name}!
                </p>
                <p className="dm-body mt-1 text-xs font-medium text-slate-700">
                  Email: <span className="font-bold">{submitted.email}</span>
                </p>
                <p className="dm-body mt-1 text-xs font-medium text-slate-700">
                  Willing to test:{' '}
                  <span className="font-bold">
                    {submitted.willingToTest ? 'Yes, ready to test!' : 'Not right now (notify on launch)'}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link to="/" className="btn flex-1 text-center text-xs">
                  Back to Home
                </Link>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="btn-secondary text-xs"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="rounded-2xl border-2 border-slate-900 bg-pink-100 px-3.5 py-2.5 text-xs font-bold text-slate-900">
                  {error}
                </div>
              )}

              <div>
                <label className="dm-heading mb-1.5 block text-xs font-bold text-slate-800">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="input"
                />
              </div>

              <div>
                <label className="dm-heading mb-1.5 block text-xs font-bold text-slate-800">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input"
                />
              </div>

              <div>
                <label className="dm-heading mb-1.5 block text-xs font-bold text-slate-800">
                  Would you like to test the site &amp; share quick feedback?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setWillingToTest(true)}
                    className={`rounded-2xl border-2 border-slate-900 px-3 py-2 text-xs font-bold transition shadow-[0_2px_0_#0f172a] ${
                      willingToTest
                        ? 'dm-chip-active bg-emerald-200 text-slate-950'
                        : 'dm-chip bg-white text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    Yes, count me in!
                  </button>
                  <button
                    type="button"
                    onClick={() => setWillingToTest(false)}
                    className={`rounded-2xl border-2 border-slate-900 px-3 py-2 text-xs font-bold transition shadow-[0_2px_0_#0f172a] ${
                      !willingToTest
                        ? 'dm-chip-active bg-pink-200 text-slate-950'
                        : 'dm-chip bg-white text-slate-700 hover:bg-pink-50'
                    }`}
                  >
                    Just notify me later
                  </button>
                </div>
              </div>

              <div>
                <label className="dm-heading mb-1.5 block text-xs font-bold text-slate-800">
                  What are you most excited to try? <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="e.g. Shared whiteboard, time capsules, mobile app"
                  className="input"
                />
              </div>

              <Magnet strength={0.18} className="w-full" disabled={busy}>
                <button type="submit" disabled={busy} className="btn w-full">
                  {busy ? 'Saving your spot…' : 'Count me in →'}
                </button>
              </Magnet>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
