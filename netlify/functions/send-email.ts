import { Handler } from '@netlify/functions';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const handler: Handler = async (event) => {
  // Handle CORS (Optional, usually handled by Netlify, but good for local dev debugging)
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  if (!process.env.RESEND_API_KEY) {
    return { statusCode: 500, body: 'Missing API Key configuration' };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { firstName, lastName, email, company, subject, message } = body;

    // Validate required fields
    if (!email || !message) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing required fields' }) };
    }

    const data = await resend.emails.send({
      from: 'Contact Form <onboarding@resend.dev>', // Or your verified domain
      to: ['vmanhakait@gmail.com'], 
      replyTo: email,
      subject: `New Contact: ${subject || 'No Subject'}`,
      html: `
        <div style="font-family: sans-serif;">
          <h1>New Message from ${firstName} ${lastName}</h1>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Company:</strong> ${company || 'N/A'}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <hr />
          <h3>Message:</h3>
          <p style="white-space: pre-wrap;">${message}</p>
        </div>
      `,
    });

    return {
      statusCode: 200,
      body: JSON.stringify(data),
    };
  } catch (error) {
    console.error('Resend Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to send email' }),
    };
  }
};