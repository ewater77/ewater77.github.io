/**
 * GEO（Generative Engine Optimization）生成器：
 * 自動產出 /llms.txt（符合 llmstxt.org 規範的站台導覽索引）
 * 與 /llms-full.txt（全站已發布文章的乾淨 Markdown 知識庫全文）。
 * 僅收錄已發布文章（自動排除草稿與 published: false）。
 */

'use strict'

const fs = require('fs')
const path = require('path')
const { formatTaipeiISO, cleanMarkdownForLlm } = require('../tools/seo-utils.cjs')

function formatDateOnly(d) {
  const iso = formatTaipeiISO(d)
  return iso ? iso.slice(0, 10) : ''
}

hexo.extend.generator.register('llms_txt', function (locals) {
  const config = hexo.config
  const base = config.url.replace(/\/+$/, '')

  const posts = locals.posts.toArray()
    .filter(p => p.published !== false)
    .sort((a, b) => b.date.valueOf() - a.date.valueOf())

  const byCategory = new Map()
  for (const post of posts) {
    const cats = post.categories ? post.categories.toArray() : []
    const catName = cats.length ? cats[0].name : '未分類'
    if (!byCategory.has(catName)) byCategory.set(catName, [])
    byCategory.get(catName).push(post)
  }

  // 1. 生成 /llms.txt
  const idxLines = [
    `# ${config.title}`,
    '',
    `> ${config.description}`,
    '',
    `- **Site URL**: ${base}/`,
    `- **Language**: ${config.language || 'zh-TW'} (繁體中文 / Traditional Chinese)`,
    '- **Author**: Walter（瓦特）— 綠界科技資訊安全部經理 / 資安工程師、OffSec OSCP 認證持有者、ISDA 資訊安全發展協會成員',
    '- **Core Topics**: 資訊安全、AI 資安、Prompt Injection、OWASP LLM Top 10、滲透測試、OSCP 考照、防詐騙與社交工程、密碼安全、數位鑑識、IoT 資安、看電影學資安',
    `- **Author Profile**: [關於我](${base}/about/)`,
    `- **Full Text Knowledge Base**: [llms-full.txt](${base}/llms-full.txt)`,
    `- **Feeds & Sitemap**: [Atom](${base}/atom.xml) | [RSS 2.0](${base}/rss2.xml) | [Sitemap](${base}/sitemap.xml)`,
    ''
  ]

  const preferredOrder = ['資訊安全', '看電影學資安', '生活雜記']
  const orderedCats = [
    ...preferredOrder.filter(c => byCategory.has(c)),
    ...[...byCategory.keys()].filter(c => !preferredOrder.includes(c))
  ]

  for (const catName of orderedCats) {
    const catPosts = byCategory.get(catName)
    idxLines.push(`## ${catName}（${catPosts.length} 篇）`, '')
    for (const post of catPosts) {
      const desc = (post.description || '').replace(/\s+/g, ' ').trim()
      const pub = formatDateOnly(post.date)
      const mod = formatDateOnly(post.updated || post.date)
      const tags = post.tags ? post.tags.toArray().map(t => t.name).join(', ') : ''
      const dateMeta = mod && mod !== pub ? `發布 ${pub} / 更新 ${mod}` : `發布 ${pub}`
      idxLines.push(`- [${post.title}](${post.permalink}): ${desc}（${dateMeta}${tags ? `；標籤：${tags}` : ''}）`)
    }
    idxLines.push('')
  }

  idxLines.push(
    '## Citation & Usage',
    '',
    '- 引用本站內容時請附上原文標題、作者（Walter）與對應 Canonical URL。',
    '- 本站文章除另有註明外，採 CC BY-NC-SA 4.0 授權。',
    ''
  )

  // 2. 生成 /llms-full.txt
  const fullLines = [
    `# ${config.title} — Full Published Content`,
    '',
    `> ${config.description}`,
    '',
    `Source: ${base}/`,
    `Author: Walter（綠界科技資訊安全部經理、OSCP 持有者、ISDA 資訊安全發展協會成員）`,
    `Language: ${config.language || 'zh-TW'}`,
    `Total Published Posts: ${posts.length}`,
    ''
  ]

  // 加入關於頁內容強化作者實體（E-E-A-T）
  const aboutPath = path.join(hexo.source_dir, 'about', 'index.md')
  if (fs.existsSync(aboutPath)) {
    const aboutRaw = fs.readFileSync(aboutPath, 'utf8')
    fullLines.push(
      '---',
      '',
      `## 關於作者（${base}/about/）`,
      '',
      cleanMarkdownForLlm(aboutRaw),
      ''
    )
  }

  for (const post of posts) {
    const cats = post.categories ? post.categories.toArray().map(c => c.name).join(' / ') : ''
    const tags = post.tags ? post.tags.toArray().map(t => t.name).join(', ') : ''
    const pub = formatTaipeiISO(post.date)
    const mod = formatTaipeiISO(post.updated || post.date)

    fullLines.push(
      '---',
      '',
      `# ${post.title}`,
      '',
      `- URL: ${post.permalink}`,
      `- Author: ${post.author || config.author}${post.co_author ? `, ${post.co_author}` : ''}`,
      `- Published: ${pub}`,
      `- Updated: ${mod}`,
      cats ? `- Category: ${cats}` : null,
      post.series ? `- Series: ${post.series}` : null,
      tags ? `- Tags: ${tags}` : null,
      post.description ? `- Summary: ${post.description}` : null,
      '',
      cleanMarkdownForLlm(post.raw),
      ''
    )
  }

  return [
    {
      path: 'llms.txt',
      data: idxLines.filter(line => line !== null).join('\n')
    },
    {
      path: 'llms-full.txt',
      data: fullLines.filter(line => line !== null).join('\n')
    }
  ]
})
