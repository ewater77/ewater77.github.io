/**
 * 全站 JSON-LD 結構化資料（SEO Rich Results + GEO Entity Graph）。
 * 涵蓋首頁（WebSite + Blog + Person + ItemList）、關於頁（ProfilePage + Person + BreadcrumbList）、
 * 分類頁（CollectionPage + ItemList + BreadcrumbList）、
 * 與文章頁（BlogPosting/TechArticle + Person + BreadcrumbList + CreativeWorkSeries + Citation + 自動擷取可見 FAQPage）。
 * 透過 _after_html_render 注入，不修改主題檔案。
 */

'use strict'

const { full_url_for } = require('hexo-util')
const {
  SITE_DEFAULT_OG_IMAGE,
  getImageInfo,
  formatTaipeiISO,
  stripHtml,
  safeMediaUrl,
  extractVisibleFaq,
  extractAuthoritativeCitations,
  buildAuthorEntity,
  buildWebSiteEntity
} = require('../tools/seo-utils.cjs')

function countWordsAndMinutes(html) {
  const plain = stripHtml(html)
  const cjk = (plain.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length
  const latin = (plain.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ').match(/[A-Za-z0-9_.-]+/g) || []).length
  const wordCount = cjk + latin
  const minutes = Math.max(1, Math.round(cjk / 350 + latin / 160))
  return { wordCount, timeRequired: `PT${minutes}M` }
}

function buildImageObject(relPath, hexo) {
  const src = relPath || SITE_DEFAULT_OG_IMAGE
  const url = safeMediaUrl(full_url_for.call(hexo, src))
  const info = getImageInfo(src, hexo.source_dir)
  if (info) {
    return {
      '@type': 'ImageObject',
      url,
      width: info.width,
      height: info.height
    }
  }
  return url
}

function buildBreadcrumb(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      const el = {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name
      }
      if (item.url) el.item = item.url
      return el
    })
  }
}

hexo.extend.filter.register('_after_html_render', function (html, locals) {
  const page = locals && locals.page
  if (!page) return

  const config = hexo.config
  const base = config.url.replace(/\/+$/, '')
  const authorEntity = buildAuthorEntity(base)
  const websiteEntity = buildWebSiteEntity(config)
  const graph = []

  // 1. 文章頁
  if (page.__post) {
    const categories = page.categories ? page.categories.toArray() : []
    const tags = page.tags ? page.tags.toArray() : []
    const primaryCat = categories[0]
    const { wordCount, timeRequired } = countWordsAndMinutes(page.content)

    const isTechArticle =
      page.article_type === 'TechArticle' ||
      categories.some(c => c.name === '資訊安全')

    const authors = [{ '@id': `${base}/#author` }]
    if (page.co_author) {
      const coAuthors = Array.isArray(page.co_author) ? page.co_author : [page.co_author]
      for (const name of coAuthors) {
        authors.push({ '@type': 'Person', name })
      }
    }

    const article = {
      '@type': isTechArticle ? ['BlogPosting', 'TechArticle'] : 'BlogPosting',
      '@id': `${page.permalink}#article`,
      headline: page.title,
      description: page.description || config.description,
      url: page.permalink,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': page.permalink
      },
      isPartOf: { '@id': `${base}/#website` },
      datePublished: formatTaipeiISO(page.date),
      dateModified: formatTaipeiISO(page.updated || page.date),
      inLanguage: config.language || 'zh-TW',
      author: authors.length === 1 ? authors[0] : authors,
      publisher: { '@id': `${base}/#author` },
      image: buildImageObject(page.og_image || page.cover || SITE_DEFAULT_OG_IMAGE, hexo),
      wordCount,
      timeRequired
    }

    if (primaryCat) {
      article.articleSection = primaryCat.name
    }
    if (tags.length) {
      article.keywords = tags.map(t => t.name)
    }
    if (page.series) {
      const seriesObj = {
        '@type': 'CreativeWorkSeries',
        name: page.series
      }
      if (primaryCat && primaryCat.name === page.series) {
        seriesObj.url = full_url_for.call(hexo, primaryCat.path)
      }
      article.isPartOf = [{ '@id': `${base}/#website` }, seriesObj]
    }
    if (page.license !== false) {
      article.license = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
    }

    const citations = extractAuthoritativeCitations(page.raw)
    if (citations.length) {
      article.citation = citations
    }

    graph.push(websiteEntity, authorEntity, article)

    // BreadcrumbList：首頁 -> 分類 -> 文章
    const crumbs = [{ name: config.title, url: `${base}/` }]
    if (primaryCat) {
      crumbs.push({
        name: primaryCat.name,
        url: full_url_for.call(hexo, primaryCat.path)
      })
    }
    crumbs.push({ name: page.title, url: page.permalink })
    graph.push(buildBreadcrumb(crumbs))

    // 僅針對頁面中真實可見的 FAQ 區塊輸出 FAQPage
    const faqs = extractVisibleFaq(page.raw)
    if (faqs.length) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${page.permalink}#faq`,
        mainEntity: faqs.map(item => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer
          }
        }))
      })
    }
  } else if (page.__index && (!page.current || page.current === 1)) {
    // 2. 首頁（第 1 頁）
    const posts = (page.posts && typeof page.posts.toArray === 'function')
      ? page.posts.toArray()
      : []
    const blogEntity = {
      '@type': 'Blog',
      '@id': `${base}/#blog`,
      name: config.title,
      description: config.description,
      url: `${base}/`,
      inLanguage: config.language || 'zh-TW',
      author: { '@id': `${base}/#author` },
      publisher: { '@id': `${base}/#author` }
    }
    graph.push(websiteEntity, authorEntity, blogEntity)
    if (posts.length) {
      graph.push({
        '@type': 'ItemList',
        name: '最新文章',
        itemListElement: posts.map((post, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: post.permalink,
          name: post.title
        }))
      })
    }
  } else if (page.type === 'about') {
    // 3. 關於頁（E-E-A-T ProfilePage）
    const aboutUrl = `${base}/about/`
    graph.push(
      websiteEntity,
      authorEntity,
      {
        '@type': 'ProfilePage',
        '@id': `${aboutUrl}#profile`,
        url: aboutUrl,
        name: `${page.title} | ${config.title}`,
        description: page.description || config.description,
        inLanguage: config.language || 'zh-TW',
        dateCreated: formatTaipeiISO(page.date),
        dateModified: formatTaipeiISO(page.updated || page.date),
        isPartOf: { '@id': `${base}/#website` },
        mainEntity: { '@id': `${base}/#author` }
      },
      buildBreadcrumb([
        { name: config.title, url: `${base}/` },
        { name: page.title, url: aboutUrl }
      ])
    )
  } else if (page.category) {
    // 4. 分類頁（主題樞紐頁）
    const catUrl = full_url_for.call(hexo, page.path).replace(/index\.html$/, '')
    const posts = (page.posts && typeof page.posts.toArray === 'function')
      ? page.posts.toArray()
      : []
    graph.push(
      websiteEntity,
      {
        '@type': 'CollectionPage',
        '@id': `${catUrl}#collection`,
        url: catUrl,
        name: `${page.category} | ${config.title}`,
        inLanguage: config.language || 'zh-TW',
        isPartOf: { '@id': `${base}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: posts.length,
          itemListElement: posts.map((post, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: post.permalink,
            name: post.title
          }))
        }
      },
      buildBreadcrumb([
        { name: config.title, url: `${base}/` },
        { name: '分類', url: `${base}/categories/` },
        { name: page.category, url: catUrl }
      ])
    )
  } else {
    return
  }

  const data = {
    '@context': 'https://schema.org',
    '@graph': graph
  }

  // < 逸出避免內容中的 </script> 提前結束標籤
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  const script = `<script type="application/ld+json">${json}</script>`
  return html.replace('</head>', `${script}</head>`)
}, 10)
