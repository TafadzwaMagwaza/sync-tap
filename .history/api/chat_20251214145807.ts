// api/chat.ts
import type { VercelRequest, VercelResponse } from '@vercel/node';

// Simple response generator (works without OpenAI)
function generateResponse(message: string): string {
  const lowerMessage = message.toLowerCase();

  // Greetings
  if (lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
    return "Hello! Welcome to Synq Tech support. How can I help you today?";
  }

  // NFC questions
  if (lowerMessage.includes('nfc') || lowerMessage.includes('tap') || lowerMessage.includes('scan')) {
    return "NFC (Near Field Communication) allows your Synq card to instantly share your contact information when tapped against a smartphone. Simply hold your card near the back of any NFC-enabled phone to share your profile! Most modern smartphones (iPhone XS and newer, most Android phones) support NFC.";
  }

  // Profile questions
  if (lowerMessage.includes('profile') || lowerMessage.includes('edit') || lowerMessage.includes('update')) {
    return "You can edit your profile from your Dashboard. Click on the 'Profile' tab to update your information, add social links, upload a profile photo, and customize your digital business card. Your changes are saved automatically!";
  }

  // Card/Product questions
  if (lowerMessage.includes('card') || lowerMessage.includes('buy') || lowerMessage.includes('order') || lowerMessage.includes('purchase')) {
    return "Check out our Products page for our range of NFC-enabled business cards! We offer different styles including classic, metal, and custom designs. Each card comes pre-programmed and ready to use with your digital profile.";
  }

  // Pricing questions
  if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('how much')) {
    return "Our pricing varies based on the card type and quantity. Visit our Products page for detailed pricing, or contact our sales team at sales@synqtech.com for custom quotes on bulk orders!";
  }

  // Help/Support
  if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('issue') || lowerMessage.includes('problem')) {
    return "I'm here to help! You can ask me about:\n• Setting up your NFC card\n• Editing your profile\n• Adding social links\n• Troubleshooting issues\n\nFor account-specific issues, email us at support@synqtech.com";
  }

  // Account questions
  if (lowerMessage.includes('account') || lowerMessage.includes('login') || lowerMessage.includes('password')) {
    return "For account-related issues like password resets or login problems, please use the 'Forgot Password' link on the login page, or contact support@synqtech.com for assistance.";
  }

  // Social links
  if (lowerMessage.includes('social') || lowerMessage.includes('link') || lowerMessage.includes('instagram') || lowerMessage.includes('linkedin')) {
    return "You can add social media links from your Dashboard! Go to the Profile tab, scroll to 'Social Media Links', and click on any category to add your profiles. We support 50+ platforms including Instagram, LinkedIn, TikTok, GitHub, and more!";
  }

  // Thanks
  if (lowerMessage.match(/(thank|thanks|thx|ty)/)) {
    return "You're welcome! Is there anything else I can help you with?";
  }

  // Goodbye
  if (lowerMessage.match(/(bye|goodbye|see you|later)/)) {
    return "Goodbye! Feel free to come back anytime you have questions. Have a great day! 👋";
  }

  // Default response
  return "Thanks for your message! I'm here to help with questions about Synq Tech digital business cards, NFC technology, and your profile setup. Feel free to ask about:\n\n• How NFC cards work\n• Setting up your profile\n• Adding social links\n• Ordering cards\n\nOr email us at support@synqtech.com for personalized assistance!";
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { user_id, message, session_id } = req.body || {};

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Generate response
    const response = generateResponse(message);

    return res.status(200).json({
      response,
      user_id,
      session_id,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Chat error:', error);
    return res.status(500).json({ 
      response: "I'm having trouble right now. Please try again or email support@synqtech.com",
      error: true 
    });
  }
}