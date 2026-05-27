import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import {
  FiPlay, FiPause, FiSkipBack, FiSkipForward,
  FiUploadCloud, FiDownload, FiScissors, FiType,
  FiMusic, FiFilm, FiLayers,
  FiPlus, FiMinus, FiRotateCcw, FiRotateCw, FiMaximize2,
  FiSave, FiTrash2, FiCopy, FiX, FiCheck,
  FiEye, FiEyeOff, FiVolume2, FiVolumeX,
  FiChevronDown, FiChevronRight, FiMove,
  FiArrowLeft, FiClock, FiImage, FiAperture,
  FiActivity,
  FiShare2, FiYoutube, FiSend, FiUsers, FiCamera, FiBriefcase, FiGlobe,
} from 'react-icons/fi'
import { FaMagic, FaFont, FaPalette, FaHeadphones } from 'react-icons/fa'

const SOCIAL_PLATFORMS = [
  { id:'youtube',   label:'YouTube',     color:'#FF0000', bg:'#FF000018', Icon: FiYoutube },
  { id:'tiktok',    label:'TikTok',      color:'#ee1d52', bg:'#ee1d5218', Icon: FiMusic   },
  { id:'instagram', label:'Instagram',   color:'#E4405F', bg:'#E4405F18', Icon: FiCamera  },
  { id:'facebook',  label:'Facebook',    color:'#1877F2', bg:'#1877F218', Icon: FiUsers   },
  { id:'twitter',   label:'X / Twitter', color:'#1DA1F2', bg:'#1DA1F218', Icon: FiSend    },
  { id:'linkedin',  label:'LinkedIn',    color:'#0A66C2', bg:'#0A66C218', Icon: FiBriefcase},
]

/* ─── CANVAS RESOLUTIONS ─────────────────────────────────────────── */
const CANVAS_SIZES = {
  '16:9': { w: 1280, h: 720  },
  '9:16': { w: 720,  h: 1280 },
  '1:1':  { w: 1080, h: 1080 },
  '4:3':  { w: 1024, h: 768  },
  '21:9': { w: 1260, h: 540  },
}

const ASPECT_RATIOS = [
  { id: '16:9', label: '16:9',  desc: 'YouTube / Landscape' },
  { id: '9:16', label: '9:16',  desc: 'Reels / TikTok / Shorts' },
  { id: '1:1',  label: '1:1',   desc: 'Instagram Square' },
  { id: '4:3',  label: '4:3',   desc: 'Classic TV' },
  { id: '21:9', label: '21:9',  desc: 'Cinematic Widescreen' },
]

const TRACK_H = 56
const RULER_H = 22
const HEADER_H = 48
const LEFT_W   = 272
const RIGHT_W  = 276
const TIMELINE_H = 230

const FILTERS = [
  { id: 'none',      label: 'Original',   css: '' },
  { id: 'cinematic', label: 'Cinematic',  css: 'contrast(1.2) saturate(0.75) sepia(0.15)' },
  { id: 'warm',      label: 'Warm',       css: 'sepia(0.25) saturate(1.5) brightness(1.06)' },
  { id: 'cool',      label: 'Cool',       css: 'hue-rotate(18deg) saturate(0.88) brightness(1.03)' },
  { id: 'bw',        label: 'B & W',      css: 'grayscale(1) contrast(1.1)' },
  { id: 'vibrant',   label: 'Vibrant',    css: 'saturate(2) contrast(1.1)' },
  { id: 'fade',      label: 'Fade',       css: 'contrast(0.8) saturate(0.75) brightness(1.15)' },
  { id: 'drama',     label: 'Drama',      css: 'contrast(1.5) saturate(1.2) brightness(0.88)' },
  { id: 'golden',    label: 'Golden Hr',  css: 'sepia(0.4) saturate(1.8) brightness(1.1) hue-rotate(-12deg)' },
  { id: 'night',     label: 'Night Life', css: 'brightness(0.7) contrast(1.4) saturate(1.8) hue-rotate(260deg)' },
  { id: 'vintage',   label: 'Vintage',    css: 'sepia(0.6) contrast(0.85) brightness(1.08) saturate(0.7)' },
  { id: 'matte',     label: 'Matte',      css: 'contrast(0.85) saturate(0.6) brightness(1.15)' },
]

const TRANSITIONS = [
  { id: 'none',     label: 'Cut',      sym: '✂' },
  { id: 'fade',     label: 'Fade',     sym: '◐' },
  { id: 'dissolve', label: 'Dissolve', sym: '⬕' },
  { id: 'zoom',     label: 'Zoom In',  sym: '⊕' },
  { id: 'slide',    label: 'Slide',    sym: '→' },
]

const TEXT_ANIMS = [
  { id: 'none',       label: 'Static' },
  { id: 'fade',       label: 'Fade In' },
  { id: 'slideUp',    label: 'Slide Up' },
  { id: 'typewriter', label: 'Typewriter' },
  { id: 'bounce',     label: 'Bounce' },
  { id: 'glow',       label: 'Glow Pulse' },
]

const FONTS = ['Arial','Impact','Georgia','Helvetica','Verdana','Courier New','Times New Roman','Trebuchet MS']

const CLIP_GRAD = {
  video: ['#5b21b6','#7c3aed'],
  audio: ['#065f46','#059669'],
  text:  ['#92400e','#d97706'],
  image: ['#1e3a8a','#2563eb'],
}

const AI_CAPTIONS = [
  '🎬 Behind the scenes — something incredible is coming...',
  '✨ Every frame tells a story. What\'s yours?',
  '🎵 The rhythm of life, captured in motion',
  '🌟 Creating moments that last forever',
  '💫 This is what passion looks like',
  '🔥 The content you\'ve been waiting for',
]
const AI_SCRIPT = `HOOK (0–5s): Open with your most powerful visual\nINTRO (5–15s): Who you are + what this delivers\nBODY (15–90s):\n  • Point 1 — lead with emotion, back with fact\n  • Point 2 — show transformation or contrast\n  • Point 3 — deliver your core value moment\nCTA (90–110s): Subscribe · Like · Comment\nOUTRO (110–120s): Tease next video + thank viewers`
const AI_HASHTAGS = '#VideoCreator #ContentCreator #VideoEditing #FilmMaker #CreativeVideo #VideoProduction #ContentStrategy #ViralVideo #Reels #Shorts #YouTubeCreator #TikTokCreator #InstagramReels #VisualStorytelling'

/* ─── HELPERS ─────────────────────────────────────────────────────── */
function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) return '00:00:00'
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.floor(sec % 60)
  const ms = Math.floor((sec % 1) * 100)
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(ms).padStart(2,'0')}`
}
function uid() { return Math.random().toString(36).slice(2,10) }

function buildFilter(clip) {
  const preset = FILTERS.find(f => f.id === (clip.filterPreset || 'none'))?.css || ''
  const b = clip.brightness || 0
  const c = clip.contrast   || 0
  const s = clip.saturation || 0
  const h = clip.hue        || 0
  const custom = (b || c || s || h)
    ? `brightness(${1+b/100}) contrast(${1+c/100}) saturate(${1+s/100}) hue-rotate(${h}deg)`
    : ''
  return [preset, custom].filter(Boolean).join(' ') || 'none'
}

function makeClip(overrides) {
  return {
    id: uid(), type: 'video', trackId: 'v1',
    startTime: 0, duration: 5, trimStart: 0, sourceDuration: null,
    x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1,
    brightness: 0, contrast: 0, saturation: 0, hue: 0,
    filterPreset: 'none', speed: 1,
    transitionIn: 'none', transitionOut: 'none', transitionDuration: 0.5,
    volume: 1, muted: false, fadeIn: 0, fadeOut: 0,
    text: 'Your Text', fontFamily: 'Arial', fontSize: 72,
    fontWeight: 'bold', fontColor: '#ffffff', textStroke: true,
    strokeColor: 'rgba(0,0,0,0.85)', textAlign: 'center',
    tx: 0.5, ty: 0.82, textAnimation: 'fade',
    name: 'clip', url: null, waveformPeaks: null,
    ...overrides,
  }
}

function makeTrack(id, type, label) {
  return { id, type, label, locked: false, visible: true, muted: false }
}

function findClosestAspectRatio(nativeRatio) {
  const AR = { '16:9': 16/9, '9:16': 9/16, '1:1': 1, '4:3': 4/3, '21:9': 21/9 }
  let best = '16:9', bestDiff = Infinity
  Object.entries(AR).forEach(([id, v]) => { const d = Math.abs(nativeRatio - v); if (d < bestDiff) { bestDiff = d; best = id } })
  return best
}

async function generateWaveformPeaks(url, n = 120) {
  try {
    const ctx = new AudioContext()
    const resp = await fetch(url)
    const buf  = await resp.arrayBuffer()
    const audio = await ctx.decodeAudioData(buf)
    const data  = audio.getChannelData(0)
    const block = Math.floor(data.length / n)
    const peaks = Array.from({ length: n }, (_, i) => {
      let max = 0
      for (let j = 0; j < block; j++) {
        const v = Math.abs(data[i * block + j] || 0)
        if (v > max) max = v
      }
      return Math.min(1, max)
    })
    ctx.close()
    return peaks
  } catch {
    return Array.from({ length: n }, (_, i) => 0.2 + 0.6 * Math.abs(Math.sin(i * 0.5)))
  }
}

/* ─── SMALL COMPONENTS ───────────────────────────────────────────── */
function PLabel({ children }) {
  return <p className="text-[9px] font-bold uppercase tracking-widest text-gray-500 mb-1.5 mt-0.5">{children}</p>
}

function Toggle({ on, onChange }) {
  return (
    <button onClick={() => onChange(!on)}
      className={`relative w-9 h-5 rounded-full transition-colors shrink-0 ${on ? 'bg-violet-600' : 'bg-[#333]'}`}>
      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${on ? 'left-4' : 'left-0.5'}`}/>
    </button>
  )
}

function Slider({ label, value, min, max, step = 1, onChange, unit = '', accent = '#8b5cf6' }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="flex items-center gap-2 mb-1.5 group">
      <span className="text-[10px] text-gray-400 w-[68px] shrink-0 leading-none">{label}</span>
      <div className="flex-1 relative h-4 flex items-center cursor-pointer">
        <div className="absolute inset-x-0 h-[3px] rounded-full bg-[#2a2a2a]"/>
        <div className="absolute left-0 h-[3px] rounded-full" style={{ width: `${pct}%`, background: accent }}/>
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"/>
        <div className="absolute w-3.5 h-3.5 rounded-full border-2 border-white shadow-lg pointer-events-none"
          style={{ left: `calc(${pct}% - 7px)`, background: accent }}/>
      </div>
      <span className="text-[10px] text-gray-300 w-[38px] text-right tabular-nums shrink-0">{value}{unit}</span>
    </div>
  )
}

function Section({ title, icon: Icon, open: defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-[#1e1e1e]">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-[#1e1e1e] transition-colors">
        {Icon && <Icon size={11} className="text-violet-400 shrink-0"/>}
        <span className="flex-1 text-left text-[10px] font-bold uppercase tracking-widest text-gray-400">{title}</span>
        {open ? <FiChevronDown size={10} className="text-gray-600"/> : <FiChevronRight size={10} className="text-gray-600"/>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.15 }} className="overflow-hidden">
            <div className="px-3 pb-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── FX PANEL ───────────────────────────────────────────────────── */
function FxPanel({ selectedClip, updateClip }) {
  const current = selectedClip?.filterPreset || 'none'
  return (
    <div className="space-y-3">
      {!selectedClip && (
        <div className="py-3 px-2 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] text-center">
          <p className="text-[10px] text-gray-500">Select a video clip first,<br/>then click a filter to apply</p>
        </div>
      )}
      <div>
        <PLabel>Filter Presets</PLabel>
        <div className="grid grid-cols-3 gap-1.5">
          {FILTERS.map(f => (
            <button key={f.id}
              onClick={() => selectedClip && updateClip(selectedClip.id, 'filterPreset', f.id)}
              disabled={!selectedClip}
              className={`relative rounded-lg overflow-hidden transition-all ${
                current === f.id ? 'ring-2 ring-violet-500 ring-offset-1 ring-offset-[#141414]' : 'hover:ring-1 hover:ring-violet-500/40'
              } ${!selectedClip ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}>
              <div className="aspect-video flex items-end justify-center"
                style={{ background: 'linear-gradient(135deg,#4f46e5,#ec4899)', filter: f.css || undefined }}>
                <div className="absolute inset-0 bg-[url(https://images.unsplash.com/photo-1514565131-fce0801e6785?w=120&q=50)] bg-cover bg-center opacity-60"/>
              </div>
              <div className="absolute bottom-0 inset-x-0 bg-black/70 py-0.5 text-center">
                <span className="text-[8px] text-white font-semibold">{f.label}</span>
              </div>
              {current === f.id && (
                <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-violet-500 flex items-center justify-center">
                  <FiCheck size={8} className="text-white"/>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
      <div>
        <PLabel>Transitions</PLabel>
        <div className="grid grid-cols-3 gap-1">
          {TRANSITIONS.map(t => (
            <button key={t.id}
              onClick={() => selectedClip && updateClip(selectedClip.id, 'transitionIn', t.id)}
              disabled={!selectedClip}
              className={`py-2 rounded-lg flex flex-col items-center gap-0.5 transition-all ${
                selectedClip?.transitionIn === t.id ? 'bg-violet-600 text-white' : 'bg-[#1e1e1e] text-gray-500 hover:bg-[#252525]'
              } ${!selectedClip ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}>
              <span className="text-base leading-none">{t.sym}</span>
              <span className="text-[8px] font-semibold">{t.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── AI PANEL ───────────────────────────────────────────────────── */
function AiPanel() {
  const [tab, setTab] = useState('captions')
  const [copied, setCopied] = useState(null)
  function copy(text, key) {
    navigator.clipboard.writeText(text).then(() => { setCopied(key); toast.success('Copied!'); setTimeout(() => setCopied(null), 1500) })
  }
  return (
    <div className="space-y-2">
      <div className="flex rounded-lg overflow-hidden bg-[#1a1a1a] p-0.5 gap-0.5">
        {['captions','script','hashtags'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wide transition-colors ${tab===t?'bg-violet-600 text-white':'text-gray-500 hover:text-gray-300'}`}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'captions' && (
        <div className="space-y-1.5">
          {AI_CAPTIONS.map((c,i) => (
            <div key={i} onClick={() => copy(c, i)}
              className="p-2 rounded-lg bg-[#1e1e1e] hover:bg-[#252525] cursor-pointer border border-transparent hover:border-violet-500/20 flex gap-2 group transition-all">
              <p className="text-[10px] text-gray-300 flex-1 leading-relaxed">{c}</p>
              <FiCopy size={9} className={`shrink-0 mt-0.5 transition-colors ${copied===i?'text-green-400':'text-gray-600 group-hover:text-gray-400'}`}/>
            </div>
          ))}
        </div>
      )}
      {tab === 'script' && (
        <>
          <div className="p-2.5 rounded-lg bg-[#1e1e1e] border border-[#2a2a2a]">
            <pre className="text-[9px] text-gray-300 whitespace-pre-wrap leading-relaxed font-mono">{AI_SCRIPT}</pre>
          </div>
          <button onClick={() => copy(AI_SCRIPT,'s')} className="w-full py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-[10px] font-bold text-white flex items-center justify-center gap-1.5 transition-colors">
            {copied==='s'?<FiCheck size={10}/>:<FiCopy size={10}/>} {copied==='s'?'Copied!':'Copy Script'}
          </button>
        </>
      )}
      {tab === 'hashtags' && (
        <>
          <div className="p-2.5 rounded-lg bg-[#1e1e1e] border border-[#2a2a2a]">
            <p className="text-[10px] text-gray-300 leading-relaxed">{AI_HASHTAGS}</p>
          </div>
          <button onClick={() => copy(AI_HASHTAGS,'h')} className="w-full py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-[10px] font-bold text-white flex items-center justify-center gap-1.5 transition-colors">
            {copied==='h'?<FiCheck size={10}/>:<FiCopy size={10}/>} Copy Hashtags
          </button>
        </>
      )}
    </div>
  )
}

/* ─── AUDIO FX PANEL ──────────────────────────────────────────────── */
function AudioFxPanel() {
  const [eq, setEq] = useState({ bass:0, mid:0, treble:0, presence:0 })
  const [vol, setVol] = useState(100)
  return (
    <div className="space-y-3">
      <Slider label="Master Volume" value={vol} min={0} max={150} onChange={setVol} unit="%"/>
      <div><PLabel>EQ Bands</PLabel>
        <Slider label="Bass"     value={eq.bass}     min={-12} max={12} onChange={v=>setEq(e=>({...e,bass:v}))}     unit="dB" accent="#10b981"/>
        <Slider label="Mid"      value={eq.mid}      min={-12} max={12} onChange={v=>setEq(e=>({...e,mid:v}))}      unit="dB" accent="#3b82f6"/>
        <Slider label="Treble"   value={eq.treble}   min={-12} max={12} onChange={v=>setEq(e=>({...e,treble:v}))}   unit="dB" accent="#f59e0b"/>
        <Slider label="Presence" value={eq.presence} min={-12} max={12} onChange={v=>setEq(e=>({...e,presence:v}))} unit="dB" accent="#ec4899"/>
      </div>
      <div><PLabel>Audio Presets</PLabel>
        <div className="grid grid-cols-2 gap-1">
          {['Flat','Bass Boost','Vocal Clarity','Cinematic','Podcast','Music'].map(p => (
            <button key={p} onClick={() => toast.success(`Applied: ${p}`)}
              className="py-1.5 rounded-lg bg-[#1e1e1e] hover:bg-[#252525] text-[9px] text-gray-300 hover:text-violet-400 transition-colors">{p}</button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── LOGO PANEL ─────────────────────────────────────────────────── */
function LogoPanel({ logo, onImport, onUpdate, onRemove }) {
  const fileRef = useRef()
  const POS = [
    { id:'top-left',   s:'↖' },{ id:'top-center',  s:'↑' },{ id:'top-right',   s:'↗' },
    { id:'mid-left',   s:'←' },{ id:'center',       s:'●' },{ id:'mid-right',   s:'→' },
    { id:'bot-left',   s:'↙' },{ id:'bot-center',   s:'↓' },{ id:'bot-right',   s:'↘' },
  ]
  return (
    <div className="space-y-3">
      <input ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={e=>{ if(e.target.files[0]) onImport(e.target.files[0]); e.target.value='' }}/>
      {!logo.url ? (
        <button onClick={() => fileRef.current.click()}
          className="w-full flex flex-col items-center gap-2 py-8 rounded-xl border-2 border-dashed border-violet-500/40 text-violet-400 hover:border-violet-500/70 hover:bg-violet-500/5 transition-all">
          <FiImage size={28}/>
          <div className="text-center">
            <p className="text-[12px] font-bold">Upload Logo / Watermark</p>
            <p className="text-[9px] text-gray-500 mt-0.5">PNG with transparency recommended</p>
          </div>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#1e1e1e] border border-[#2a2a2a]">
            <div className="w-12 h-12 rounded-lg bg-[#2a2a2a] flex items-center justify-center overflow-hidden border border-[#333]">
              <img src={logo.url} className="max-w-full max-h-full object-contain p-1"/>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-gray-200 font-semibold truncate">{logo.name}</p>
              <p className="text-[9px] text-green-500 flex items-center gap-1 mt-0.5"><FiCheck size={9}/> Active watermark</p>
            </div>
            <button onClick={onRemove} className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:text-red-400 hover:bg-red-400/10 transition-colors"><FiTrash2 size={11}/></button>
          </div>
          <div className="flex items-center justify-between">
            <div><p className="text-[11px] text-gray-200 font-semibold">Show on Video</p><p className="text-[9px] text-gray-600">Every frame including export</p></div>
            <Toggle on={logo.enabled} onChange={v => onUpdate('enabled', v)}/>
          </div>
          <div><PLabel>Position</PLabel>
            <div className="grid grid-cols-3 gap-1">
              {POS.map(p => (
                <button key={p.id} onClick={() => onUpdate('position', p.id)}
                  className={`h-9 rounded-lg text-lg transition-all font-bold ${logo.position===p.id?'bg-violet-600 text-white shadow-lg shadow-violet-500/20':'bg-[#1e1e1e] text-gray-500 hover:bg-[#252525]'}`}>
                  {p.s}
                </button>
              ))}
            </div>
          </div>
          <Slider label="Logo Size" value={Math.round(logo.scale*100)} min={3} max={50} onChange={v => onUpdate('scale', v/100)} unit="%"/>
          <Slider label="Opacity"   value={Math.round(logo.opacity*100)} min={10} max={100} onChange={v => onUpdate('opacity', v/100)} unit="%" accent="#a78bfa"/>
          <button onClick={() => fileRef.current.click()} className="w-full py-1.5 rounded-lg bg-[#1e1e1e] hover:bg-[#252525] text-[10px] text-gray-400 hover:text-white border border-[#2a2a2a] transition-colors flex items-center justify-center gap-1.5">
            <FiUploadCloud size={10}/> Change Logo
          </button>
        </div>
      )}
    </div>
  )
}

/* ─── MEDIA PANEL ────────────────────────────────────────────────── */
function MediaPanel({ mediaLibrary, onImport, onAddToTimeline, leftTab, setLeftTab, logo, onLogoImport, onLogoUpdate, onLogoRemove, selectedClip, updateClip }) {
  const fileRef = useRef()
  const TABS = [
    { id:'media', Icon:FiFilm,       label:'Media' },
    { id:'logo',  Icon:FiImage,      label:'Logo' },
    { id:'ai',    Icon:FaMagic,      label:'AI' },
    { id:'fx',    Icon:FiAperture,   label:'FX' },
    { id:'audio', Icon:FaHeadphones, label:'Audio' },
  ]
  return (
    <div className="flex flex-col h-full bg-[#111] border-r border-[#1e1e1e]" style={{width:LEFT_W}}>
      <div className="flex border-b border-[#1e1e1e] shrink-0">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setLeftTab(t.id)}
            className={`flex-1 flex flex-col items-center py-2 gap-0.5 relative transition-colors ${leftTab===t.id?'text-violet-400':'text-gray-600 hover:text-gray-400'}`}>
            {leftTab===t.id && <motion.div layoutId="tab-indicator" className="absolute inset-x-0 bottom-0 h-0.5 bg-violet-500"/>}
            <t.Icon size={13}/>
            <span className="text-[8px] font-bold uppercase tracking-wider">{t.label}</span>
            {t.id==='logo' && logo.url && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-green-400"/>}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
        {leftTab==='media' && (
          <>
            <input ref={fileRef} type="file" accept="video/*,audio/*,image/*" multiple className="hidden"
              onChange={e=>{ onImport([...e.target.files]); e.target.value='' }}/>
            <button onClick={() => fileRef.current.click()}
              className="w-full py-3 rounded-xl border-2 border-dashed border-violet-500/40 text-violet-400 text-[11px] font-bold flex items-center justify-center gap-2 hover:border-violet-500/70 hover:bg-violet-500/5 transition-all">
              <FiUploadCloud size={16}/> Import Media
            </button>
            {mediaLibrary.length === 0 ? (
              <div className="space-y-2">
                <div className="text-center py-4">
                  <FiFilm size={28} className="text-gray-700 mx-auto mb-2"/>
                  <p className="text-[11px] text-gray-500 font-semibold">No media yet</p>
                </div>
                <div className="bg-[#1a1a1a] rounded-xl p-3 space-y-2 border border-[#252525]">
                  <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Quick Start</p>
                  {[['1','Import','Click Import Media above'],['2','Add','Click file thumbnail to add to timeline'],['3','Edit','Click a clip on timeline to edit'],['4','Export','Click Export when ready']].map(([n,t,d]) => (
                    <div key={n} className="flex items-start gap-2">
                      <div className="w-4 h-4 rounded-full bg-violet-600/30 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[8px] font-bold text-violet-400">{n}</span>
                      </div>
                      <div><p className="text-[9px] font-semibold text-gray-300">{t}</p><p className="text-[9px] text-gray-600">{d}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between mb-1">
                  <PLabel>Library ({mediaLibrary.length})</PLabel>
                  <span className="text-[8px] text-gray-600 mb-1.5">Click → adds to timeline</span>
                </div>
                {mediaLibrary.map(item => (
                  <motion.div key={item.id} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}}
                    onClick={() => onAddToTimeline(item)}
                    className="flex items-center gap-2 p-2 rounded-xl bg-[#1a1a1a] hover:bg-[#222] cursor-pointer group border border-transparent hover:border-violet-500/30 transition-all active:scale-[0.98]">
                    <div className="w-12 h-8 rounded-lg bg-[#252525] flex items-center justify-center shrink-0 overflow-hidden border border-[#333]">
                      {item.thumbnail ? <img src={item.thumbnail} className="w-full h-full object-cover rounded-lg"/> :
                       item.type==='audio' ? <FiMusic size={14} className="text-green-500"/> : <FiImage size={14} className="text-blue-500"/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-gray-200 truncate font-semibold">{item.name}</p>
                      <p className="text-[9px] text-gray-500 tabular-nums">{fmtTime(item.duration||0)} · {item.type}</p>
                    </div>
                    <div className="w-7 h-7 rounded-lg bg-violet-600/20 group-hover:bg-violet-600 flex items-center justify-center transition-all shrink-0">
                      <FiPlus size={13} className="text-violet-400 group-hover:text-white"/>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
        {leftTab==='logo'  && <LogoPanel logo={logo} onImport={onLogoImport} onUpdate={onLogoUpdate} onRemove={onLogoRemove}/>}
        {leftTab==='ai'    && <AiPanel/>}
        {leftTab==='fx'    && <FxPanel selectedClip={selectedClip} updateClip={updateClip}/>}
        {leftTab==='audio' && <AudioFxPanel/>}
      </div>
    </div>
  )
}

/* ─── INSPECTOR PANEL ────────────────────────────────────────────── */
function InspectorPanel({ clip, updateClip, onDelete, onOpenCutter, onFitFrame }) {
  if (!clip) return (
    <div className="flex flex-col h-full bg-[#111] border-l border-[#1e1e1e]" style={{width:RIGHT_W}}>
      <div className="px-3 py-2.5 border-b border-[#1e1e1e] shrink-0">
        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Inspector</p>
      </div>
      <div className="p-3 space-y-3">
        <div className="text-center py-4">
          <FiLayers size={20} className="text-gray-700 mx-auto mb-2"/>
          <p className="text-[11px] text-gray-500 font-semibold">No clip selected</p>
          <p className="text-[9px] text-gray-700 mt-0.5">Click a clip on the timeline</p>
        </div>
        <div className="bg-violet-600/10 border border-violet-500/20 rounded-xl p-3">
          <p className="text-[9px] font-bold text-violet-400 mb-2">💡 Pro Tips</p>
          <ul className="space-y-1 text-[9px] text-gray-400 leading-relaxed">
            <li>• Drag clip <span className="text-violet-300">edges</span> to trim length</li>
            <li>• Drag clip <span className="text-violet-300">body</span> to reposition</li>
            <li>• FX tab → click filter to <span className="text-violet-300">apply</span></li>
            <li>• Use <span className="text-violet-300">Logo tab</span> for watermark</li>
            <li>• <span className="font-mono text-violet-300">Space</span> = play/pause</li>
            <li>• <span className="font-mono text-violet-300">✂ Split</span> = cut at playhead</li>
          </ul>
        </div>
      </div>
    </div>
  )

  const u = (k, v) => updateClip(clip.id, k, v)

  return (
    <div className="flex flex-col h-full bg-[#111] border-l border-[#1e1e1e] overflow-y-auto" style={{width:RIGHT_W}}>
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[#1e1e1e] shrink-0">
        <div className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold"
          style={{background: CLIP_GRAD[clip.type]?.[0] || '#6d28d9'}}>
          {clip.type==='video'?'🎬':clip.type==='audio'?'🎵':clip.type==='text'?'T':'🖼'}
        </div>
        <p className="text-[11px] font-semibold text-gray-200 flex-1 truncate">{clip.name}</p>
        <button onClick={() => onDelete(clip.id)} className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:text-red-400 hover:bg-red-400/10 transition-colors">
          <FiTrash2 size={11}/>
        </button>
      </div>

      {(clip.type==='video'||clip.type==='image') && (
        <Section title="Transform" icon={FiMove}>
          <Slider label="X Offset"   value={Math.round((clip.x||0)*100)}    min={-100} max={100} onChange={v=>u('x',v/100)}      unit="%"/>
          <Slider label="Y Offset"   value={Math.round((clip.y||0)*100)}    min={-100} max={100} onChange={v=>u('y',v/100)}      unit="%"/>
          <Slider label="Scale"      value={Math.round((clip.scaleX||1)*100)} min={10} max={300} onChange={v=>{u('scaleX',v/100);u('scaleY',v/100)}} unit="%"/>
          <Slider label="Rotation"   value={clip.rotation||0}               min={-180} max={180} onChange={v=>u('rotation',v)}   unit="°"/>
          <Slider label="Opacity"    value={Math.round((clip.opacity??1)*100)} min={0} max={100} onChange={v=>u('opacity',v/100)} unit="%"/>
          {clip.type==='video' && onFitFrame && (
            <button onClick={onFitFrame}
              className="w-full mt-1.5 py-1.5 rounded-lg bg-[#1a1a1a] hover:bg-violet-600/20 border border-[#252525] hover:border-violet-500/40 text-[10px] text-gray-400 hover:text-violet-300 transition-all flex items-center justify-center gap-1.5">
              <FiMaximize2 size={10}/> Fit Canvas to Video
            </button>
          )}
        </Section>
      )}

      {(clip.type==='video'||clip.type==='image') && (
        <Section title="Color Grade" icon={FaPalette}>
          <div className="mb-2.5">
            <PLabel>Filter Preset</PLabel>
            <select value={clip.filterPreset||'none'} onChange={e=>u('filterPreset',e.target.value)}
              className="w-full bg-[#1a1a1a] text-[10px] text-gray-300 rounded-lg px-2 py-1.5 border border-[#2a2a2a] outline-none focus:border-violet-500">
              {FILTERS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </div>
          <Slider label="Brightness" value={clip.brightness||0} min={-100} max={100} onChange={v=>u('brightness',v)} accent="#f59e0b"/>
          <Slider label="Contrast"   value={clip.contrast||0}   min={-100} max={100} onChange={v=>u('contrast',v)}   accent="#3b82f6"/>
          <Slider label="Saturation" value={clip.saturation||0} min={-100} max={100} onChange={v=>u('saturation',v)} accent="#10b981"/>
          <Slider label="Hue Shift"  value={clip.hue||0}        min={-180} max={180} onChange={v=>u('hue',v)}        accent="#ec4899" unit="°"/>
          <button onClick={()=>{u('brightness',0);u('contrast',0);u('saturation',0);u('hue',0);u('filterPreset','none')}}
            className="w-full mt-1 py-1 rounded text-[9px] text-gray-600 hover:text-gray-300 hover:bg-[#1e1e1e] transition-colors">
            ↺ Reset Color
          </button>
        </Section>
      )}

      {clip.type==='video' && (
        <Section title="Speed" icon={FiClock} open={false}>
          <Slider label="Playback" value={clip.speed||1} min={0.25} max={4} step={0.05} onChange={v=>u('speed',v)} unit="x" accent="#a78bfa"/>
          <div className="flex gap-1 flex-wrap mt-1">
            {[0.25,0.5,1,1.5,2,4].map(s=>(
              <button key={s} onClick={()=>u('speed',s)}
                className={`px-2 py-0.5 rounded text-[9px] font-mono transition-colors ${(clip.speed||1)===s?'bg-violet-600 text-white':'bg-[#1a1a1a] text-gray-500 hover:bg-[#222]'}`}>
                {s}x
              </button>
            ))}
          </div>
          <p className="text-[9px] text-gray-600 mt-1.5">Speed change adjusts video.playbackRate</p>
        </Section>
      )}

      {(clip.type==='video'||clip.type==='image') && (
        <Section title="Transitions" icon={FiLayers} open={false}>
          <div className="mb-2"><PLabel>In</PLabel>
            <div className="grid grid-cols-3 gap-1">
              {TRANSITIONS.map(t=>(
                <button key={t.id} onClick={()=>u('transitionIn',t.id)}
                  className={`py-1.5 rounded text-[9px] transition-colors ${clip.transitionIn===t.id?'bg-violet-600 text-white':'bg-[#1a1a1a] text-gray-500 hover:bg-[#222]'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div><PLabel>Out</PLabel>
            <div className="grid grid-cols-3 gap-1">
              {TRANSITIONS.map(t=>(
                <button key={t.id} onClick={()=>u('transitionOut',t.id)}
                  className={`py-1.5 rounded text-[9px] transition-colors ${clip.transitionOut===t.id?'bg-violet-600 text-white':'bg-[#1a1a1a] text-gray-500 hover:bg-[#222]'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <Slider label="Duration" value={clip.transitionDuration||0.5} min={0.1} max={2} step={0.1} onChange={v=>u('transitionDuration',v)} unit="s" accent="#a78bfa"/>
        </Section>
      )}

      {(clip.type==='video'||clip.type==='audio') && (
        <Section title="Audio" icon={FiVolume2} open={clip.type==='audio'}>
          <Slider label="Volume"   value={Math.round((clip.volume||1)*100)} min={0} max={150} onChange={v=>u('volume',v/100)} unit="%" accent="#10b981"/>
          <Slider label="Fade In"  value={clip.fadeIn||0}  min={0} max={5} step={0.1} onChange={v=>u('fadeIn',v)}  unit="s" accent="#0ea5e9"/>
          <Slider label="Fade Out" value={clip.fadeOut||0} min={0} max={5} step={0.1} onChange={v=>u('fadeOut',v)} unit="s" accent="#f97316"/>
          <div className="flex items-center justify-between mt-2">
            <p className="text-[10px] text-gray-400">Mute</p>
            <Toggle on={clip.muted||false} onChange={v=>u('muted',v)}/>
          </div>
          {clip.type==='audio' && onOpenCutter && (
            <button onClick={()=>onOpenCutter(clip)}
              className="w-full mt-2 py-1.5 rounded-lg bg-[#1a1a1a] hover:bg-emerald-600/20 border border-[#252525] hover:border-emerald-500/40 text-[10px] text-gray-400 hover:text-emerald-400 transition-all flex items-center justify-center gap-1.5">
              <FiScissors size={10}/> Open Audio Cutter
            </button>
          )}
        </Section>
      )}

      {clip.type==='text' && (
        <Section title="Text" icon={FaFont} open>
          <textarea value={clip.text} onChange={e=>u('text',e.target.value)} rows={3}
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-2 py-2 text-[11px] text-gray-200 resize-none outline-none focus:border-violet-500 transition-colors mb-2"/>
          <PLabel>Font Family</PLabel>
          <select value={clip.fontFamily} onChange={e=>u('fontFamily',e.target.value)}
            className="w-full bg-[#1a1a1a] text-[10px] text-gray-300 rounded-lg px-2 py-1.5 border border-[#2a2a2a] outline-none mb-2">
            {FONTS.map(f=><option key={f} value={f}>{f}</option>)}
          </select>
          <Slider label="Font Size" value={clip.fontSize||72} min={16} max={240} onChange={v=>u('fontSize',v)} unit="px"/>
          <div className="flex items-center gap-2 mt-1.5 mb-1.5">
            <span className="text-[10px] text-gray-400 flex-1">Text Color</span>
            <label className="relative cursor-pointer">
              <div className="w-6 h-6 rounded border-2 border-[#333]" style={{background:clip.fontColor||'#fff'}}/>
              <input type="color" value={clip.fontColor||'#ffffff'} onChange={e=>u('fontColor',e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"/>
            </label>
            <span className="text-[9px] text-gray-600 w-[48px]">{clip.fontColor||'#ffffff'}</span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] text-gray-400 flex-1">Bold</span>
            <Toggle on={clip.fontWeight==='bold'} onChange={v=>u('fontWeight',v?'bold':'normal')}/>
          </div>
          <PLabel>Animation</PLabel>
          <div className="grid grid-cols-3 gap-1">
            {TEXT_ANIMS.map(a=>(
              <button key={a.id} onClick={()=>u('textAnimation',a.id)}
                className={`py-1 rounded text-[8px] font-semibold transition-colors ${clip.textAnimation===a.id?'bg-violet-600 text-white':'bg-[#1a1a1a] text-gray-500 hover:bg-[#222]'}`}>
                {a.label}
              </button>
            ))}
          </div>
          <div className="mt-2">
            <PLabel>Y Position</PLabel>
            <Slider label="Vertical" value={Math.round((clip.ty||0.82)*100)} min={5} max={95} onChange={v=>u('ty',v/100)} unit="%"/>
          </div>
        </Section>
      )}

      <Section title="Timing" icon={FiClock} open={false}>
        {[['Start', fmtTime(clip.startTime)],['Duration', fmtTime(clip.duration)],['End', fmtTime(clip.startTime+clip.duration)]].map(([l,v]) => (
          <div key={l} className="flex items-center justify-between py-1">
            <span className="text-[10px] text-gray-500">{l}</span>
            <span className="text-[10px] text-gray-300 font-mono tabular-nums">{v}</span>
          </div>
        ))}
      </Section>
    </div>
  )
}

/* ─── PREVIEW PANEL ──────────────────────────────────────────────── */
function PreviewPanel({ canvasRef, videoRefs, currentTime, duration, playing, volume, onPlay, onPause, onSeek, onVolumeChange, aspectRatio, setAspectRatio, clips }) {
  const ar = CANVAS_SIZES[aspectRatio] || CANVAS_SIZES['16:9']
  const ratio = ar.w / ar.h

  return (
    <div className="flex-1 flex flex-col bg-[#0a0a0a] min-w-0">
      {/* Canvas container - fills space, maintains aspect ratio */}
      <div className="flex-1 flex items-center justify-center p-3 relative overflow-hidden">
        <div className="relative shadow-2xl shadow-black/80" style={{maxHeight:'100%', aspectRatio:`${ar.w}/${ar.h}`, height:'100%', width:`calc(100% * ${ratio > 1 ? ratio : '1'})`, maxWidth: ratio > 1 ? '100%' : `calc(100% * ${ratio})`}}>
          <canvas ref={canvasRef}
            className="block w-full h-full"
            style={{imageRendering:'crisp-edges', display:'block'}}/>
          {/* Hidden video elements */}
          {clips.filter(c=>c.type==='video'&&c.url).map(c=>(
            <video key={c.id} ref={el=>{ if(el) videoRefs.current[c.id]=el }}
              src={c.url} preload="metadata" style={{display:'none'}} crossOrigin="anonymous"
              playsInline muted={c.muted}/>
          ))}
          {/* Hidden audio elements */}
          {clips.filter(c=>c.type==='audio'&&c.url).map(c=>(
            <audio key={c.id} ref={el=>{ if(el) videoRefs.current[c.id]=el }}
              src={c.url} preload="metadata" style={{display:'none'}}/>
          ))}
          {/* Timecode */}
          <div className="absolute top-2 left-2 bg-black/75 rounded-md px-2 py-0.5 backdrop-blur-sm">
            <span className="text-[10px] font-mono text-white tabular-nums">{fmtTime(currentTime)}</span>
          </div>
          {/* Empty state */}
          {clips.length===0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <FiFilm size={40} className="text-gray-800 mb-3"/>
              <p className="text-[12px] text-gray-700 font-semibold">Import & add media to begin</p>
              <p className="text-[10px] text-gray-800 mt-1">Use the Media panel on the left</p>
            </div>
          )}
        </div>
      </div>

      {/* Transport controls */}
      <div className="border-t border-[#1a1a1a] bg-[#0e0e0e] px-4 py-2.5 shrink-0 space-y-2">
        {/* Scrub bar */}
        <div className="group relative h-2 rounded-full bg-[#252525] cursor-pointer"
          onClick={e=>{
            const r = e.currentTarget.getBoundingClientRect()
            onSeek(((e.clientX-r.left)/r.width)*duration)
          }}>
          <div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-pink-500 transition-all pointer-events-none"
            style={{width:`${(currentTime/Math.max(duration,0.001))*100}%`}}/>
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
            style={{left:`${(currentTime/Math.max(duration,0.001))*100}%`}}/>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button onClick={()=>onSeek(0)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#1e1e1e] transition-colors"><FiSkipBack size={13}/></button>
            <button onClick={playing?onPause:onPlay}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/30 transition-all hover:scale-105">
              {playing?<FiPause size={16}/>:<FiPlay size={16} className="ml-0.5"/>}
            </button>
            <button onClick={()=>onSeek(duration)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#1e1e1e] transition-colors"><FiSkipForward size={13}/></button>
          </div>
          <span className="text-[11px] font-mono text-gray-300 tabular-nums">{fmtTime(currentTime)} <span className="text-gray-600">/</span> {fmtTime(duration)}</span>
          <div className="flex items-center gap-1.5 ml-auto">
            <FiVolume2 size={12} className="text-gray-600"/>
            <input type="range" min={0} max={1} step={0.01} value={volume}
              onChange={e=>onVolumeChange(Number(e.target.value))}
              className="w-16 h-1 accent-violet-500 cursor-pointer"/>
          </div>
          <div className="flex gap-0.5 ml-2">
            {ASPECT_RATIOS.map(a=>(
              <button key={a.id} onClick={()=>setAspectRatio(a.id)}
                className={`px-1.5 py-0.5 rounded text-[8px] font-mono transition-colors ${a.id===aspectRatio?'bg-violet-600 text-white':'bg-[#1a1a1a] text-gray-600 hover:text-gray-300'}`}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── TIMELINE CLIP ──────────────────────────────────────────────── */
function TlClip({ clip, pxPerSec, isSelected, onSelect, onMove, onResize, onDelete }) {
  const left = clip.startTime * pxPerSec
  const width = Math.max(clip.duration * pxPerSec, 16)
  const [g1, g2] = CLIP_GRAD[clip.type] || ['#4f46e5','#7c3aed']
  const isDragging = useRef(false)

  function startDrag(e, mode) {
    e.stopPropagation()
    onSelect(clip.id)
    isDragging.current = true
    const startX = e.clientX
    const origStart = clip.startTime
    const origDur = clip.duration

    const onMove = ev => {
      const dx = (ev.clientX - startX) / pxPerSec
      if (mode==='move')         onMove_(clip.id, Math.max(0, origStart + dx))
      else if (mode==='left')  { onResize(clip.id, Math.max(0, origStart+dx), Math.max(0.1, origDur-dx)) }
      else if (mode==='right')   onResize(clip.id, origStart, Math.max(0.1, origDur+dx))
    }
    const onUp = () => {
      isDragging.current = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  // rename internal to avoid confusion
  function onMove_(id, st) { onMove(id, st) }

  return (
    <div onMouseDown={e=>startDrag(e,'move')}
      style={{ left, width, background:`linear-gradient(135deg,${g1},${g2})`, top:4, height:TRACK_H-8, position:'absolute' }}
      className={`rounded-lg cursor-grab active:cursor-grabbing select-none group transition-shadow ${isSelected?'ring-2 ring-white/80 shadow-lg shadow-black/40':'hover:ring-1 hover:ring-white/30'}`}>
      {/* Left trim handle */}
      <div onMouseDown={e=>startDrag(e,'left')}
        className="absolute left-0 top-0 h-full w-3 cursor-w-resize z-10 rounded-l-lg hover:bg-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-0.5 h-4 rounded-full bg-white/60"/>
      </div>
      {/* Right trim handle */}
      <div onMouseDown={e=>startDrag(e,'right')}
        className="absolute right-0 top-0 h-full w-3 cursor-e-resize z-10 rounded-r-lg hover:bg-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-0.5 h-4 rounded-full bg-white/60"/>
      </div>
      {/* Audio waveform */}
      {clip.type==='audio' && clip.waveformPeaks && (
        <div className="absolute inset-x-3 inset-y-1 flex items-end gap-px overflow-hidden opacity-50">
          {clip.waveformPeaks.slice(0, Math.floor(width/2)).map((p,i) => (
            <div key={i} className="flex-1 bg-white/80 rounded-sm min-w-[1px]" style={{height:`${p*100}%`}}/>
          ))}
        </div>
      )}
      {/* Label */}
      <div className="absolute inset-x-3 top-1 bottom-1 flex items-center overflow-hidden pointer-events-none">
        <span className="text-[10px] text-white font-semibold truncate drop-shadow-sm">{clip.name}</span>
        {width > 80 && (
          <span className="text-[8px] text-white/60 font-mono ml-1.5 tabular-nums">{fmtTime(clip.duration)}</span>
        )}
      </div>
      {/* Delete button */}
      {isSelected && (
        <button onMouseDown={e=>{e.stopPropagation();onDelete(clip.id)}}
          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 hover:bg-red-400 flex items-center justify-center z-20 shadow-sm">
          <FiX size={8} className="text-white"/>
        </button>
      )}
    </div>
  )
}

/* ─── TIMELINE PANEL ─────────────────────────────────────────────── */
function TimelinePanel({ tracks, clips, currentTime, duration, pxPerSec, selectedClipId, onSelectClip, onMoveClip, onResizeClip, onDeleteClip, onSeek, onZoom, onToggleTrack, onAddTrack, onSplitClip }) {
  const scrollRef = useRef(null)
  const totalW = Math.max(duration * pxPerSec + 300, 1000)

  // Auto-scroll playhead into view
  useEffect(() => {
    const el = scrollRef.current
    if (!el || !currentTime) return
    const px = currentTime * pxPerSec
    if (px < el.scrollLeft || px > el.scrollLeft + el.clientWidth - 60)
      el.scrollLeft = Math.max(0, px - el.clientWidth / 3)
  }, [currentTime, pxPerSec])

  return (
    <div className="bg-[#0a0a0a] border-t border-[#1a1a1a] flex flex-col shrink-0" style={{height:TIMELINE_H}}>
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[#151515] shrink-0 bg-[#0d0d0d]">
        <span className="text-[9px] font-bold uppercase tracking-widest text-gray-600">Timeline</span>
        <div className="flex items-center gap-0.5 bg-[#151515] rounded-lg p-0.5">
          <button onClick={()=>onZoom(-15)} className="w-5 h-5 rounded flex items-center justify-center text-gray-500 hover:text-white transition-colors"><FiMinus size={9}/></button>
          <span className="text-[9px] font-mono text-gray-600 px-1 tabular-nums">{Math.round(pxPerSec)}</span>
          <button onClick={()=>onZoom(15)} className="w-5 h-5 rounded flex items-center justify-center text-gray-500 hover:text-white transition-colors"><FiPlus size={9}/></button>
        </div>
        <button onClick={()=>onZoom(0,'fit')} className="text-[9px] text-gray-600 hover:text-gray-300 px-1.5 py-0.5 rounded hover:bg-[#1a1a1a] transition-colors">Fit</button>
        <span className="text-[10px] font-mono text-violet-400 tabular-nums">{fmtTime(currentTime)}</span>
        <button onClick={onSplitClip}
          className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#1a1a1a] hover:bg-[#222] text-[9px] text-gray-400 hover:text-white transition-colors border border-[#252525]">
          <FiScissors size={9}/> Split
        </button>
        <div className="flex-1"/>
        <button onClick={onAddTrack} className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] text-[9px] text-gray-500 hover:text-gray-200 transition-colors">
          <FiPlus size={9}/> Add Track
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Track headers */}
        <div className="flex flex-col shrink-0 border-r border-[#151515] bg-[#0d0d0d]" style={{width:96}}>
          <div style={{height:RULER_H}} className="border-b border-[#151515]"/>
          {tracks.map(tr => (
            <div key={tr.id} style={{height:TRACK_H}} className="flex items-center gap-1 px-2 border-b border-[#121212]">
              <span className="text-[8px] font-bold uppercase tracking-wider text-gray-600 flex-1 truncate">{tr.label}</span>
              <button onClick={()=>onToggleTrack(tr.id,'visible')} className={`transition-colors ${tr.visible?'text-gray-600 hover:text-gray-400':'text-[#2a2a2a] hover:text-gray-600'}`}>
                {tr.visible?<FiEye size={9}/>:<FiEyeOff size={9}/>}
              </button>
              {tr.type==='audio' && (
                <button onClick={()=>onToggleTrack(tr.id,'muted')} className={`transition-colors ${tr.muted?'text-red-500':'text-gray-600 hover:text-gray-400'}`}>
                  {tr.muted?<FiVolumeX size={9}/>:<FiVolume2 size={9}/>}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Scrollable track area */}
        <div ref={scrollRef} className="flex-1 overflow-x-auto overflow-y-hidden">
          <div style={{width:totalW, position:'relative', minHeight:'100%'}}>
            {/* Ruler */}
            <div style={{height:RULER_H, position:'sticky', top:0, zIndex:10, background:'#0a0a0a', borderBottom:'1px solid #151515'}}
              onClick={e=>{
                const r = e.currentTarget.getBoundingClientRect()
                onSeek(Math.max(0,(e.clientX-r.left)/pxPerSec))
              }} className="cursor-pointer">
              {Array.from({length:Math.ceil(duration)+2},(_, i)=>{
                const major = i%5===0
                return (
                  <div key={i} className="absolute top-0 bottom-0" style={{left:i*pxPerSec}}>
                    <div className={`absolute bottom-0 w-px ${major?'h-full bg-[#252525]':'h-1.5 bg-[#1e1e1e]'}`}/>
                    {major && <span className="absolute top-1 left-1 text-[8px] font-mono text-gray-700">{fmtTime(i)}</span>}
                  </div>
                )
              })}
            </div>

            {/* Tracks */}
            {tracks.map(tr => (
              <div key={tr.id} style={{height:TRACK_H, borderBottom:'1px solid #111', position:'relative', background:'#080808'}}>
                {/* Beat grid lines */}
                {Array.from({length:Math.ceil(duration)+1},(_,i)=>(
                  <div key={i} className="absolute top-0 bottom-0 w-px opacity-30" style={{left:i*pxPerSec, background:i%5===0?'#222':'#151515'}}/>
                ))}
                {clips.filter(c=>c.trackId===tr.id&&tr.visible).map(c=>(
                  <TlClip key={c.id} clip={c} pxPerSec={pxPerSec}
                    isSelected={c.id===selectedClipId}
                    onSelect={onSelectClip} onMove={onMoveClip}
                    onResize={onResizeClip} onDelete={onDeleteClip}/>
                ))}
              </div>
            ))}

            {/* Playhead */}
            <div className="absolute top-0 bottom-0 pointer-events-none z-20" style={{left:currentTime*pxPerSec}}>
              <div className="w-px h-full bg-red-500/70"/>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500"
                style={{clipPath:'polygon(50% 100%,0 0,100% 0)'}}/>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── EXPORT MODAL ───────────────────────────────────────────────── */
function ExportModal({ onClose, canvasRef, duration, clips }) {
  const [quality, setQuality] = useState('1080p')
  const [exporting, setExporting] = useState(false)
  const [progress, setProgress] = useState(0)
  const recRef = useRef(null)
  const chunksRef = useRef([])

  const mimeTypes = ['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4']
  const supportedMime = mimeTypes.find(m => { try { return MediaRecorder.isTypeSupported(m) } catch { return false } }) || 'video/webm'

  async function doExport() {
    if (!canvasRef.current) return
    setExporting(true); setProgress(0)
    chunksRef.current = []
    try {
      const stream = canvasRef.current.captureStream(30)
      const bps = quality==='4k'?12000000:quality==='1080p'?6000000:3000000
      const rec = new MediaRecorder(stream, { mimeType: supportedMime, videoBitsPerSecond: bps })
      recRef.current = rec
      rec.ondataavailable = e => { if (e.data?.size > 0) chunksRef.current.push(e.data) }
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: supportedMime })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url; a.download = `export-${Date.now()}.webm`
        a.click(); URL.revokeObjectURL(url)
        setExporting(false); setProgress(100)
        toast.success('Export complete! ✅'); onClose()
      }
      rec.start(100)
      const totalMs = duration * 1000 + 1000
      let elapsed = 0
      const iv = setInterval(() => {
        elapsed += 250
        setProgress(Math.min(95, (elapsed / totalMs) * 100))
        if (elapsed >= totalMs) { clearInterval(iv); rec.stop() }
      }, 250)
    } catch {
      toast.error('Export failed — try Chrome or Edge')
      setExporting(false)
    }
  }

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm">
      <motion.div initial={{scale:0.92,opacity:0}} animate={{scale:1,opacity:1}}
        className="bg-[#141414] border border-[#252525] rounded-2xl p-6 w-[460px] shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-bold text-white flex items-center gap-2"><FiDownload size={14} className="text-violet-400"/> Export Video</h2>
          <button onClick={onClose} className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:text-white hover:bg-[#222] transition-colors"><FiX size={12}/></button>
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Quality</p>
            <div className="flex gap-2">
              {[{id:'720p',l:'720p',s:'HD'},{id:'1080p',l:'1080p',s:'Full HD'},{id:'4k',l:'4K',s:'Ultra HD'}].map(q=>(
                <button key={q.id} onClick={()=>setQuality(q.id)}
                  className={`flex-1 py-2.5 rounded-xl border text-center transition-all ${quality===q.id?'bg-violet-600/20 border-violet-500 text-violet-300':'border-[#2a2a2a] text-gray-400 hover:border-[#333]'}`}>
                  <p className="text-[12px] font-bold">{q.l}</p>
                  <p className="text-[9px] text-gray-600">{q.s}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="bg-[#0f0f0f] rounded-xl p-3 space-y-1.5 text-[10px]">
            {[['Duration', fmtTime(duration)],['Clips',`${clips.length}`],['FPS','30'],['Format','WebM (universal)'],['Codec', supportedMime.split(';')[0].split('/')[1]]].map(([l,v])=>(
              <div key={l} className="flex justify-between">
                <span className="text-gray-600">{l}</span>
                <span className="text-gray-300 font-mono">{v}</span>
              </div>
            ))}
          </div>
          {exporting && (
            <div>
              <div className="flex justify-between text-[10px] mb-1">
                <span className="text-gray-500">Rendering...</span>
                <span className="text-violet-400 font-mono">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#1e1e1e]">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-pink-500" style={{width:`${progress}%`}}/>
              </div>
            </div>
          )}
          <button onClick={doExport} disabled={exporting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-[13px] font-bold disabled:opacity-50 hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20">
            {exporting?<><FiActivity size={14} className="animate-spin"/> Exporting...</>:<><FiDownload size={14}/> Export Now</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── ADD TEXT MODAL ─────────────────────────────────────────────── */
function AddTextModal({ onClose, onAdd, tracks }) {
  const [text, setText] = useState('Your Text Here')
  const [trackId, setTrackId] = useState(tracks.find(t=>t.type==='video')?.id||tracks[0]?.id||'v1')
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <motion.div initial={{scale:0.92}} animate={{scale:1}}
        className="bg-[#141414] border border-[#252525] rounded-2xl p-5 w-[380px] shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[13px] font-bold text-white flex items-center gap-2"><FiType size={13} className="text-yellow-400"/> Add Text Overlay</h2>
          <button onClick={onClose} className="text-gray-600 hover:text-white transition-colors"><FiX size={13}/></button>
        </div>
        <textarea value={text} onChange={e=>setText(e.target.value)} rows={3}
          className="w-full bg-[#0f0f0f] border border-[#252525] rounded-xl px-3 py-2.5 text-[12px] text-white resize-none outline-none focus:border-violet-500 transition-colors mb-3"
          placeholder="Enter your text..."/>
        {tracks.length > 0 && (
          <div className="mb-3">
            <label className="text-[9px] font-bold text-gray-600 uppercase tracking-wider mb-1 block">Track</label>
            <select value={trackId} onChange={e=>setTrackId(e.target.value)}
              className="w-full bg-[#0f0f0f] border border-[#252525] rounded-lg px-2 py-1.5 text-[11px] text-gray-300 outline-none focus:border-violet-500">
              {tracks.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </div>
        )}
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl bg-[#1e1e1e] hover:bg-[#252525] text-[11px] text-gray-400 transition-colors">Cancel</button>
          <button onClick={()=>{ onAdd(text.trim()||'Text', trackId); onClose() }}
            className="flex-1 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-[11px] font-bold text-white transition-colors">
            Add to Timeline
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── AUDIO CUTTER MODAL ─────────────────────────────────────────── */
function AudioCutterModal({ clip, onClose, onConfirm }) {
  const fullDur = clip.sourceDuration || (clip.duration + (clip.trimStart || 0))
  const [trimStart, setTrimStart] = useState(clip.trimStart || 0)
  const [trimEnd, setTrimEnd]     = useState((clip.trimStart || 0) + clip.duration)
  const stateRef    = useRef({ trimStart, trimEnd, fullDur })
  const dragRef     = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => { stateRef.current = { trimStart, trimEnd, fullDur } }, [trimStart, trimEnd, fullDur])

  useEffect(() => {
    function onMove(e) {
      if (!dragRef.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      const t    = pct * stateRef.current.fullDur
      if (dragRef.current === 'left')
        setTrimStart(Math.max(0, Math.min(t, stateRef.current.trimEnd - 0.1)))
      else
        setTrimEnd(Math.min(stateRef.current.fullDur, Math.max(t, stateRef.current.trimStart + 0.1)))
    }
    function onUp() { dragRef.current = null }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [])

  const leftPct  = (trimStart / Math.max(fullDur, 0.001)) * 100
  const rightPct = (trimEnd   / Math.max(fullDur, 0.001)) * 100
  const selPct   = rightPct - leftPct
  const peaks    = clip.waveformPeaks || Array.from({ length: 80 }, (_, i) => 0.25 + 0.55 * Math.abs(Math.sin(i * 0.45)))

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-sm">
      <motion.div initial={{scale:0.92,opacity:0}} animate={{scale:1,opacity:1}}
        className="bg-[#141414] border border-[#252525] rounded-2xl p-6 w-[580px] shadow-2xl">

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <FiScissors size={14} className="text-emerald-400"/> Audio Cutter
            <span className="text-[10px] font-normal text-gray-500 ml-1 truncate max-w-[220px]">{clip.name}</span>
          </h2>
          <button onClick={onClose} className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:text-white hover:bg-[#222] transition-colors"><FiX size={12}/></button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {[['Source', fmtTime(fullDur)],['Trim In', fmtTime(trimStart)],['Trim Out', fmtTime(trimEnd)],['Selected', fmtTime(trimEnd-trimStart)]].map(([l,v])=>(
            <div key={l} className="bg-[#1a1a1a] rounded-xl p-2.5 text-center border border-[#252525]">
              <p className="text-[9px] text-gray-600 mb-0.5 uppercase tracking-wider">{l}</p>
              <p className="text-[11px] text-emerald-400 font-mono font-bold tabular-nums">{v}</p>
            </div>
          ))}
        </div>

        {/* Waveform */}
        <div ref={containerRef}
          className="relative h-32 bg-[#0a0a0a] rounded-xl overflow-hidden cursor-crosshair select-none border border-[#1e1e1e] mb-1">
          {/* Dimmed left */}
          <div className="absolute inset-y-0 left-0 bg-black/65 z-10 pointer-events-none" style={{width:`${leftPct}%`}}/>
          {/* Dimmed right */}
          <div className="absolute inset-y-0 right-0 bg-black/65 z-10 pointer-events-none" style={{width:`${100-rightPct}%`}}/>
          {/* Waveform bars */}
          <div className="absolute inset-0 flex items-center px-0.5 gap-px">
            {peaks.map((p, i) => {
              const pos = (i / peaks.length) * 100
              const inSel = pos >= leftPct && pos <= rightPct
              return <div key={i} className="flex-1 rounded-sm min-w-[2px]"
                style={{height:`${Math.max(4, p*88)}%`, background: inSel ? '#10b981' : '#2a2a2a'}}/>
            })}
          </div>
          {/* Selection border */}
          <div className="absolute inset-y-0 border-x-2 border-emerald-500/80 bg-emerald-500/5 z-10 pointer-events-none"
            style={{left:`${leftPct}%`, width:`${selPct}%`}}/>
          {/* Left handle */}
          <div className="absolute top-0 bottom-0 w-5 z-20 flex items-center justify-center cursor-ew-resize group"
            style={{left:`calc(${leftPct}% - 10px)`}}
            onMouseDown={e=>{e.preventDefault();e.stopPropagation();dragRef.current='left'}}>
            <div className="w-1 h-full bg-emerald-500 group-active:bg-emerald-300 rounded-full"/>
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 bg-emerald-600 rounded px-1 py-0.5 text-[8px] text-white font-mono whitespace-nowrap shadow-lg">
              {fmtTime(trimStart).slice(3)}
            </div>
          </div>
          {/* Right handle */}
          <div className="absolute top-0 bottom-0 w-5 z-20 flex items-center justify-center cursor-ew-resize group"
            style={{left:`calc(${rightPct}% - 10px)`}}
            onMouseDown={e=>{e.preventDefault();e.stopPropagation();dragRef.current='right'}}>
            <div className="w-1 h-full bg-emerald-500 group-active:bg-emerald-300 rounded-full"/>
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 bg-emerald-600 rounded px-1 py-0.5 text-[8px] text-white font-mono whitespace-nowrap shadow-lg">
              {fmtTime(trimEnd).slice(3)}
            </div>
          </div>
        </div>

        {/* Ruler */}
        <div className="flex justify-between mb-3 px-0.5">
          <span className="text-[9px] font-mono text-gray-700">{fmtTime(0).slice(3)}</span>
          <span className="text-[9px] font-mono text-gray-700">{fmtTime(fullDur/2).slice(3)}</span>
          <span className="text-[9px] font-mono text-gray-700">{fmtTime(fullDur).slice(3)}</span>
        </div>

        <p className="text-[10px] text-gray-600 text-center mb-3">Drag the <span className="text-emerald-400 font-semibold">green handles</span> to set in/out points · {fmtTime(trimEnd-trimStart)} selected</p>

        {/* Quick presets */}
        <div className="flex gap-1.5 mb-4">
          {[['Keep All',0,fullDur],['First Half',0,fullDur/2],['Second Half',fullDur/2,fullDur],['Middle',fullDur*0.25,fullDur*0.75]].map(([l,s,e])=>(
            <button key={l} onClick={()=>{setTrimStart(s);setTrimEnd(e)}}
              className="flex-1 py-1.5 rounded-lg bg-[#1e1e1e] hover:bg-[#252525] text-[9px] text-gray-400 hover:text-white border border-[#2a2a2a] transition-colors">
              {l}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-[#1e1e1e] hover:bg-[#252525] text-[11px] text-gray-400 transition-colors">Cancel</button>
          <button onClick={()=>{ onConfirm(trimStart, trimEnd); onClose() }}
            className="flex-[2] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-[11px] font-bold text-white transition-colors flex items-center justify-center gap-2">
            <FiCheck size={12}/> Apply Trim — keep {fmtTime(trimEnd-trimStart)}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── PUBLISH MODAL ──────────────────────────────────────────────── */
function PublishModal({ onClose, projectName }) {
  const [step, setStep]         = useState('select')
  const [platform, setPlatform] = useState(null)
  const [title, setTitle]       = useState(projectName || 'My Video')
  const [desc, setDesc]         = useState('')
  const [tags, setTags]         = useState('#VideoCreator #ContentCreator #Reels')
  const [publishing, setPublishing] = useState(false)
  const plat = SOCIAL_PLATFORMS.find(p => p.id === platform)

  function doPublish() {
    setPublishing(true)
    setTimeout(() => { setPublishing(false); setStep('success') }, 1800)
  }

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-sm">
      <motion.div initial={{scale:0.92,opacity:0}} animate={{scale:1,opacity:1}}
        className="bg-[#141414] border border-[#252525] rounded-2xl p-6 w-[500px] shadow-2xl max-h-[90vh] overflow-y-auto">

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <FiShare2 size={14} className="text-violet-400"/> Publish to Social Media
          </h2>
          <button onClick={onClose} className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:text-white hover:bg-[#222] transition-colors"><FiX size={12}/></button>
        </div>

        {step === 'select' && (
          <>
            <p className="text-[11px] text-gray-500 mb-4">Choose a platform to publish your video</p>
            <div className="grid grid-cols-3 gap-2.5 mb-5">
              {SOCIAL_PLATFORMS.map(p => (
                <button key={p.id} onClick={()=>{setPlatform(p.id);setStep('details')}}
                  className="flex flex-col items-center gap-2.5 p-4 rounded-xl border border-[#252525] hover:border-current transition-all hover:scale-[1.03] active:scale-[0.97] group"
                  style={{'--hover-color': p.color}}>
                  <div className="w-11 h-11 rounded-full flex items-center justify-center transition-colors group-hover:scale-110"
                    style={{background: p.bg, color: p.color}}>
                    <p.Icon size={20}/>
                  </div>
                  <span className="text-[11px] font-semibold text-gray-300">{p.label}</span>
                </button>
              ))}
            </div>
            <div className="bg-[#1a1a1a] border border-[#252525] rounded-xl p-3.5 flex gap-3">
              <FiGlobe size={14} className="text-violet-400 shrink-0 mt-0.5"/>
              <div>
                <p className="text-[10px] font-semibold text-gray-300 mb-0.5">Connect accounts for direct publishing</p>
                <p className="text-[9px] text-gray-600">
                  Go to <Link to="/social" onClick={onClose} className="text-violet-400 underline hover:text-violet-300">Social Accounts</Link> to link your profiles. You can also export the video and upload manually.
                </p>
              </div>
            </div>
          </>
        )}

        {step === 'details' && plat && (
          <>
            <div className="flex items-center gap-2 mb-4">
              <button onClick={()=>setStep('select')} className="text-gray-600 hover:text-gray-300 transition-colors p-1"><FiArrowLeft size={13}/></button>
              <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{background:plat.bg,color:plat.color}}><plat.Icon size={14}/></div>
              <span className="text-[13px] font-bold text-white">{plat.label}</span>
            </div>

            <div className="space-y-3 mb-4">
              <div>
                <label className="text-[9px] font-bold text-gray-600 uppercase tracking-wider mb-1.5 block">Video Title</label>
                <input value={title} onChange={e=>setTitle(e.target.value)}
                  className="w-full bg-[#0f0f0f] border border-[#252525] rounded-xl px-3 py-2.5 text-[12px] text-white outline-none focus:border-violet-500 transition-colors"/>
              </div>
              <div>
                <label className="text-[9px] font-bold text-gray-600 uppercase tracking-wider mb-1.5 block">Description</label>
                <textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={3}
                  className="w-full bg-[#0f0f0f] border border-[#252525] rounded-xl px-3 py-2.5 text-[12px] text-white resize-none outline-none focus:border-violet-500 transition-colors"
                  placeholder="Write a caption or description..."/>
              </div>
              <div>
                <label className="text-[9px] font-bold text-gray-600 uppercase tracking-wider mb-1.5 block">Hashtags</label>
                <input value={tags} onChange={e=>setTags(e.target.value)}
                  className="w-full bg-[#0f0f0f] border border-[#252525] rounded-xl px-3 py-2.5 text-[11px] text-white outline-none focus:border-violet-500 transition-colors"
                  placeholder="#tag1 #tag2"/>
              </div>
            </div>

            <div className="bg-amber-600/10 border border-amber-500/25 rounded-xl p-3 mb-4 flex gap-2.5">
              <FiUsers size={13} className="text-amber-400 shrink-0 mt-0.5"/>
              <p className="text-[10px] text-gray-400">
                <span className="text-amber-400 font-semibold">{plat.label} account not connected. </span>
                <Link to="/social" onClick={onClose} className="text-amber-300 underline">Connect it here</Link> to publish directly. Or export & upload manually.
              </p>
            </div>

            <div className="flex gap-2">
              <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-[#1e1e1e] hover:bg-[#252525] text-[11px] text-gray-400 transition-colors">Cancel</button>
              <button onClick={doPublish} disabled={publishing}
                className="flex-[2] py-2.5 rounded-xl text-[11px] font-bold text-white transition-all flex items-center justify-center gap-1.5 disabled:opacity-60 hover:opacity-90"
                style={{background:`linear-gradient(135deg,${plat.color},${plat.color}99)`}}>
                {publishing?<><FiActivity size={12} className="animate-spin"/> Publishing...</>:<><FiShare2 size={12}/> Publish to {plat.label}</>}
              </button>
            </div>
          </>
        )}

        {step === 'success' && plat && (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4 border border-green-500/30">
              <FiCheck size={28} className="text-green-400"/>
            </div>
            <p className="text-[16px] font-bold text-white mb-1">Published!</p>
            <p className="text-[12px] text-gray-300 mb-1">"{title}"</p>
            <p className="text-[11px] text-gray-600 mb-6">Sent to {plat.label} for processing. Check your account for status.</p>
            <div className="flex gap-2">
              <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-[#1e1e1e] hover:bg-[#252525] text-[11px] text-gray-300 transition-colors">Done</button>
              <button onClick={()=>setStep('select')} className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-[11px] font-bold text-white transition-colors">Publish Elsewhere</button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

/* ══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════ */
export default function VideoEditorPro() {
  const [mediaLibrary, setMediaLibrary] = useState([])
  const [clips, setClips]               = useState([])
  const [tracks, setTracks]             = useState([
    makeTrack('v1','video','Video 1'),
    makeTrack('v2','video','Video 2'),
    makeTrack('a1','audio','Audio 1'),
    makeTrack('a2','audio','Audio 2'),
  ])
  const [selectedClipId, setSelectedClipId] = useState(null)
  const [currentTime, setCurrentTime]       = useState(0)
  const [playing, setPlaying]               = useState(false)
  const [volume, setVolume]                 = useState(0.85)
  const [aspectRatio, setAspectRatio]       = useState('16:9')
  const [pxPerSec, setPxPerSec]             = useState(80)
  const [leftTab, setLeftTab]               = useState('media')
  const [showExport, setShowExport]         = useState(false)
  const [showAddText, setShowAddText]       = useState(false)
  const [projectName, setProjectName]       = useState('Untitled Project')
  const [editingName, setEditingName]       = useState(false)
  const [history, setHistory]               = useState([[]])
  const [historyIdx, setHistoryIdx]         = useState(0)
  const [logo, setLogo]                     = useState({ url:null, imgEl:null, name:'', position:'top-right', scale:0.12, opacity:0.9, enabled:true })
  const [showAudioCutter, setShowAudioCutter] = useState(false)
  const [audioCutterClip, setAudioCutterClip] = useState(null)
  const [showPublish, setShowPublish]         = useState(false)

  const canvasRef    = useRef(null)
  const videoRefs    = useRef({})
  const rafRef       = useRef(null)
  const playingRef   = useRef(false)
  const ctRef        = useRef(0)
  const clipsRef     = useRef(clips)
  const volumeRef    = useRef(volume)
  const logoRef      = useRef(logo)
  const aspectRef    = useRef(aspectRatio)

  /* keep refs synced */
  useEffect(() => { clipsRef.current = clips }, [clips])
  useEffect(() => { volumeRef.current = volume }, [volume])
  useEffect(() => { logoRef.current = logo }, [logo])
  useEffect(() => { aspectRef.current = aspectRatio }, [aspectRatio])

  const duration = useMemo(() => Math.max(10, ...clips.map(c => c.startTime + c.duration), 0), [clips])
  const selectedClip = useMemo(() => clips.find(c => c.id === selectedClipId) || null, [clips, selectedClipId])

  /* ── Canvas: set dimensions when aspect ratio changes ─────────── */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const sz = CANVAS_SIZES[aspectRatio] || CANVAS_SIZES['16:9']
    canvas.width  = sz.w
    canvas.height = sz.h
  }, [aspectRatio])

  /* ── Canvas render ───────────────────────────────────────────── */
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx   = canvas.getContext('2d')
    const W     = canvas.width
    const H     = canvas.height
    const t     = ctRef.current

    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, W, H)

    const active = clipsRef.current.filter(c =>
      c.startTime <= t && c.startTime + c.duration > t
    )

    active.forEach(clip => {
      if (clip.type === 'video') {
        const el = videoRefs.current[clip.id]
        if (!el || el.readyState < 2) return
        ctx.save()
        const filter = buildFilter(clip)
        if (filter && filter !== 'none') ctx.filter = filter

        ctx.globalAlpha = clip.opacity ?? 1

        // transition fade-in
        if (clip.transitionIn === 'fade') {
          const td = clip.transitionDuration || 0.5
          ctx.globalAlpha *= Math.min(1, (t - clip.startTime) / td)
        }
        // transition fade-out
        if (clip.transitionOut === 'fade') {
          const td = clip.transitionDuration || 0.5
          const timeLeft = clip.startTime + clip.duration - t
          ctx.globalAlpha *= Math.min(1, timeLeft / td)
        }

        // preserve original aspect ratio (contain / letterbox)
        const vw = el.videoWidth  || W
        const vh = el.videoHeight || H
        const vRatio = vw / vh
        const cRatio = W / H
        let dw, dh
        if (vRatio > cRatio) {
          dw = W * (clip.scaleX || 1)
          dh = dw / vRatio
        } else {
          dh = H * (clip.scaleY || 1)
          dw = dh * vRatio
        }
        const cx = W / 2 + (clip.x || 0) * W
        const cy = H / 2 + (clip.y || 0) * H

        ctx.translate(cx, cy)
        ctx.rotate(((clip.rotation || 0) * Math.PI) / 180)
        ctx.drawImage(el, -dw / 2, -dh / 2, dw, dh)
        ctx.restore()

      } else if (clip.type === 'text') {
        ctx.save()
        const localT = t - clip.startTime
        let alpha = clip.opacity ?? 1

        if (clip.textAnimation === 'fade')   alpha *= Math.min(1, localT * 3)
        if (clip.textAnimation === 'glow')  { ctx.shadowColor = clip.fontColor || '#fff'; ctx.shadowBlur = 15 + 10 * Math.sin(localT * 4) }

        ctx.globalAlpha = alpha
        ctx.font = `${clip.fontWeight||'bold'} ${clip.fontSize||72}px "${clip.fontFamily||'Arial'}", sans-serif`
        ctx.textAlign  = (clip.textAlign  || 'center')
        ctx.textBaseline = 'middle'

        let x = (clip.tx ?? 0.5) * W
        let y = (clip.ty ?? 0.82) * H

        if (clip.textAnimation === 'slideUp')  y += (1 - Math.min(1, localT * 2.5)) * 80
        if (clip.textAnimation === 'bounce')   y += Math.sin(localT * 8) * 6 * Math.max(0, 1 - localT)

        const lines = (clip.text || '').split('\n')
        const lineH = (clip.fontSize || 72) * 1.25
        lines.forEach((line, i) => {
          const ly = y + (i - (lines.length - 1) / 2) * lineH
          if (clip.textStroke !== false) {
            ctx.strokeStyle = clip.strokeColor || 'rgba(0,0,0,0.85)'
            ctx.lineWidth   = Math.max(2, (clip.fontSize || 72) / 14)
            ctx.strokeText(line, x, ly)
          }
          ctx.fillStyle = clip.fontColor || '#ffffff'
          ctx.fillText(line, x, ly)

          // typewriter effect
          if (clip.textAnimation === 'typewriter') {
            const chars = Math.floor(localT * 18)
            const partial = line.slice(0, chars)
            ctx.fillStyle = '#000'
            ctx.fillRect(x, ly - (clip.fontSize||72)/2, ctx.measureText(line).width+4, (clip.fontSize||72)*1.2)
            ctx.fillStyle = clip.fontColor || '#ffffff'
            ctx.fillText(partial, x, ly)
          }
        })
        ctx.restore()
      }
    })

    // Logo watermark
    const lg = logoRef.current
    if (lg.url && lg.enabled && lg.imgEl) {
      const img  = lg.imgEl
      const logoH = H * (lg.scale || 0.12)
      const logoW = logoH * ((img.naturalWidth || img.width) / (img.naturalHeight || img.height))
      const pad   = W * 0.025
      const pos   = lg.position || 'top-right'
      let lx = 0, ly = 0
      if (pos==='top-left')   { lx=pad;           ly=pad }
      if (pos==='top-center') { lx=(W-logoW)/2;   ly=pad }
      if (pos==='top-right')  { lx=W-logoW-pad;   ly=pad }
      if (pos==='mid-left')   { lx=pad;           ly=(H-logoH)/2 }
      if (pos==='center')     { lx=(W-logoW)/2;   ly=(H-logoH)/2 }
      if (pos==='mid-right')  { lx=W-logoW-pad;   ly=(H-logoH)/2 }
      if (pos==='bot-left')   { lx=pad;           ly=H-logoH-pad }
      if (pos==='bot-center') { lx=(W-logoW)/2;   ly=H-logoH-pad }
      if (pos==='bot-right')  { lx=W-logoW-pad;   ly=H-logoH-pad }
      ctx.save()
      ctx.globalAlpha = lg.opacity ?? 0.9
      ctx.drawImage(img, lx, ly, logoW, logoH)
      ctx.restore()
    }
  }, [])

  /* ── Playback RAF loop ───────────────────────────────────────── */
  useEffect(() => {
    let last = performance.now()
    function step(now) {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      if (playingRef.current) {
        ctRef.current = Math.min(ctRef.current + dt, duration)
        setCurrentTime(ctRef.current)
        if (ctRef.current >= duration) {
          playingRef.current = false
          setPlaying(false)
          ctRef.current = 0
          setCurrentTime(0)
        }
        // Sync video elements
        Object.entries(videoRefs.current).forEach(([id, el]) => {
          if (!el) return
          const clip = clipsRef.current.find(c => c.id === id)
          if (!clip) return
          const inRange = ctRef.current >= clip.startTime && ctRef.current < clip.startTime + clip.duration
          if (inRange) {
            const localT = (ctRef.current - clip.startTime) * (clip.speed || 1) + (clip.trimStart || 0)
            el.playbackRate = clip.speed || 1
            el.volume       = volumeRef.current * (clip.volume || 1)
            el.muted        = clip.muted || false
            if (el.paused) el.play().catch(() => {})
            // Only seek if significantly out of sync (avoids constant seeking)
            if (Math.abs(el.currentTime - localT) > 0.15)
              el.currentTime = Math.max(0, localT)
          } else {
            if (!el.paused) el.pause()
          }
        })
      }
      renderFrame()
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [duration, renderFrame])

  /* ── Keyboard shortcuts ──────────────────────────────────────── */
  useEffect(() => {
    function onKey(e) {
      const tag = e.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.code === 'Space') { e.preventDefault(); playingRef.current ? pause() : play() }
      if ((e.metaKey||e.ctrlKey) && e.code==='KeyZ') { e.preventDefault(); undo() }
      if ((e.metaKey||e.ctrlKey) && e.code==='KeyY') { e.preventDefault(); redo() }
      if (e.code==='Delete'||e.code==='Backspace') { if (selectedClipId) deleteClip(selectedClipId) }
      if (e.code==='ArrowLeft')  seek(ctRef.current - (e.shiftKey ? 5 : 1/30))
      if (e.code==='ArrowRight') seek(ctRef.current + (e.shiftKey ? 5 : 1/30))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedClipId])

  /* ── History ─────────────────────────────────────────────────── */
  function pushHistory(next) {
    const h = history.slice(0, historyIdx + 1)
    h.push(next)
    setHistory(h)
    setHistoryIdx(h.length - 1)
  }
  function undo() {
    if (historyIdx <= 0) return
    const prev = history[historyIdx - 1]
    setClips(prev); setHistoryIdx(i => i - 1)
  }
  function redo() {
    if (historyIdx >= history.length - 1) return
    const next = history[historyIdx + 1]
    setClips(next); setHistoryIdx(i => i + 1)
  }

  /* ── Media import ────────────────────────────────────────────── */
  async function importFiles(files) {
    const items = []
    for (const file of files) {
      const url  = URL.createObjectURL(file)
      const type = file.type.startsWith('video') ? 'video' : file.type.startsWith('audio') ? 'audio' : 'image'
      let dur = 5, thumb = null, peaks = null, nativeW = 1280, nativeH = 720

      if (type === 'video') {
        const meta = await new Promise(res => {
          const el = document.createElement('video')
          el.preload = 'metadata'
          el.onloadedmetadata = () => res({ dur: isFinite(el.duration)?el.duration:5, w: el.videoWidth||1280, h: el.videoHeight||720 })
          el.onerror = () => res({ dur:5, w:1280, h:720 })
          el.src = url
        })
        dur = meta.dur; nativeW = meta.w; nativeH = meta.h
        thumb = await new Promise(res => {
          const vid = document.createElement('video')
          vid.src = url; vid.currentTime = 0.5
          vid.onseeked = () => {
            try {
              const c = document.createElement('canvas')
              c.width = 120; c.height = 68
              c.getContext('2d').drawImage(vid, 0, 0, 120, 68)
              res(c.toDataURL())
            } catch { res(null) }
          }
          vid.onerror = () => res(null)
        })
      } else if (type === 'audio') {
        dur = await new Promise(res => {
          const el = document.createElement('audio')
          el.preload = 'metadata'
          el.onloadedmetadata = () => res(isFinite(el.duration)?el.duration:5)
          el.onerror = () => res(5)
          el.src = url
        })
        peaks = await generateWaveformPeaks(url)
      }
      items.push({ id:uid(), name:file.name, type, url, duration:dur, thumbnail:thumb, waveformPeaks:peaks, nativeW, nativeH })
    }
    setMediaLibrary(prev => [...prev, ...items])
    toast.success(`Imported ${items.length} file${items.length>1?'s':''}`)
  }

  /* ── Add clip to timeline ────────────────────────────────────── */
  function addToTimeline(item) {
    const trackId = item.type === 'audio'
      ? (tracks.find(t => t.type === 'audio')?.id || 'a1')
      : (tracks.find(t => t.type === 'video')?.id || 'v1')
    const onTrack  = clips.filter(c => c.trackId === trackId)
    const startTime = onTrack.length > 0
      ? Math.max(...onTrack.map(c => c.startTime + c.duration))
      : ctRef.current
    const clip = makeClip({
      id: uid(), mediaId: item.id, type: item.type, trackId,
      startTime, duration: item.duration || 5,
      url: item.url, name: item.name,
      waveformPeaks: item.waveformPeaks || null,
      sourceDuration: item.duration || 5,
    })
    const next = [...clips, clip]
    setClips(next); pushHistory(next)
    setSelectedClipId(clip.id)
    // Auto-match canvas aspect ratio to first video's native ratio
    if (item.type === 'video' && item.nativeW && item.nativeH && clips.filter(c=>c.type==='video').length === 0) {
      const detected = findClosestAspectRatio(item.nativeW / item.nativeH)
      if (detected !== aspectRatio) {
        setAspectRatio(detected)
        toast.success(`Canvas auto-matched to ${detected} — ${item.nativeW}×${item.nativeH}`)
      } else {
        toast.success(`Added to timeline · ${item.nativeW}×${item.nativeH} native`)
      }
    } else {
      toast.success(`Added to ${trackId.toUpperCase()} track`)
    }
  }

  /* ── Add text clip ───────────────────────────────────────────── */
  function addTextClip(text, trackId) {
    const clip = makeClip({
      type: 'text', trackId: trackId || 'v2',
      startTime: ctRef.current, duration: 4,
      text, name: text.slice(0, 24),
    })
    const next = [...clips, clip]
    setClips(next); pushHistory(next)
    setSelectedClipId(clip.id)
  }

  /* ── Update clip ─────────────────────────────────────────────── */
  function updateClip(id, key, val) {
    setClips(prev => prev.map(c => c.id === id ? { ...c, [key]: val } : c))
    // also sync video playbackRate live
    if (key === 'speed' && videoRefs.current[id])
      videoRefs.current[id].playbackRate = val
  }

  /* ── Delete clip ─────────────────────────────────────────────── */
  function deleteClip(id) {
    const next = clips.filter(c => c.id !== id)
    setClips(next); pushHistory(next)
    if (selectedClipId === id) setSelectedClipId(null)
  }

  /* ── Move clip (saves to history on mouse up) ────────────────── */
  function moveClip(id, startTime) {
    setClips(prev => prev.map(c => c.id === id ? { ...c, startTime } : c))
  }

  /* ── Resize clip ─────────────────────────────────────────────── */
  function resizeClip(id, startTime, dur) {
    setClips(prev => prev.map(c => c.id === id ? { ...c, startTime, duration: Math.max(0.1, dur) } : c))
  }

  /* ── Split clip at playhead ──────────────────────────────────── */
  function splitClip() {
    const t = ctRef.current
    const target = clips.find(c => c.startTime < t && c.startTime + c.duration > t)
    if (!target) { toast.error('Place playhead over a clip to split it'); return }
    const leftDur  = t - target.startTime
    const rightDur = target.duration - leftDur
    const leftClip  = { ...target, duration: leftDur }
    const rightClip = { ...target, id: uid(), startTime: t, duration: rightDur }
    const next = clips.map(c => c.id === target.id ? leftClip : c)
    next.push(rightClip)
    setClips(next); pushHistory(next)
    toast.success('Clip split at playhead ✂')
  }

  /* ── Seek ────────────────────────────────────────────────────── */
  function seek(t) {
    const clamped = Math.max(0, Math.min(t, duration))
    ctRef.current = clamped
    setCurrentTime(clamped)
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      const clip = clips.find(c => c.id === id)
      if (clip && el) {
        const localT = (clamped - clip.startTime) * (clip.speed || 1) + (clip.trimStart || 0)
        if (clamped >= clip.startTime && clamped < clip.startTime + clip.duration)
          el.currentTime = Math.max(0, localT)
      }
    })
  }

  function play()  { playingRef.current = true;  setPlaying(true) }
  function pause() {
    playingRef.current = false; setPlaying(false)
    Object.values(videoRefs.current).forEach(el => el?.pause())
  }

  /* ── Track toggles ───────────────────────────────────────────── */
  function toggleTrack(id, prop) {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, [prop]: !t[prop] } : t))
  }

  /* ── Add track ───────────────────────────────────────────────── */
  function addTrack() {
    const n = tracks.length + 1
    const type = tracks.filter(t=>t.type==='audio').length < tracks.filter(t=>t.type==='video').length ? 'audio' : 'video'
    setTracks(prev => [...prev, makeTrack(`${type[0]}${n}`, type, `${type==='audio'?'Audio':'Video'} ${n}`)])
  }

  /* ── Logo handlers ───────────────────────────────────────────── */
  function importLogo(file) {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const next = { url, imgEl:img, name:file.name, position:'top-right', scale:0.12, opacity:0.9, enabled:true }
      setLogo(next); logoRef.current = next
      toast.success('Logo added! Visible on every frame.')
    }
    img.src = url
  }
  function updateLogo(key, val) {
    setLogo(prev => { const next={...prev,[key]:val}; logoRef.current=next; return next })
  }
  function removeLogo() {
    if (logo.url) URL.revokeObjectURL(logo.url)
    const next = { url:null, imgEl:null, name:'', position:'top-right', scale:0.12, opacity:0.9, enabled:true }
    setLogo(next); logoRef.current = next
    toast.success('Logo removed')
  }

  /* ── Fit frame to selected video clip ───────────────────────── */
  function fitFrameToClip(clip) {
    const vid = videoRefs.current[clip.id]
    if (!vid || !vid.videoWidth) { toast('Video is still loading...'); return }
    const detected = findClosestAspectRatio(vid.videoWidth / vid.videoHeight)
    setAspectRatio(detected)
    toast.success(`Canvas matched to ${detected} (${vid.videoWidth}×${vid.videoHeight})`)
  }

  /* ── Apply audio trim ────────────────────────────────────────── */
  function applyAudioTrim(id, newTrimStart, newTrimEnd) {
    const dur = newTrimEnd - newTrimStart
    setClips(prev => {
      const next = prev.map(c => c.id === id ? { ...c, trimStart: newTrimStart, duration: Math.max(0.1, dur) } : c)
      pushHistory(next)
      return next
    })
    toast.success(`Audio trimmed to ${fmtTime(dur)} ✂`)
  }

  /* ── Zoom ────────────────────────────────────────────────────── */
  function zoom(delta, mode) {
    if (mode === 'fit') {
      const tlWidth = window.innerWidth - LEFT_W - RIGHT_W - 96 - 32
      setPxPerSec(Math.max(20, Math.min(300, tlWidth / Math.max(duration, 1))))
    } else {
      setPxPerSec(p => Math.max(20, Math.min(300, p + delta)))
    }
  }

  /* ── Save ────────────────────────────────────────────────────── */
  function save() {
    const data = { projectName, tracks, clips: clips.map(c=>({...c,url:undefined,waveformPeaks:undefined})) }
    localStorage.setItem('ramal_editor_v2', JSON.stringify(data))
    toast.success('Project saved to browser storage')
  }

  /* ─────────────────────────────────────────────────────────────── */
  return (
    <div className="fixed inset-0 flex flex-col bg-[#0a0a0a] text-white overflow-hidden select-none"
      style={{fontFamily:'system-ui,-apple-system,sans-serif'}}>

      {/* HEADER */}
      <div className="flex items-center gap-2.5 px-4 border-b border-[#151515] shrink-0 bg-[#0d0d0d]" style={{height:HEADER_H}}>
        <Link to="/video-editing" className="flex items-center gap-1.5 text-gray-600 hover:text-gray-300 transition-colors mr-1">
          <FiArrowLeft size={14}/><span className="text-[10px] hidden sm:inline">Back</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <FiFilm size={12} className="text-white"/>
          </div>
          <span className="text-[11px] font-bold text-gray-400 hidden md:inline tracking-wide">RAMAL STUDIO</span>
        </div>
        <div className="w-px h-4 bg-[#1e1e1e] mx-0.5"/>
        {editingName
          ? <input autoFocus value={projectName} onChange={e=>setProjectName(e.target.value)}
              onBlur={()=>setEditingName(false)} onKeyDown={e=>e.key==='Enter'&&setEditingName(false)}
              className="bg-[#1a1a1a] border border-violet-500 rounded-lg px-2 py-0.5 text-[11px] text-white outline-none w-44"/>
          : <button onClick={()=>setEditingName(true)} className="text-[11px] text-gray-300 hover:text-white font-medium truncate max-w-[180px]">
              {projectName}
            </button>
        }
        <div className="flex items-center gap-0.5">
          <button onClick={undo} disabled={historyIdx<=0} title="Undo (⌘Z)"
            className="w-7 h-7 rounded flex items-center justify-center text-gray-600 hover:text-white hover:bg-[#1a1a1a] disabled:opacity-25 transition-colors"><FiRotateCcw size={12}/></button>
          <button onClick={redo} disabled={historyIdx>=history.length-1} title="Redo (⌘Y)"
            className="w-7 h-7 rounded flex items-center justify-center text-gray-600 hover:text-white hover:bg-[#1a1a1a] disabled:opacity-25 transition-colors"><FiRotateCw size={12}/></button>
        </div>
        <div className="w-px h-4 bg-[#1e1e1e] mx-0.5"/>
        <button onClick={() => setShowAddText(true)} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1a1a1a] hover:bg-[#222] text-[10px] text-gray-400 hover:text-white border border-[#252525] transition-colors">
          <FiType size={11}/> Text
        </button>
        <button onClick={splitClip} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1a1a1a] hover:bg-[#222] text-[10px] text-gray-400 hover:text-white border border-[#252525] transition-colors">
          <FiScissors size={11}/> Split
        </button>
        <button onClick={() => setLeftTab('fx')} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1a1a1a] hover:bg-[#222] text-[10px] text-gray-400 hover:text-white border border-[#252525] transition-colors">
          <FiAperture size={11}/> FX
        </button>
        <div className="flex-1"/>
        <div className="hidden lg:flex items-center gap-3 mr-3 text-[9px] text-gray-700">
          <span><kbd className="bg-[#1a1a1a] border border-[#252525] rounded px-1 font-mono">Space</kbd> Play</span>
          <span><kbd className="bg-[#1a1a1a] border border-[#252525] rounded px-1 font-mono">Del</kbd> Delete</span>
          <span><kbd className="bg-[#1a1a1a] border border-[#252525] rounded px-1 font-mono">⌘Z</kbd> Undo</span>
        </div>
        <button onClick={save} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#222] text-[11px] text-gray-300 font-medium border border-[#252525] transition-colors">
          <FiSave size={12}/> Save
        </button>
        <button onClick={() => setShowPublish(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#222] text-[11px] text-gray-300 font-medium border border-[#252525] transition-colors">
          <FiShare2 size={12}/> Publish
        </button>
        <button onClick={() => setShowExport(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-pink-600 hover:opacity-90 text-[11px] text-white font-bold shadow-lg shadow-violet-500/20 transition-all">
          <FiDownload size={12}/> Export
        </button>
      </div>

      {/* MAIN AREA */}
      <div className="flex flex-1 overflow-hidden" style={{minHeight:0}}>
        <MediaPanel
          mediaLibrary={mediaLibrary} onImport={importFiles} onAddToTimeline={addToTimeline}
          leftTab={leftTab} setLeftTab={setLeftTab}
          logo={logo} onLogoImport={importLogo} onLogoUpdate={updateLogo} onLogoRemove={removeLogo}
          selectedClip={selectedClip} updateClip={updateClip}
        />
        <PreviewPanel
          canvasRef={canvasRef} videoRefs={videoRefs}
          currentTime={currentTime} duration={duration}
          playing={playing} volume={volume}
          onPlay={play} onPause={pause} onSeek={seek} onVolumeChange={setVolume}
          aspectRatio={aspectRatio} setAspectRatio={setAspectRatio}
          clips={clips}
        />
        <InspectorPanel clip={selectedClip} updateClip={updateClip} onDelete={deleteClip}
          onOpenCutter={clip => { setAudioCutterClip(clip); setShowAudioCutter(true) }}
          onFitFrame={() => selectedClip && fitFrameToClip(selectedClip)}/>
      </div>

      {/* TIMELINE */}
      <TimelinePanel
        tracks={tracks} clips={clips}
        currentTime={currentTime} duration={duration}
        pxPerSec={pxPerSec} selectedClipId={selectedClipId}
        onSelectClip={setSelectedClipId} onMoveClip={moveClip}
        onResizeClip={resizeClip} onDeleteClip={deleteClip}
        onSeek={seek} onZoom={zoom}
        onToggleTrack={toggleTrack} onAddTrack={addTrack}
        onSplitClip={splitClip}
      />

      {/* STATUS BAR */}
      <div className="flex items-center gap-4 px-4 border-t border-[#0f0f0f] bg-[#080808] py-1 shrink-0">
        <span className="text-[9px] text-gray-700 tabular-nums">{clips.length} clips · {tracks.length} tracks · {fmtTime(duration)}</span>
        <span className="text-[9px] text-gray-700">{ASPECT_RATIOS.find(a=>a.id===aspectRatio)?.desc} · 30fps</span>
        <div className="flex-1"/>
        <span className="text-[9px] text-gray-700">Browser-based · Export as WebM</span>
        <div className={`w-1.5 h-1.5 rounded-full ${playing?'bg-green-500 animate-pulse':'bg-[#252525]'}`}/>
        <span className="text-[9px] text-gray-700">{playing?'Playing':'Paused'}</span>
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {showExport      && <ExportModal  onClose={()=>setShowExport(false)}   canvasRef={canvasRef} duration={duration} clips={clips}/>}
        {showAddText     && <AddTextModal onClose={()=>setShowAddText(false)}  onAdd={addTextClip} tracks={tracks}/>}
        {showAudioCutter && audioCutterClip && (
          <AudioCutterModal clip={audioCutterClip} onClose={()=>setShowAudioCutter(false)}
            onConfirm={(s,e) => applyAudioTrim(audioCutterClip.id, s, e)}/>
        )}
        {showPublish && <PublishModal onClose={()=>setShowPublish(false)} projectName={projectName}/>}
      </AnimatePresence>
    </div>
  )
}
