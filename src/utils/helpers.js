export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text)
}

export function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

export function getPlatformColor(platform) {
  const colors = {
    YouTube: 'bg-red-500',
    Instagram: 'bg-pink-500',
    TikTok: 'bg-black dark:bg-white',
    LinkedIn: 'bg-blue-600',
    Facebook: 'bg-blue-700',
    Twitter: 'bg-sky-500',
    WhatsApp: 'bg-green-500',
  }
  return colors[platform] || 'bg-gray-500'
}

export function getStatusColor(status) {
  const colors = {
    published: 'text-green-400 bg-green-400/10',
    scheduled: 'text-blue-400 bg-blue-400/10',
    draft: 'text-yellow-400 bg-yellow-400/10',
  }
  return colors[status] || 'text-gray-400 bg-gray-400/10'
}

export function generateId() {
  return Math.random().toString(36).substr(2, 9)
}

export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))
