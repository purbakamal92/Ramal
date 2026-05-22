import { useState } from 'react'
import { motion } from 'framer-motion'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { FiPlus, FiClock, FiCalendar, FiGrid, FiList } from 'react-icons/fi'
import { FaYoutube, FaInstagram, FaLinkedin } from 'react-icons/fa'
import toast from 'react-hot-toast'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import { plannerContent } from '../data/dummy'
import { getStatusColor, getPlatformColor } from '../utils/helpers'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const bestTimes = [
  { platform: 'YouTube', time: '2-4 PM', days: 'Tue, Thu, Sat', icon: FaYoutube, color: 'text-red-500' },
  { platform: 'Instagram', time: '11 AM - 1 PM', days: 'Mon, Wed, Fri', icon: FaInstagram, color: 'text-pink-500' },
  { platform: 'LinkedIn', time: '8-9 AM', days: 'Tue, Wed, Thu', icon: FaLinkedin, color: 'text-blue-600' },
]

export default function Planner() {
  const [items, setItems] = useState(plannerContent)
  const [view, setView] = useState('week')
  const [addModal, setAddModal] = useState(false)
  const [newItem, setNewItem] = useState({ title: '', platform: 'YouTube', time: '10:00 AM', date: 'Mon', status: 'draft' })

  const onDragEnd = (result) => {
    if (!result.destination) return
    const reordered = Array.from(items)
    const [moved] = reordered.splice(result.source.index, 1)
    reordered.splice(result.destination.index, 0, moved)
    setItems(reordered)
    toast.success('Content rescheduled!')
  }

  const addItem = () => {
    if (!newItem.title) { toast.error('Add a title!'); return }
    setItems(prev => [...prev, { ...newItem, id: `task-${Date.now()}` }])
    setAddModal(false)
    setNewItem({ title: '', platform: 'YouTube', time: '10:00 AM', date: 'Mon', status: 'draft' })
    toast.success('Added to planner!')
  }

  const platformIcon = (p) => {
    if (p === 'YouTube') return <FaYoutube className="text-red-500" size={12} />
    if (p === 'Instagram') return <FaInstagram className="text-pink-500" size={12} />
    if (p === 'LinkedIn') return <FaLinkedin className="text-blue-500" size={12} />
    return null
  }

  return (
    <div className="p-6 space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 p-1 rounded-xl bg-gray-100 dark:bg-gray-800">
          {[{ id: 'week', icon: FiGrid }, { id: 'list', icon: FiList }].map(v => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                view === v.id ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'
              }`}
            >
              <v.icon size={15} />
              <span className="capitalize">{v.id} View</span>
            </button>
          ))}
        </div>
        <Button onClick={() => setAddModal(true)} size="md">
          <FiPlus size={16} />
          Add Content
        </Button>
      </div>

      {/* Best posting times */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {bestTimes.map(bt => (
          <Card key={bt.platform} className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <bt.icon size={20} className={bt.color} />
            </div>
            <div>
              <p className="text-xs text-gray-400">Best time for {bt.platform}</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                <FiClock size={12} className="text-violet-500" />
                {bt.time}
              </p>
              <p className="text-xs text-gray-400">{bt.days}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Week view */}
      {view === 'week' ? (
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-2">
            <FiCalendar className="text-violet-500" size={18} />
            <h3 className="font-semibold text-gray-900 dark:text-white">Weekly Content Calendar</h3>
          </div>
          <div className="grid grid-cols-7 divide-x divide-gray-200 dark:divide-gray-800 overflow-x-auto min-w-[700px]">
            {DAYS.map(day => (
              <div key={day}>
                <div className={`px-3 py-3 text-center border-b border-gray-200 dark:border-gray-800 ${
                  day === new Date().toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3)
                    ? 'bg-violet-500/10' : ''
                }`}>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{day}</p>
                </div>
                <div className="p-2 min-h-40 space-y-2">
                  {items.filter(i => i.date === day).map(item => (
                    <motion.div
                      key={item.id}
                      layout
                      className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 cursor-grab"
                    >
                      <div className="flex items-center gap-1 mb-1">
                        {platformIcon(item.platform)}
                        <span className="text-xs text-gray-400">{item.time}</span>
                      </div>
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 leading-tight">{item.title}</p>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full mt-1 inline-block ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        /* List view with drag and drop */
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="planner">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                {items.map((item, index) => (
                  <Draggable key={item.id} draggableId={item.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`flex items-center gap-4 p-4 rounded-2xl border bg-white dark:bg-gray-900 transition-all ${
                          snapshot.isDragging
                            ? 'border-violet-500 shadow-xl shadow-violet-500/20 rotate-1'
                            : 'border-gray-200 dark:border-gray-800'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          {platformIcon(item.platform)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{item.title}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1">
                            <FiClock size={11} /> {item.date} at {item.time}
                          </p>
                        </div>
                        <Badge variant="blue">{item.platform}</Badge>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusColor(item.status)}`}>
                          {item.status}
                        </span>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Add Modal */}
      <Modal isOpen={addModal} onClose={() => setAddModal(false)} title="Add Content to Planner">
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">Title</label>
            <input
              type="text"
              value={newItem.title}
              onChange={e => setNewItem(p => ({ ...p, title: e.target.value }))}
              placeholder="Content title..."
              className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-700 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Platform</label>
              <select
                value={newItem.platform}
                onChange={e => setNewItem(p => ({ ...p, platform: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-700 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                {['YouTube', 'Instagram', 'LinkedIn', 'TikTok', 'Facebook'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Day</label>
              <select
                value={newItem.date}
                onChange={e => setNewItem(p => ({ ...p, date: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-700 text-sm text-white focus:outline-none focus:border-violet-500"
              >
                {DAYS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">Time</label>
            <input
              type="text"
              value={newItem.time}
              onChange={e => setNewItem(p => ({ ...p, time: e.target.value }))}
              placeholder="e.g., 2:00 PM"
              className="w-full px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-700 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <Button onClick={addItem} className="w-full justify-center">
            <FiPlus size={16} />
            Add to Calendar
          </Button>
        </div>
      </Modal>
    </div>
  )
}
