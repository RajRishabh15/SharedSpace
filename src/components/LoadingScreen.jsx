import LineSpiral from './LineSpiral'

const SPIRAL_COLORS = ['#38bdf8', '#34d399', '#a78bfa', '#f472b6']

export default function LoadingScreen({ label = 'Opening Memory Rooms…', fullScreen = false, isDark = false }) {
  if (fullScreen) {
    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center ${
          isDark
            ? 'bg-gradient-to-br from-slate-950 via-[#121024] to-[#0b1324]'
            : 'bg-gradient-to-br from-sky-50 via-violet-50 to-pink-50'
        }`}
      >
        <div className="absolute inset-0">
          <LineSpiral
            colors={SPIRAL_COLORS}
            lines={5}
            layers={3}
            twist={1}
            speed={1.15}
            spin={0.24}
            streaks={0.6}
            glow={isDark ? 0.65 : 0.45}
            fade={0.55}
            lightMode={!isDark}
            mouseInteraction={true}
            clickBurst={true}
            dpr={1}
          />
        </div>

        <div className="glass-nav relative z-10 flex items-center gap-3 px-5 py-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-violet-400 to-pink-400 shadow-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
          </span>
          <span className="text-sm font-medium tracking-tight text-slate-800 dark:text-slate-100">{label}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="glass-panel relative flex h-80 items-center justify-center overflow-hidden p-0">
      <div className="absolute inset-0">
        <LineSpiral
          colors={SPIRAL_COLORS}
          lines={5}
          layers={3}
          twist={1}
          speed={1.1}
          spin={0.22}
          streaks={0.6}
          glow={isDark ? 0.65 : 0.45}
          fade={0.7}
          lightMode={!isDark}
          mouseInteraction={true}
          clickBurst={true}
          dpr={1}
        />
      </div>
      <div className="glass-pill relative z-10 border-violet-200 bg-white/85 px-5 py-2 text-sm font-medium text-slate-800 backdrop-blur-md dark:border-violet-300/50 dark:bg-slate-900/90 dark:text-slate-100">
        {label}
      </div>
    </div>
  )
}
