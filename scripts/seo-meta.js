/**
 * 全站隱形 SEO / GEO / Core Web Vitals 優化器（不修改主題檔案、不改動畫面視覺）：
 * 1. 修正社群分享 OG / Twitter 圖檔（避開超大 GIF / 未編碼括號），補齊寬高與 alt。
 * 2. 清除非文章頁誤洩漏的 article:author / article:tag / article:*_time。
 * 3. 為分類、標籤、歸檔、分頁、404 頁注入不重複的專屬 description 與 robots 策略。
 * 4. 注入 llms.txt 探索連結（GEO）。
 * 5. 為文章內本地 <img> 自動補上實際 width / height / decoding="async"（消除 CLS），
 *    並將首屏 LCP 主圖改為 fetchpriority="high"（移除錯誤套用的 loading="lazy"）。
 */

'use strict'

const { full_url_for } = require('hexo-util')
const {
  SITE_DEFAULT_OG_IMAGE,
  getImageInfo,
  formatTaipeiISO,
  escapeAttr,
  safeMediaUrl
} = require('../tools/seo-utils.cjs')

function buildNonPostDescription(page, config, is404) {
  if (is404) {
    return `找不到您要瀏覽的頁面，歡迎回到 ${config.title} 首頁或使用站內搜尋查找資訊安全與技術文章。`
  }
  if (page.category) {
    const posts = page.posts && typeof page.posts.toArray === 'function' ? page.posts.toArray() : []
    const sample = posts.slice(0, 3).map(p => p.title).join('、')
    const suffix = sample ? `，收錄 ${sample} 等共 ${posts.length} 篇文章。` : `，共 ${posts.length} 篇文章。`
    return `${config.title}「${page.category}」分類文章列表${suffix}`
  }
  if (page.tag) {
    const posts = page.posts && typeof page.posts.toArray === 'function' ? page.posts.toArray() : []
    return `${config.title}「${page.tag}」標籤文章列表，共 ${posts.length} 篇相關資訊安全與技術內容。`
  }
  if (page.archive) {
    if (page.year && page.month) {
      return `${config.title} ${page.year} 年 ${page.month} 月文章歸檔。`
    }
    if (page.year) {
      return `${config.title} ${page.year} 年文章歸檔。`
    }
    return `${config.title} 完整文章時間軸歸檔，一次瀏覽歷年資訊安全、AI 資安、滲透測試與看電影學資安文章。`
  }
  if (page.current && page.current > 1) {
    return `${config.title} 第 ${page.current} 頁文章列表：${config.description}`
  }
  return ''
}

function optimizeArticleImages(html, sourceDir) {
  const marker = '<article class="container post-content" id="article-container">'
  const startIdx = html.indexOf(marker)
  if (startIdx === -1) return html
  const endIdx = html.indexOf('</article>', startIdx)
  if (endIdx === -1) return html

  const before = html.slice(0, startIdx)
  const articleHtml = html.slice(startIdx, endIdx)
  const after = html.slice(endIdx)

  let imgIndex = 0
  const updatedArticle = articleHtml.replace(/<img\b[^>]*>/gi, tag => {
    const srcMatch = tag.match(/\bsrc=["']([^"']+)["']/i)
    if (!srcMatch) return tag
    const src = srcMatch[1]
    const info = getImageInfo(src, sourceDir)

    let out = tag
    const isFirstContentImg = imgIndex === 0
    imgIndex += 1

    if (isFirstContentImg) {
      // 首屏主圖不應延遲載入，改為高優先級改善 LCP
      out = out.replace(/\s+loading=(?:"lazy"|'lazy')/i, '')
      if (!/\bfetchpriority=/i.test(out)) {
        out = out.replace(/\s*\/?>$/, ' fetchpriority="high">')
      }
    } else if (!/\bdecoding=/i.test(out)) {
      out = out.replace(/\s*\/?>$/, ' decoding="async">')
    }

    if (info && !/\bwidth=/i.test(out) && !/\bheight=/i.test(out)) {
      out = out.replace(/\s*\/?>$/, ` width="${info.width}" height="${info.height}">`)
    }
    return out
  })

  return before + updatedArticle + after
}

function optimizeHomepageLcp(html) {
  let promoted = 0
  return html.replace(/<img\b[^>]*class="post-bg"[^>]*>/gi, tag => {
    if (promoted >= 2) return tag
    promoted += 1
    let out = tag.replace(/\s+loading=(?:"lazy"|'lazy')/i, '')
    if (!/\bfetchpriority=/i.test(out)) {
      out = out.replace(/\s*\/?>$/, ' fetchpriority="high">')
    }
    return out
  })
}

hexo.extend.filter.register('_after_html_render', function (html, locals) {
  const page = locals && locals.page
  if (!page || typeof html !== 'string' || !html.includes('</head>')) return

  const config = hexo.config
  const base = config.url.replace(/\/+$/, '')
  const outPath = locals.path || ''

  const isPost = Boolean(page.__post)
  const isHome = Boolean(page.__index) && (!page.current || page.current === 1)
  const isPaginated = Boolean(page.current && page.current > 1)
  const isAbout = page.type === 'about'
  const isCategoriesIndex = page.type === 'categories'
  const isTagsIndex = page.type === 'tags'
  const isCategory = Boolean(page.category)
  const isTag = Boolean(page.tag)
  const isArchive = Boolean(page.archive)
  const is404 = outPath === '404.html' || page.layout === '404'

  let result = html

  // 1. 清除非文章頁由 Hexo open_graph 誤輸出的 article:* meta
  if (!isPost) {
    result = result.replace(/\r?\n?<meta property="article:(?:author|tag|published_time|modified_time)"[^>]*>/gi, '')
  }

  // 2. 分頁 <title> 去重
  if (isPaginated) {
    result = result.replace(/<title>([^<]+)<\/title>/i, (_, t) => `<title>${t}（第 ${page.current} 頁）</title>`)
  }

  // 3. 非文章頁專屬 description（取代全站重複的 14 字描述）
  const customDesc = (!isPost && !isHome && !isAbout && !isCategoriesIndex && !isTagsIndex)
    ? buildNonPostDescription(page, config, is404)
    : ''
  if (customDesc) {
    const escapedDesc = escapeAttr(customDesc)
    result = result.replace(
      /<meta name="description" content="[^"]*">/i,
      `<meta name="description" content="${escapedDesc}">`
    )
    result = result.replace(
      /<meta property="og:description" content="[^"]*">/i,
      `<meta property="og:description" content="${escapedDesc}">`
    )
  }

  // 4. 修正文章頁的 article:published_time / modified_time 為台北時區 (+08:00)
  if (isPost) {
    const pubIso = formatTaipeiISO(page.date)
    const modIso = formatTaipeiISO(page.updated || page.date)
    if (pubIso) {
      result = result.replace(
        /<meta property="article:published_time" content="[^"]*">/i,
        `<meta property="article:published_time" content="${pubIso}">`
      )
    }
    if (modIso) {
      result = result.replace(
        /<meta property="article:modified_time" content="[^"]*">/i,
        `<meta property="article:modified_time" content="${modIso}">`
      )
    }
  }

  // 5. 統一改用輕量靜態 OG 圖片並補上寬高、型別與 Twitter 完整卡片資訊
  const ogImageRel = page.og_image || (isPost && page.cover) || SITE_DEFAULT_OG_IMAGE
  const ogImageUrl = safeMediaUrl(full_url_for.call(hexo, ogImageRel))
  const ogImageInfo = getImageInfo(ogImageRel, hexo.source_dir)

  result = result.replace(
    /<meta property="og:image" content="[^"]*">/i,
    `<meta property="og:image" content="${escapeAttr(ogImageUrl)}">`
  )
  result = result.replace(
    /<meta name="twitter:image" content="[^"]*">/i,
    `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}">`
  )

  const pageTitleText = page.title || config.title
  const pageDescText = customDesc || page.description || config.description

  const extraMeta = []

  // Robots 精準控制：核心頁面開啟大圖預覽（Google Discover 門檻）；薄弱頁 noindex, follow
  if (is404) {
    extraMeta.push('<meta name="robots" content="noindex, nofollow">')
    result = result.replace(/<link rel="canonical" href="[^"]*">/i, '')
  } else if (isTag || isTagsIndex || isArchive || isPaginated) {
    extraMeta.push('<meta name="robots" content="noindex, follow">')
  } else {
    extraMeta.push('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">')
  }

  if (ogImageInfo) {
    extraMeta.push(`<meta property="og:image:width" content="${ogImageInfo.width}">`)
    extraMeta.push(`<meta property="og:image:height" content="${ogImageInfo.height}">`)
    if (ogImageInfo.mime) {
      extraMeta.push(`<meta property="og:image:type" content="${ogImageInfo.mime}">`)
    }
  }
  extraMeta.push(`<meta property="og:image:alt" content="${escapeAttr(pageTitleText)}">`)

  if (isPost && page.categories && page.categories.length) {
    const primaryCat = page.categories.toArray()[0]
    if (primaryCat && primaryCat.name) {
      extraMeta.push(`<meta property="article:section" content="${escapeAttr(primaryCat.name)}">`)
    }
  }

  extraMeta.push(`<meta name="twitter:title" content="${escapeAttr(pageTitleText)}">`)
  extraMeta.push(`<meta name="twitter:description" content="${escapeAttr(pageDescText)}">`)
  extraMeta.push(`<meta name="twitter:image:alt" content="${escapeAttr(pageTitleText)}">`)
  if (!result.includes('rel="sitemap"')) {
    extraMeta.push(`<link rel="sitemap" type="application/xml" title="Sitemap" href="${base}/sitemap.xml">`)
  }
  extraMeta.push(`<link rel="alternate" type="text/plain" title="LLMs Index" href="${base}/llms.txt">`)

  result = result.replace('</head>', `${extraMeta.join('\n')}\n</head>`)

  // 6. Core Web Vitals：文章頁圖片尺寸（CLS）與首屏 LCP 優先載入
  if (isPost || isAbout) {
    result = optimizeArticleImages(result, hexo.source_dir)
  } else if (isHome) {
    result = optimizeHomepageLcp(result)
  }

  return result
}, 20)
