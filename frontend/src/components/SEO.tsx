import Head from 'next/head'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  ogImage?: string
  ogType?: string
  canonical?: string
  noIndex?: boolean
}

export default function SEO({
  title = 'CareerInsight - AI-Powered Career Navigation',
  description = 'Transform your career with AI-powered resume analysis, personalized learning roadmaps, and career readiness scores.',
  keywords = 'career navigation, resume analysis, AI career coach, job search, learning roadmap',
  ogImage = 'https://careerinsight.app/og-image.png',
  ogType = 'website',
  canonical = 'https://careerinsight.app',
  noIndex = false,
}: SEOProps) {
  const fullTitle = title.includes('CareerInsight') ? title : `${title} | CareerInsight`
  
  return (
    <Head>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="CareerInsight" />
      
      {/* Robots */}
      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large" />
      )}
      
      {/* Canonical */}
      <link rel="canonical" href={canonical} />
      
      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="CareerInsight" />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonical} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={ogImage} />
    </Head>
  )
}
