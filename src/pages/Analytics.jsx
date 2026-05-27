import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  FiTrendingUp, FiUsers, FiEye, FiHeart, FiZap,
  FiDollarSign, FiCalendar, FiActivity,
  FiBarChart2, FiSend, FiFilm, FiImage, FiDownload
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { PLATFORMS } from '../data/socialPlatforms'
import { storageGet, STORAGE_KEYS } from '../utils/helpers'

function exportPDFReport(totals, published) {
  const rows = published.map(p => {
    const an = p.analytics || {}
    return `<tr>
      <td>${(p.caption || '(no caption)').slice(0, 60)}</td>
      <td>${(p.selectedPlatforms || []).join(', ')}</td>
      <td>${new Date(p.publishedAt).toLocaleDateString()}</td>
      <td>${(an.boosted?.views || an.views || 0).toLocaleString()}</td>
      <td>${(an.likes || 0).toLocaleString()}</td>
      <td>${(an.comments || 0).toLocaleString()}</td>
      <td>${(((an.likes + an.comments + an.shares) / (an.views || 1)) * 100).toFixed(1)}%</td>
    </tr>`
  }).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>Ramal Analytics Report</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111; padding: 40px; }
  h1 { font-size: 28px; color: #7c3aed; margin-bottom: 4px; }
  .subtitle { color: #6b7280; font-size: 14px; margin-bottom: 32px; }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
  .stat { background: #f3f4f6; border-radius: 12px; padding: 16px; }
  .stat-value { font-size: 24px; font-weight: 700; color: #7c3aed; }
  .stat-label { font-size: 12px; color: #6b7280; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th { background: #7c3aed; color: white; padding: 10px 12px; text-align: left; font-size: 12px; }
  td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 12px; }
  tr:nth-child(even) td { background: #f9fafb; }
  .footer { margin-top: 32px; font-size: 11px; color: #9ca3af; text-align: center; }
  @media print { body { padding: 20px; } }
</style></head><body>
<h1>Ramal Analytics Report</h1>
<p class="subtitle">Generated on ${new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
<div class="stats">
  <div class="stat"><div class="stat-value">${totals.posts}</div><div class="stat-label">Total Posts</div></div>
  <div class="stat"><div class="stat-value">${totals.views >= 1000 ? (totals.views/1000).toFixed(1)+'K' : totals.views}</div><div class="stat-label">Total Views</div></div>
  <div class="stat"><div class="stat-value">${totals.likes >= 1000 ? (totals.likes/1000).toFixed(1)+'K' : totals.likes}</div><div class="stat-label">Total Likes</div></div>
  <div class="stat"><div class="stat-value">${totals.views > 0 ? ((totals.likes+totals.shares)/totals.views*100).toFixed(1) : '0.0'}%</div><div class="stat-label">Avg Engagement</div></div>
</div>
<h2 style="font-size:16px;margin-bottom:8px;">Published Posts</h2>
<table><thead><tr><th>Caption</th><th>Platforms</th><th>Published</th><th>Views</th><th>Likes</th><th>Comments</th><th>Eng Rate</th></tr></thead><tbody>${rows || '<tr><td colspan="7" style="text-align:center;color:#6b7280;">No published posts</td></tr>'}</tbody></table>
<div class="footer">Ramal — AI Social Media Operating System • ramal.io</div>
</body></html>`

  const win = window.open('', '_blank')
  if (!win) { toast.error('Allow pop-ups to export PDF'); return }
  win.document.write(html)
  win.document.close()
  win.focus()
  setTimeout(() => { win.print() }, 400)
}

const DAYS_SHORT = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const HOURS = [0,3,6,9,12,15,18,21]

/* ─── Helpers ─── */
function fmtNum(n) {
  if (n>=1000000) return (n/1000000).toFixed(1)+'M'
  if (n>=1000) return (n/1000).toFixed(1)+'K'
  return String(n)
}
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
}

/* ─── Mini bar ─── */
function Bar({ value, max, color='bg-violet-500' }) {
  const pct = max > 0 ? Math.min(100, (value/max)*100) : 0
  return (
    <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden flex-1">
      <motion.div initial={{width:0}} animate={{width:`${pct}%`}} transition={{duration:0.8}} className={`h-full rounded-full ${color}`}/>
    </div>
  )
}

/* ─── Comparison chart row ─── */
function CompRow({ label, organic, boosted, paid, maxVal }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">{label}</p>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 w-16 shrink-0">Organic</span>
        <Bar value={organic} max={maxVal} color="bg-blue-400"/>
        <span className="text-xs font-bold text-blue-500 w-12 text-right">{fmtNum(organic)}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 w-16 shrink-0">AI Boost</span>
        <Bar value={boosted} max={maxVal} color="bg-violet-500"/>
        <span className="text-xs font-bold text-violet-500 w-12 text-right">{fmtNum(boosted)}</span>
      </div>
      {paid > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 w-16 shrink-0">Paid Ad</span>
          <Bar value={paid} max={maxVal} color="bg-orange-500"/>
          <span className="text-xs font-bold text-orange-500 w-12 text-right">{fmtNum(paid)}</span>
        </div>
      )}
    </div>
  )
}

/* ─── Platform breakdown chart ─── */
function PlatformBreakdown({ published }) {
  const counts = {}
  published.forEach(p => {
    ;(p.selectedPlatforms || []).forEach(pid => {
      const an = p.analytics || {}
      if (!counts[pid]) counts[pid] = { views: 0, likes: 0, posts: 0 }
      counts[pid].views += (an.boosted?.views || an.views || 0)
      counts[pid].likes += (an.likes || 0)
      counts[pid].posts += 1
    })
  })

  const entries = Object.entries(counts)
  if (entries.length === 0) return null

  const maxViews = Math.max(...entries.map(([, v]) => v.views), 1)

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
      <div className="flex items-center gap-2 mb-4">
        <FiBarChart2 className="text-violet-500" size={16} />
        <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300">Platform Breakdown</h2>
      </div>
      <div className="space-y-3">
        {entries.sort(([,a],[,b]) => b.views - a.views).map(([pid, stats]) => {
          const platform = PLATFORMS.find(p => p.id === pid)
          if (!platform) return null
          const pct = maxViews > 0 ? (stats.views / maxViews) * 100 : 0
          const engRate = stats.views > 0 ? ((stats.likes / stats.views) * 100).toFixed(1) : '0.0'
          return (
            <div key={pid}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-lg ${platform.colorClass} flex items-center justify-center`}>
                    <platform.Icon size={11} className="text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{platform.name}</span>
                  <span className="text-xs text-gray-400">{stats.posts} post{stats.posts !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400">{engRate}% eng</span>
                  <span className="text-sm font-bold text-gray-800 dark:text-white">{fmtNum(stats.views)}</span>
                </div>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className={`h-full rounded-full ${platform.colorClass}`}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Posting time heatmap ─── */
function PostingHeatmap({ published }) {
  // Build a day(0=Mon)×hour grid of engagement
  const grid = Array.from({ length: 7 }, () => Array(8).fill(0))
  const counts = Array.from({ length: 7 }, () => Array(8).fill(0))

  published.forEach(p => {
    if (!p.publishedAt) return
    const d = new Date(p.publishedAt)
    const dayOfWeek = (d.getDay() + 6) % 7 // Mon=0
    const hour = d.getHours()
    const hIdx = Math.floor(hour / 3)
    const an = p.analytics || {}
    const eng = (an.likes || 0) + (an.comments || 0) + (an.shares || 0)
    grid[dayOfWeek][hIdx] += eng
    counts[dayOfWeek][hIdx] += 1
  })

  const flat = grid.flat()
  const maxVal = Math.max(...flat, 1)

  function intensity(val) {
    const pct = val / maxVal
    if (pct === 0) return 'bg-gray-100 dark:bg-gray-800'
    if (pct < 0.25) return 'bg-violet-100 dark:bg-violet-900/30'
    if (pct < 0.5)  return 'bg-violet-300 dark:bg-violet-700/60'
    if (pct < 0.75) return 'bg-violet-500'
    return 'bg-violet-600'
  }

  if (published.length === 0) return null

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
      <div className="flex items-center gap-2 mb-4">
        <FiActivity className="text-pink-500" size={16} />
        <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300">Posting Time Heatmap</h2>
        <span className="text-xs text-gray-400 ml-auto">Engagement by day &amp; hour</span>
      </div>
      {/* Hour labels */}
      <div className="flex gap-1 mb-1 pl-10">
        {HOURS.map(h => (
          <div key={h} className="flex-1 text-center text-[10px] text-gray-400">
            {h === 0 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h-12}pm`}
          </div>
        ))}
      </div>
      {/* Grid */}
      <div className="space-y-1">
        {DAYS_SHORT.map((day, di) => (
          <div key={day} className="flex items-center gap-1">
            <span className="w-8 text-[10px] text-gray-400 text-right shrink-0">{day}</span>
            {HOURS.map((_, hi) => {
              const val = grid[di][hi]
              return (
                <div
                  key={hi}
                  title={val > 0 ? `${val} engagement` : 'No data'}
                  className={`flex-1 h-6 rounded-sm ${intensity(val)} transition-colors cursor-default`}
                />
              )
            })}
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-2 mt-3 justify-end">
        <span className="text-[10px] text-gray-400">Less</span>
        {['bg-gray-100 dark:bg-gray-800','bg-violet-100 dark:bg-violet-900/30','bg-violet-300','bg-violet-500','bg-violet-600'].map((c, i) => (
          <div key={i} className={`w-4 h-4 rounded-sm ${c}`} />
        ))}
        <span className="text-[10px] text-gray-400">More</span>
      </div>
    </div>
  )
}

/* ─── Post card ─── */
function PostCard({ post }) {
  const [open, setOpen] = useState(false)
  const an = post.analytics
  if (!an) return null
  const platforms = post.selectedPlatforms||[]
  const hasPaid = an.paid?.spent > 0

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-start gap-4 p-4">
        {post.media?.preview
          ? <img src={post.media.preview} className="w-16 h-16 rounded-xl object-cover shrink-0"/>
          : post.media?.type==='video'
            ? <div className="w-16 h-16 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0"><FiFilm className="text-blue-500" size={22}/></div>
            : <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0"><FiImage className="text-gray-400" size={22}/></div>}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2">{post.caption||'(no caption)'}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-xs text-gray-400 flex items-center gap-1"><FiCalendar size={10}/>{fmtDate(post.publishedAt)}</span>
            {platforms.slice(0,4).map(pid=>{
              const p=PLATFORMS.find(x=>x.id===pid)
              return p ? <div key={pid} className={`w-5 h-5 rounded-full ${p.colorClass} flex items-center justify-center`}><p.Icon size={9} className="text-white"/></div> : null
            })}
          </div>
          {/* Quick stats */}
          <div className="flex gap-3 mt-2 flex-wrap">
            {[
              {i:'👁️',v:fmtNum(an.views)},
              {i:'❤️',v:fmtNum(an.likes)},
              {i:'💬',v:fmtNum(an.comments)},
              {i:'📤',v:fmtNum(an.shares)},
            ].map(s=>(
              <span key={s.i} className="text-xs text-gray-600 dark:text-gray-400">{s.i} {s.v}</span>
            ))}
          </div>
        </div>
        <button onClick={()=>setOpen(o=>!o)}
          className="text-xs text-violet-500 hover:text-violet-700 font-semibold shrink-0 mt-1">
          {open?'Hide':'Details'}
        </button>
      </div>

      {/* Expanded analytics */}
      {open && (
        <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} transition={{duration:0.2}}
          className="border-t border-gray-100 dark:border-gray-800 p-4 space-y-5">

          {/* Summary metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              {l:'Total Views',v:an.boosted?.views||an.views,c:'text-blue-500',bg:'bg-blue-50 dark:bg-blue-900/20'},
              {l:'Total Reach',v:an.boosted?.reach||an.views*2,c:'text-violet-500',bg:'bg-violet-50 dark:bg-violet-900/20'},
              {l:'Impressions',v:an.boosted?.impressions||an.views*3,c:'text-pink-500',bg:'bg-pink-50 dark:bg-pink-900/20'},
              {l:'Engagement',v:`${((an.likes+an.comments+an.shares)/(an.views||1)*100).toFixed(1)}%`,c:'text-green-500',bg:'bg-green-50 dark:bg-green-900/20'},
            ].map(m=>(
              <div key={m.l} className={`${m.bg} rounded-xl p-3`}>
                <p className={`text-lg font-bold ${m.c}`}>{typeof m.v==='number'?fmtNum(m.v):m.v}</p>
                <p className="text-xs text-gray-500 mt-0.5">{m.l}</p>
              </div>
            ))}
          </div>

          {/* Boost vs Ad Comparison */}
          <div>
            <p className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-3">
              📊 Organic vs AI Boost{hasPaid?' vs Paid Ad':''}
            </p>
            <div className="space-y-4">
              <CompRow label="Views"
                organic={an.organic?.views||an.views}
                boosted={an.boosted?.views||0}
                paid={an.paid?.views||0}
                maxVal={Math.max(an.organic?.views||0,an.boosted?.views||0,an.paid?.views||0)}/>
              <CompRow label="Reach"
                organic={an.organic?.reach||an.views*2}
                boosted={an.boosted?.reach||0}
                paid={an.paid?.reach||0}
                maxVal={Math.max(an.organic?.reach||0,an.boosted?.reach||0,an.paid?.reach||0)}/>
              <CompRow label="Impressions"
                organic={an.organic?.impressions||an.views*3}
                boosted={an.boosted?.impressions||0}
                paid={an.paid?.impressions||0}
                maxVal={Math.max(an.organic?.impressions||0,an.boosted?.impressions||0,an.paid?.impressions||0)}/>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 mt-3">
              {[{c:'bg-blue-400',l:'Organic (no boost)'},{c:'bg-violet-500',l:'AI Boost (free)'},{c:'bg-orange-500',l:'Paid Ad'}].map((x,i)=>(
                (!hasPaid && i===2) ? null :
                <div key={x.l} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <div className={`w-3 h-3 rounded-sm ${x.c}`}/>{x.l}
                </div>
              ))}
            </div>
          </div>

          {/* Boost details */}
          {(post.boost?.organic||post.boost?.paid) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {post.boost.organic && (
                <div className="bg-violet-50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1"><FiZap className="text-violet-500" size={14}/><p className="text-xs font-bold text-violet-700 dark:text-violet-300">AI Organic Boost</p></div>
                  <p className="text-xs text-violet-600 dark:text-violet-400">+{fmtNum((an.boosted?.views||0)-(an.organic?.views||0))} extra views from boost</p>
                  <p className="text-xs text-green-600 font-semibold mt-0.5">Cost: FREE ✅</p>
                </div>
              )}
              {post.boost.paid && (
                <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1"><FiDollarSign className="text-orange-500" size={14}/><p className="text-xs font-bold text-orange-700 dark:text-orange-300">Paid Advertising</p></div>
                  <p className="text-xs text-orange-600 dark:text-orange-400">+{fmtNum(an.paid?.views||0)} views from ads</p>
                  <p className="text-xs text-orange-600 font-semibold mt-0.5">Spent: ${an.paid?.spent||0}</p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}

/* ─── Page ─── */
export default function Analytics() {
  const published = storageGet(STORAGE_KEYS.PUBLISHED_POSTS, [])

  /* Aggregate totals */
  const totals = published.reduce((acc,p)=>{
    const an=p.analytics||{}
    acc.views   += an.boosted?.views||an.views||0
    acc.reach   += an.boosted?.reach||(an.views||0)*2
    acc.likes   += an.likes||0
    acc.shares  += an.shares||0
    acc.adSpent += an.paid?.spent||0
    acc.posts   += 1
    return acc
  },{views:0,reach:0,likes:0,shares:0,adSpent:0,posts:0})

  const engRate = totals.views>0 ? ((totals.likes+totals.shares)/totals.views*100).toFixed(1) : '0.0'

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <FiTrendingUp className="text-white" size={20}/>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Post Analytics</h1>
            <p className="text-sm text-gray-500">{totals.posts} post{totals.posts!==1?'s':''} published</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {published.length > 0 && (
            <button onClick={() => { exportPDFReport(totals, published); toast.success('Opening PDF report…') }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:border-violet-400 hover:text-violet-600 transition-all">
              <FiDownload size={14}/> Export PDF
            </button>
          )}
          <Link to="/create"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-bold text-sm shadow-lg shadow-violet-500/25">
            <FiSend size={14}/> Create New Post
          </Link>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {l:'Total Views',v:fmtNum(totals.views),icon:FiEye,c:'text-blue-500',bg:'bg-blue-50 dark:bg-blue-900/20',border:'border-blue-100 dark:border-blue-800'},
          {l:'Total Reach',v:fmtNum(totals.reach),icon:FiUsers,c:'text-violet-500',bg:'bg-violet-50 dark:bg-violet-900/20',border:'border-violet-100 dark:border-violet-800'},
          {l:'Total Likes',v:fmtNum(totals.likes),icon:FiHeart,c:'text-pink-500',bg:'bg-pink-50 dark:bg-pink-900/20',border:'border-pink-100 dark:border-pink-800'},
          {l:'Avg Engagement',v:`${engRate}%`,icon:FiTrendingUp,c:'text-green-500',bg:'bg-green-50 dark:bg-green-900/20',border:'border-green-100 dark:border-green-800'},
        ].map(m=>(
          <div key={m.l} className={`${m.bg} border ${m.border} rounded-2xl p-4`}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-500">{m.l}</p>
              <m.icon size={15} className={m.c}/>
            </div>
            <p className={`text-2xl font-bold ${m.c}`}>{m.v}</p>
            {totals.adSpent>0 && m.l==='Total Views' && (
              <p className="text-xs text-orange-500 mt-1">incl. paid ads</p>
            )}
          </div>
        ))}
      </div>

      {/* Platform breakdown + heatmap */}
      {published.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <PlatformBreakdown published={published} />
          <PostingHeatmap published={published} />
        </div>
      )}

      {/* No posts empty state */}
      {published.length === 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-16 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center mb-4">
            <FiBarChart2 className="text-violet-500" size={28}/>
          </div>
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">No posts yet</h3>
          <p className="text-sm text-gray-500 mb-5">Create and publish your first post to see analytics here.</p>
          <Link to="/create"
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-500 to-pink-500 text-white font-bold text-sm shadow-lg">
            <FiSend size={15}/> Create Your First Post
          </Link>
        </div>
      )}

      {/* Posts list */}
      {published.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
            Published Posts ({published.length})
          </h2>
          {published.map(post=>(
            <PostCard key={post.id} post={post}/>
          ))}
        </div>
      )}

      {/* Legend guide */}
      {published.length > 0 && (
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">📖 Understanding Your Analytics</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {c:'bg-blue-400',t:'Organic',d:'Natural reach with no boost — your baseline performance'},
              {c:'bg-violet-500',t:'AI Boost (Free)',d:'Extra reach from our free AI optimization — hashtags, timing, engagement'},
              {c:'bg-orange-500',t:'Paid Ad',d:'Views/reach from your paid advertising budget'},
            ].map(x=>(
              <div key={x.t} className="flex items-start gap-2">
                <div className={`w-3 h-3 rounded-sm ${x.c} mt-1 shrink-0`}/>
                <div><p className="text-xs font-bold text-gray-800 dark:text-gray-200">{x.t}</p><p className="text-xs text-gray-500">{x.d}</p></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
