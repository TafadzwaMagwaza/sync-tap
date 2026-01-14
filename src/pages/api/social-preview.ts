// pages/api/social-preview.ts
import { NextApiRequest, NextApiResponse } from 'next';

interface SocialPreviewData {
  image: string;
  title: string;
  description: string;
  type: string;
  success?: boolean;
  fallback?: boolean;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL
    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid URL' });
    }

    console.log('🔍 Fetching preview for URL:', url);
    
    let previewData: SocialPreviewData;

    // Handle different platforms
    if (url.includes('instagram.com')) {
      previewData = await getInstagramPreview(url);
    } else if (url.includes('tiktok.com')) {
      previewData = await getTikTokPreview(url);
    } else if (url.includes('twitter.com') || url.includes('x.com')) {
      previewData = await getTwitterPreview(url);
    } else if (url.includes('youtube.com') || url.includes('youtu.be')) {
      previewData = await getYouTubePreview(url);
    } else if (url.includes('vimeo.com')) {
      previewData = await getVimeoPreview(url);
    } else {
      previewData = await getGenericPreview(url);
    }

    console.log('✅ Preview data generated for:', url);
    
    res.status(200).json(previewData);
  } catch (error) {
    console.error('❌ Social preview error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch preview data',
      fallback: true
    });
  }
}

// Instagram Preview
async function getInstagramPreview(url: string): Promise<SocialPreviewData> {
  const accessToken = process.env.FACEBOOK_ACCESS_TOKEN;
  
  if (!accessToken) {
    console.log('⚠️ No Facebook access token found, using fallback');
    return getInstagramFallback(url);
  }

  try {
    const cleanUrl = url.split('?')[0];
    const apiUrl = `https://graph.facebook.com/v18.0/instagram_oembed?url=${encodeURIComponent(cleanUrl)}&access_token=${accessToken}`;
    
    console.log('📡 Calling Instagram API...');
    const response = await fetch(apiUrl);

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Instagram API success');
      
      return {
        image: data.thumbnail_url,
        title: data.title || 'Instagram Post',
        description: data.author_name || 'Instagram',
        type: 'instagram',
        success: true
      };
    } else {
      console.error('❌ Instagram API error:', response.status);
      return getInstagramFallback(url);
    }
  } catch (error) {
    console.error('❌ Instagram preview error:', error);
    return getInstagramFallback(url);
  }
}

function getInstagramFallback(url: string): SocialPreviewData {
  return {
    image: `https://source.unsplash.com/random/400x400/?instagram&${Date.now()}`,
    title: 'Instagram Post',
    description: 'Embedded Instagram content',
    type: 'instagram',
    fallback: true
  };
}

// YouTube Preview
async function getYouTubePreview(url: string): Promise<SocialPreviewData> {
  try {
    const videoId = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1];
    
    if (videoId) {
      return {
        image: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        title: 'YouTube Video',
        description: 'Embedded YouTube content',
        type: 'youtube',
        success: true
      };
    }
  } catch (error) {
    console.error('YouTube preview error:', error);
  }

  return {
    image: `https://source.unsplash.com/random/800x450/?youtube&${Date.now()}`,
    title: 'YouTube Video',
    description: 'Embedded YouTube content',
    type: 'youtube',
    fallback: true
  };
}

// Other platform functions (simplified)
async function getTikTokPreview(url: string): Promise<SocialPreviewData> {
  return {
    image: `https://source.unsplash.com/random/400x600/?tiktok&${Date.now()}`,
    title: 'TikTok Video',
    description: 'Embedded TikTok content',
    type: 'tiktok',
    fallback: true
  };
}

async function getTwitterPreview(url: string): Promise<SocialPreviewData> {
  return {
    image: `https://source.unsplash.com/random/400x300/?twitter&${Date.now()}`,
    title: 'Twitter Post',
    description: 'Embedded Twitter content',
    type: 'twitter',
    fallback: true
  };
}

async function getVimeoPreview(url: string): Promise<SocialPreviewData> {
  return {
    image: `https://source.unsplash.com/random/800x450/?vimeo&${Date.now()}`,
    title: 'Vimeo Video',
    description: 'Embedded Vimeo content',
    type: 'vimeo',
    fallback: true
  };
}

async function getGenericPreview(url: string): Promise<SocialPreviewData> {
  return {
    image: `https://source.unsplash.com/random/400x300/?website&${Date.now()}`,
    title: 'Website',
    description: `Content from ${new URL(url).hostname}`,
    type: 'website',
    fallback: true
  };
}