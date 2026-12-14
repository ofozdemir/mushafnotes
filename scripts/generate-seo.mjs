import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const config = JSON.parse(await readFile(path.join(root, 'site.config.json'), 'utf8'))
const siteUrl = config.siteUrl.replace(/\/+$/, '')
const sureCount = Number(config.sureCount ?? 114)

const staticUrls = [
  { loc: `${siteUrl}/`, priority: '1.0', changefreq: 'weekly' },
  { loc: `${siteUrl}/auth.html`, priority: '0.3', changefreq: 'monthly' },
]

const sureUrls = Array.from({ length: sureCount }, (_, index) => ({
  loc: `${siteUrl}/sure/${index + 1}`,
  priority: '0.6',
  changefreq: 'monthly',
}))

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...[...staticUrls, ...sureUrls].flatMap((entry) => [
    '  <url>',
    `    <loc>${entry.loc}</loc>`,
    `    <lastmod>${config.lastmod}</lastmod>`,
    `    <changefreq>${entry.changefreq}</changefreq>`,
    `    <priority>${entry.priority}</priority>`,
    '  </url>',
  ]),
  '</urlset>',
  '',
].join('\n')

const robots = `# ${config.siteName} — ${siteUrl}
# Tüm arama motorları ve yapay zekâ tarayıcılarına açıktır.

User-agent: *
Allow: /

# Arama motorları
User-agent: Googlebot
Allow: /
User-agent: Bingbot
Allow: /
User-agent: DuckDuckBot
Allow: /
User-agent: YandexBot
Allow: /

# Yapay zekâ tarayıcıları ve ajanları
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: anthropic-ai
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: CCBot
Allow: /
User-agent: cohere-ai
Allow: /
User-agent: meta-externalagent
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`

await writeFile(path.join(root, 'public/sitemap.xml'), sitemap, 'utf8')
await writeFile(path.join(root, 'public/robots.txt'), robots, 'utf8')
console.log(`✓ public/sitemap.xml (${staticUrls.length + sureUrls.length} URL)`)
console.log('✓ public/robots.txt')
