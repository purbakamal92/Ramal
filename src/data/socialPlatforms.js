import { FaWhatsapp, FaTelegram, FaInstagram, FaTwitter, FaFacebook, FaLinkedin, FaReddit, FaYoutube } from 'react-icons/fa'

export const PLATFORMS = [
  { id:'youtube',   name:'YouTube',     Icon:FaYoutube,   colorClass:'bg-red-500',    textColor:'text-red-600',    borderColor:'border-red-200 dark:border-red-800',      bgColor:'bg-red-50 dark:bg-red-900/20',     placeholder:'Your YouTube channel @handle',
    shareUrl:null },
  { id:'twitter',   name:'Twitter / X', Icon:FaTwitter,   colorClass:'bg-sky-500',    textColor:'text-sky-600',    borderColor:'border-sky-200 dark:border-sky-800',     bgColor:'bg-sky-50 dark:bg-sky-900/20',    placeholder:'@YourTwitterHandle',
    shareUrl:(url,text)=>`https://twitter.com/intent/tweet?text=${encodeURIComponent(text+'\n'+url)}` },
  { id:'whatsapp',  name:'WhatsApp',    Icon:FaWhatsapp,  colorClass:'bg-green-500',  textColor:'text-green-700',  borderColor:'border-green-200 dark:border-green-800',  bgColor:'bg-green-50 dark:bg-green-900/20', placeholder:'+91 99999 99999 or group link',
    shareUrl:(url,text)=>`https://wa.me/?text=${encodeURIComponent(text+'\n'+url)}` },
  { id:'telegram',  name:'Telegram',    Icon:FaTelegram,  colorClass:'bg-blue-500',   textColor:'text-blue-600',   borderColor:'border-blue-200 dark:border-blue-800',    bgColor:'bg-blue-50 dark:bg-blue-900/20',   placeholder:'@YourTelegramUsername',
    shareUrl:(url,text)=>`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
  { id:'facebook',  name:'Facebook',    Icon:FaFacebook,  colorClass:'bg-blue-600',   textColor:'text-blue-700',   borderColor:'border-blue-300 dark:border-blue-800',    bgColor:'bg-blue-50 dark:bg-blue-900/20',   placeholder:'Your Facebook page name or URL',
    shareUrl:(url,text)=>`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text.substring(0,250))}` },
  { id:'instagram', name:'Instagram',   Icon:FaInstagram, colorClass:'bg-pink-500',   textColor:'text-pink-600',   borderColor:'border-pink-200 dark:border-pink-800',    bgColor:'bg-pink-50 dark:bg-pink-900/20',   placeholder:'@YourInstagramUsername',
    shareUrl:null },
  { id:'linkedin',  name:'LinkedIn',    Icon:FaLinkedin,  colorClass:'bg-blue-700',   textColor:'text-blue-800',   borderColor:'border-blue-300 dark:border-blue-900',    bgColor:'bg-blue-50 dark:bg-blue-900/20',   placeholder:'Your LinkedIn profile URL',
    shareUrl:(url,title,summary)=>`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(summary)}` },
  { id:'reddit',    name:'Reddit',      Icon:FaReddit,    colorClass:'bg-orange-600', textColor:'text-orange-700', borderColor:'border-orange-200 dark:border-orange-800', bgColor:'bg-orange-50 dark:bg-orange-900/20', placeholder:'r/YourSubreddit or u/Username',
    shareUrl:(url,title)=>`https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}` },
]
