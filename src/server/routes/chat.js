const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

// Initialize OpenAI - will use environment variable
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post('/chat', async (req, res) => {
  try {
    const { message, threadId } = req.body;

    console.log('Received chat request:', { message, threadId });

    // Validate input
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required and must be a string' });
    }

    // Create or use existing thread
    let currentThreadId = threadId;
    if (!currentThreadId) {
      const thread = await openai.beta.threads.create();
      currentThreadId = thread.id;
    }

    // Add message to thread
    await openai.beta.threads.messages.create(currentThreadId, {
      role: 'user',
      content: message,
    });

    // Run the assistant (using your workflow ID)
    const run = await openai.beta.threads.runs.create(currentThreadId, {
      assistant_id: process.env.NEXT_PUBLIC_WORKFLOW_ID,
    });

    // Poll for completion
    let runResult = await openai.beta.threads.runs.retrieve(
      currentThreadId, 
      run.id
    );
    
    const maxAttempts = 30;
    let attempts = 0;
    
    while ((runResult.status === 'in_progress' || runResult.status === 'queued') && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      runResult = await openai.beta.threads.runs.retrieve(
        currentThreadId, 
        run.id
      );
      attempts++;
    }

    if (runResult.status === 'completed') {
      const messages = await openai.beta.threads.messages.list(currentThreadId);
      const latestMessage = messages.data
        .filter(msg => msg.role === 'assistant')
        .sort((a, b) => b.created_at - a.created_at)[0];
      
      const responseText = latestMessage?.content[0]?.type === 'text' 
        ? latestMessage.content[0].text.value 
        : 'I apologize, but I could not generate a response.';

      res.json({
        response: responseText,
        threadId: currentThreadId,
      });
    } else {
      res.status(500).json({ 
        error: `Assistant run failed with status: ${runResult.status}` 
      });
    }

  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;