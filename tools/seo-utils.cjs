/**
 * 共用 SEO / GEO 工具函式（純 Node.js 零外部依賴）。
 * 放在 tools/ 避免 Hexo 自動當成 plugin 載入，由 scripts/ 底下的外掛 require 使用。
 */

'use strict'

const fs = require('fs')
const path = require('path')

const SITE_DEFAULT_OG_IMAGE = '/images/og/site-avatar.jpg'

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
}

const dimensionCache = new Map()

/**
 * 讀取本地圖片的實際寬高（支援 PNG / GIF / JPEG / WebP），並快取結果。
 * @param {string} imgSrc 網站根目錄相對路徑（如 /images/foo.png）
 * @param {string} sourceDir Hexo source 目錄絕對路徑
 * @returns {{ width: number, height: number, mime: string } | null}
 */
function getImageInfo(imgSrc, sourceDir) {
  if (!imgSrc || typeof imgSrc !== 'string') return null
  if (/^(https?:)?\/\//i.test(imgSrc) || imgSrc.startsWith('data:')) return null

  const cleanRel = decodeURIComponent(imgSrc.split('?')[0].split('#')[0]).replace(/^\/+/, '')
  const filePath = path.join(sourceDir, cleanRel)

  if (dimensionCache.has(filePath)) return dimensionCache.get(filePath)

  let result = null
  try {
    if (!fs.existsSync(filePath)) {
      dimensionCache.set(filePath, null)
      return null
    }
    const buf = fs.readFileSync(filePath)
    const ext = path.extname(filePath).toLowerCase()
    const mime = MIME_BY_EXT[ext] || ''
    const dims = parseDimensions(buf)
    if (dims && dims.width > 0 && dims.height > 0) {
      result = { width: dims.width, height: dims.height, mime }
    }
  } catch {
    result = null
  }

  dimensionCache.set(filePath, result)
  return result
}

function parseDimensions(buf) {
  if (!buf || buf.length < 16) return null

  // PNG: 89 50 4E 47 0D 0A 1A 0A, IHDR width@16, height@20
  if (
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf.length >= 24
  ) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  }

  // GIF: GIF87a / GIF89a, width@6, height@8 (LE)
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf.length >= 10) {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) }
  }

  // WebP: RIFF....WEBP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP' &&
    buf.length >= 30
  ) {
    const chunk = buf.toString('ascii', 12, 16)
    if (chunk === 'VP8X') {
      const width = 1 + buf.readUIntLE(24, 3)
      const height = 1 + buf.readUIntLE(27, 3)
      return { width, height }
    }
    if (chunk === 'VP8 ' && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = buf.readUInt16LE(26) & 0x3fff
      const height = buf.readUInt16LE(28) & 0x3fff
      return { width, height }
    }
    if (chunk === 'VP8L' && buf[20] === 0x2f) {
      const bits = buf.readUInt32LE(21)
      const width = (bits & 0x3fff) + 1
      const height = ((bits >> 14) & 0x3fff) + 1
      return { width, height }
    }
  }

  // JPEG: FF D8
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2
    while (offset + 4 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset += 1
        continue
      }
      // 略過連續填充 0xFF
      while (offset < buf.length && buf[offset] === 0xff) offset += 1
      if (offset >= buf.length) break
      const marker = buf[offset]
      offset += 1

      // 無長度標記（RST0..RST7, SOI, EOI, TEM）
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) continue
      if (offset + 2 > buf.length) break

      const segLen = buf.readUInt16BE(offset)
      if (segLen < 2 || offset + segLen > buf.length) break

      // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
      const isSOF = (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      )
      if (isSOF && offset + 7 < buf.length) {
        const height = buf.readUInt16BE(offset + 3)
        const width = buf.readUInt16BE(offset + 5)
        return { width, height }
      }
      offset += segLen
    }
  }

  return null
}

/**
 * 將日期轉為台北時區 ISO-8601 字串（+08:00），確保與頁面上顯示的 YYYY-MM-DD 一致。
 */
function formatTaipeiISO(input) {
  if (!input) return ''
  const d = typeof input.toDate === 'function' ? input.toDate() : new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  // 以 UTC 時間平移 +8 小時計算台北牆上時間
  const tpe = new Date(d.getTime() + 8 * 3600 * 1000)
  const pad = n => String(n).padStart(2, '0')
  return (
    `${tpe.getUTCFullYear()}-${pad(tpe.getUTCMonth() + 1)}-${pad(tpe.getUTCDate())}` +
    `T${pad(tpe.getUTCHours())}:${pad(tpe.getUTCMinutes())}:${pad(tpe.getUTCSeconds())}+08:00`
  )
}

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * 編碼 URL 中的括號與空白，避免社群爬蟲截斷 og:image 路徑。
 */
function safeMediaUrl(fullUrl) {
  return String(fullUrl || '')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/ /g, '%20')
}

/**
 * 將原始 Markdown 清理成適合 LLM 閱讀的乾淨 Markdown（展開 Hexo Tag 外掛語法）。
 */
function cleanMarkdownForLlm(raw) {
  if (!raw) return ''
  let text = String(raw)
  // 移除 front-matter
  text = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
  // 展開 {% hideToggle 標題 %} ... {% endhideToggle %}
  text = text.replace(/\{%\s*hideToggle\s+([^%]+?)\s*%\}([\s\S]*?)\{%\s*endhideToggle\s*%\}/g, (_, title, body) => {
    return `\n#### ${title.trim()}\n\n${body.trim()}\n`
  })
  // 展開 {% note ... %} ... {% endnote %}
  text = text.replace(/\{%\s*note\b[^%]*%\}([\s\S]*?)\{%\s*endnote\s*%\}/g, (_, body) => {
    const quoted = body.trim().split(/\r?\n/).map(line => `> ${line}`).join('\n')
    return `\n${quoted}\n`
  })
  // 移除廢棄或純樣式行內 HTML 標籤但保留文字與連結
  text = text.replace(/<\/?(?:font|span|br)\b[^>]*>/gi, '')
  // 將 <a href="URL"><img ... alt="ALT" ...></a> 轉成乾淨文字連結
  text = text.replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>\s*<img\s+[^>]*alt=["']([^"']*)["'][^>]*>\s*<\/a>/gi, (_, href, alt) => {
    return alt ? `[圖片：${alt}](${href})` : `[來源連結](${href})`
  })
  // 將裸 <img ... alt="ALT" ...> 轉成圖片說明文字，省 token 又保留語意
  text = text.replace(/<img\s+[^>]*alt=["']([^"']*)["'][^>]*>/gi, (_, alt) => {
    return alt ? `[圖片：${alt}]` : ''
  })
  // 壓縮多餘空行
  text = text.replace(/\n{3,}/g, '\n\n').trim()
  return text
}

/**
 * 從文章 Markdown 中擷取真實可見的 FAQ 問答對（僅匹配有明確 Q：/A： 結構的章節，
 * 確保 FAQPage JSON-LD 與頁面可見文字 100% 一致，符合 Google 結構化資料規範）。
 */
function extractVisibleFaq(raw) {
  if (!raw) return []
  const body = String(raw).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
  const faqSectionMatch = body.match(/^##\s+[^\r\n]*(?:常見問題|FAQ)[^\r\n]*\r?\n([\s\S]*?)(?=\r?\n##\s+|\r?\n---\s*(?:\r?\n|$)|(?![\s\S]))/im)
  if (!faqSectionMatch) return []

  const section = faqSectionMatch[1]
  const pairs = []
  const qaRegex = /(?:^|\r?\n)(?:\*\*)?Q[：:]\s*([^\r\n]+?)(?:\*\*)?\r?\n(?:\*\*)?A[：:]\s*([^\r\n]+(?:\r?\n(?!(?:\*\*)?Q[：:]|##\s|---)[^\r\n]+)*)/g
  let match
  while ((match = qaRegex.exec(section)) !== null) {
    const cleanMd = s => s
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
    const question = cleanMd(match[1])
    const answer = cleanMd(match[2])
    if (question && answer) {
      pairs.push({ question, answer })
    }
  }
  return pairs
}

/**
 * 從文章外部連結提取權威引用來源（用於 BlogPosting.citation，提升 GEO 可信度訊號）。
 */
const AUTHORITATIVE_DOMAINS = [
  'owasp.org',
  'genai.owasp.org',
  'cheatsheetseries.owasp.org',
  'csrc.nist.gov',
  'nvd.nist.gov',
  'web.nvd.nist.gov',
  'arxiv.org',
  'ithome.com.tw',
  'devco.re',
  'zeroday.hitcon.org',
  'brave.com',
  'jfrog.com',
  'huggingface.co',
  'courtlistener.com',
  'noma.security',
  'radware.com',
  'promptarmor.substack.com',
  '0din.ai',
  'infoq.com',
  'infosecu.technews.tw',
  'cloudflare.com',
  'offsec.com',
  'offensive-security.com',
  'help.offsec.com',
  '165.npa.gov.tw',
  'trendmicro.com',
  'portswigger.net',
  'plainpass.com',
  'pentestpartners.com',
  'haveibeenpwned.com',
  'shodan.io'
]

function extractAuthoritativeCitations(raw) {
  if (!raw) return []
  const urls = new Set()
  const linkRegex = /https?:\/\/[^\s)\]>"]+/g
  let m
  while ((m = linkRegex.exec(String(raw))) !== null) {
    const rawUrl = m[0].replace(/[.,;]+$/, '')
    try {
      const parsed = new URL(rawUrl)
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
      if (AUTHORITATIVE_DOMAINS.some(d => host === d || host.endsWith('.' + d))) {
        urls.add(rawUrl)
      }
    } catch {
      // 忽略非標準 URL
    }
  }
  return Array.from(urls)
}

/**
 * 建立共用作者與網站 JSON-LD 實體（所有資訊皆取自本站公開的 about 頁與已發布文章）。
 */
function buildAuthorEntity(siteUrl) {
  const base = siteUrl.replace(/\/+$/, '')
  return {
    '@type': 'Person',
    '@id': `${base}/#author`,
    name: 'Walter',
    alternateName: '瓦特',
    url: `${base}/about/`,
    image: `${base}${SITE_DEFAULT_OG_IMAGE}`,
    jobTitle: '資訊安全部經理 / 資安工程師',
    description: '資安工程師、綠界科技資訊安全部經理、OffSec OSCP 認證持有者與 ISDA 資訊安全發展協會成員，專注於 AI 資安、滲透測試、防詐騙與資安科普寫作。',
    worksFor: {
      '@type': 'Organization',
      name: '綠界科技 ECPay',
      url: 'https://www.ecpay.com.tw/'
    },
    memberOf: {
      '@type': 'Organization',
      name: 'ISDA 資訊安全發展協會',
      url: 'https://www.isda.org.tw/'
    },
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      name: 'OffSec Certified Professional (OSCP)',
      credentialCategory: 'certification',
      recognizedBy: {
        '@type': 'Organization',
        name: 'OffSec',
        url: 'https://www.offsec.com/'
      }
    },
    knowsAbout: [
      '資訊安全',
      'AI 資安',
      'Prompt Injection',
      'OWASP Top 10 for LLM Applications',
      '滲透測試',
      'OSCP',
      '防詐騙與社交工程',
      '密碼安全與雜湊',
      '數位鑑識',
      'IoT 資安'
    ],
    sameAs: [
      'https://github.com/ewater77',
      'https://t.me/W41T3R'
    ]
  }
}

function buildWebSiteEntity(config) {
  const base = config.url.replace(/\/+$/, '')
  return {
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: config.title,
    alternateName: [config.subtitle, 'blog.walter.com.tw'].filter(Boolean),
    url: `${base}/`,
    description: config.description,
    inLanguage: config.language || 'zh-TW',
    publisher: { '@id': `${base}/#author` },
    author: { '@id': `${base}/#author` }
  }
}

module.exports = {
  SITE_DEFAULT_OG_IMAGE,
  getImageInfo,
  formatTaipeiISO,
  escapeAttr,
  stripHtml,
  safeMediaUrl,
  cleanMarkdownForLlm,
  extractVisibleFaq,
  extractAuthoritativeCitations,
  buildAuthorEntity,
  buildWebSiteEntity
}
