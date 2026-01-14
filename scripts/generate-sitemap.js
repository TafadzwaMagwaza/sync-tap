// scripts/generate-sitemap.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ES modules equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base URL
const baseUrl = 'https://synqtech-tap-demo.netlify.app';

// Static pages for your NFC business card platform
const staticPages = [
  '',
  '/features',
  '/pricing', 
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/login',
  '/signup',
  '/dashboard'
];

// Example profile pages (you can expand this dynamically)
const profilePages = [
  '/profile/owami',
  '/profile/demo'
];

const allPages = [...staticPages, ...profilePages];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
  ${allPages.map(page => {
    const url = page === '' ? baseUrl : `${baseUrl}${page}`;
    const priority = page === '' ? '1.0' : 
                    page.startsWith('/profile') ? '0.6' : 
                    ['/features', '/pricing'].includes(page) ? '0.9' : '0.7';
    
    const changefreq = page === '' ? 'weekly' : 
                      page.startsWith('/profile') ? 'weekly' : 
                      ['/features', '/pricing'].includes(page) ? 'monthly' : 'yearly';
    
    return `
  <url>
    <loc>${url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  }).join('')}
</urlset>`;

// Ensure public directory exists
const publicDir = path.join(__dirname, '../public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Write sitemap to public folder
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
console.log('✅ Sitemap generated successfully!');

// Generate robots.txt
const robots = `# https://www.robotstxt.org/robotstxt.html
User-agent: *
Allow: /

# SEO Optimization for Synq Tech - NFC Business Cards
# Targeting: South Africa, Zimbabwe, Southern Africa

# Sitemap
Sitemap: ${baseUrl}/sitemap.xml

# Allow crawling of profile pages for SEO
Allow: /profile/
Allow: /features/
Allow: /pricing/

# Disallow admin and API routes
Disallow: /api/
Disallow: /admin/
Disallow: /dashboard/

# Crawl delay for better server performance
Crawl-delay: 1

# NFC Business Cards & Digital Profile Keywords
# South Africa: Johannesburg, Cape Town, Durban, Pretoria
# Zimbabwe: Harare, Bulawayo, Mutare, Gweru
# Services: NFC business cards, digital profiles, smart cards, contactless networking`;

fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots);
console.log('✅ Robots.txt generated successfully!');