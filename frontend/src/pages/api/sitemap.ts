import { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const baseUrl = 'https://careerinsight.app'
  
  const pages = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/?view=dashboard', priority: '0.9', changefreq: 'daily' },
    { url: '/?view=upload', priority: '0.8', changefreq: 'weekly' },
    { url: '/?view=analysis', priority: '0.8', changefreq: 'weekly' },
    { url: '/?view=community', priority: '0.7', changefreq: 'daily' },
    { url: '/?view=login', priority: '0.5', changefreq: 'monthly' },
    { url: '/?view=register', priority: '0.5', changefreq: 'monthly' },
  ]

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>`

  res.setHeader('Content-Type', 'application/xml')
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate')
  res.status(200).send(sitemap)
}
