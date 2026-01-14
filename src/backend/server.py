from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
import httpx
from dotenv import load_dotenv
import random

# Load environment variables
load_dotenv()

app = FastAPI()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080", 
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

class SessionRequest(BaseModel):
    user_id: str
    name: Optional[str] = None

class ChatRequest(BaseModel):
    user_id: str
    message: str

# Smart fallback responses for Synq Tech
SYNQ_RESPONSES = {
    "greeting": [
        "Hello! I'm your Synq Tech support assistant. How can I help you with our NFC products today?",
        "Hi there! Welcome to Synq Tech support. What can I help you with?",
        "Greetings! I'm here to assist you with Synq Tech devices and services."
    ],
    "help": [
        "I can help you with Synq Dot setup, Synq Pro configuration, or general questions about our NFC technology.",
        "For technical support, I recommend checking our setup guides or contacting our specialist team for detailed assistance.",
        "Our support team can help with product setup, troubleshooting, and integration questions."
    ],
    "products": [
        "Synq Tech offers NFC devices like Synq Dot for personal use and Synq Pro for business applications.",
        "Our products include Synq Dot, Synq Pro, and Synq Business Tap - all designed to connect physical items to digital experiences.",
        "We specialize in NFC technology devices that bridge physical products with digital profiles and interactions."
    ],
    "profile": [
        "Yes, you can update your profile information after purchase! Visit your account dashboard to manage your settings.",
        "Profile updates are definitely possible after purchase. Log into your Synq Tech account to make changes.",
        "You can modify your profile information at any time through your account settings on our platform."
    ],
    "purchase": [
        "For purchase-related questions, our sales team can provide detailed information about pricing and options.",
        "I can help direct you to the right team for purchase inquiries. What specific product are you interested in?",
        "Our product specialists can assist with purchase decisions and provide current pricing information."
    ],
    "default": [
        "Thank you for your question! Our Synq Tech specialists can provide detailed assistance with that.",
        "I'd be happy to help you with that. Let me connect you with our support team for the best assistance.",
        "That's a great question! For the most accurate information, I recommend contacting our Synq Tech support team."
    ]
}

def get_smart_response(user_message: str):
    """Generate a context-aware fallback response"""
    message_lower = user_message.lower()
    
    if any(word in message_lower for word in ['hello', 'hi', 'hey', 'greetings']):
        return random.choice(SYNQ_RESPONSES["greeting"])
    elif any(word in message_lower for word in ['help', 'support', 'assist', 'problem', 'trouble']):
        return random.choice(SYNQ_RESPONSES["help"])
    elif any(word in message_lower for word in ['product', 'device', 'nfc', 'synq dot', 'synq pro', 'business tap']):
        return random.choice(SYNQ_RESPONSES["products"])
    elif any(word in message_lower for word in ['profile', 'account', 'update', 'information', 'details']):
        return random.choice(SYNQ_RESPONSES["profile"])
    elif any(word in message_lower for word in ['purchase', 'buy', 'price', 'cost', 'order']):
        return random.choice(SYNQ_RESPONSES["purchase"])
    else:
        return random.choice(SYNQ_RESPONSES["default"])

@app.post("/api/session")
async def create_session(req: SessionRequest):
    """Creates a session and returns success message"""
    try:
        print(f"✅ Session created for user: {req.user_id}")
        return {
            "success": True,
            "user_id": req.user_id,
            "name": req.name or "Guest",
            "message": "Session ready for chat"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat_message(req: ChatRequest):
    """Handles chat messages with smart fallback"""
    try:
        print(f"💬 Chat request from {req.user_id}: {req.message}")
        
        # Try OpenAI API if key is available and not rate limited
        if OPENAI_API_KEY and OPENAI_API_KEY.startswith('sk-'):
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://api.openai.com/v1/chat/completions",
                        headers={
                            "Content-Type": "application/json",
                            "Authorization": f"Bearer {OPENAI_API_KEY}",
                        },
                        json={
                            "model": "gpt-3.5-turbo",
                            "messages": [
                                {
                                    "role": "system", 
                                    "content": """You are a helpful customer support assistant for Synq Tech, a company that makes NFC devices. 
                                    Keep responses brief (1-2 sentences), helpful, and focused on customer support.
                                    Mention specific products like Synq Dot, Synq Pro when relevant."""
                                },
                                {
                                    "role": "user", 
                                    "content": req.message
                                }
                            ],
                            "max_tokens": 150,
                            "temperature": 0.7
                        },
                        timeout=10.0  # Shorter timeout for faster fallback
                    )
                    
                    if response.status_code == 200:
                        data = response.json()
                        assistant_response = data["choices"][0]["message"]["content"]
                        print("✅ Using OpenAI response")
                        return {
                            "success": True,
                            "response": assistant_response,
                            "user_id": req.user_id,
                            "source": "openai"
                        }
                    else:
                        print(f"⚠️ OpenAI failed: {response.status_code}, using fallback")
                        if response.status_code == 429:
                            print("🔁 Rate limited - will use fallback for future requests")
                        
            except Exception as e:
                print(f"⚠️ OpenAI error: {e}, using fallback")
        
        # Use smart fallback
        fallback_response = get_smart_response(req.message)
        print("🔄 Using smart fallback response")
        
        return {
            "success": True,
            "response": fallback_response,
            "user_id": req.user_id,
            "source": "fallback"
        }
            
    except Exception as e:
        print(f"💥 Chat error: {str(e)}")
        # Even if everything fails, return a basic response
        return {
            "success": True,
            "response": "Thank you for your message. Our Synq Tech team will assist you shortly.",
            "user_id": req.user_id,
            "source": "error_fallback"
        }

# Debug endpoints
@app.get("/debug/api-key")
async def debug_api_key():
    """Debug endpoint to check API key status"""
    try:
        print("🔍 Debug API key check...")
        
        # Check if API key is loaded
        api_key_from_env = os.getenv("OPENAI_API_KEY")
        
        debug_info = {
            "api_key_loaded": bool(api_key_from_env),
            "api_key_length": len(api_key_from_env) if api_key_from_env else 0,
            "api_key_prefix": api_key_from_env[:10] + "..." if api_key_from_env else "None",
            "env_file_loaded": "✅" if api_key_from_env else "❌"
        }
        
        # Test API key if available
        if api_key_from_env and api_key_from_env.startswith('sk-'):
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.get(
                        "https://api.openai.com/v1/models",
                        headers={"Authorization": f"Bearer {api_key_from_env}"},
                        timeout=10.0
                    )
                    
                    debug_info["openai_api_status"] = response.status_code
                    debug_info["openai_api_working"] = response.status_code == 200
                    
                    if response.status_code != 200:
                        debug_info["openai_error"] = response.text
                        
            except Exception as e:
                debug_info["openai_test_error"] = str(e)
        else:
            debug_info["openai_api_status"] = "Not tested - invalid key format"
        
        return debug_info
        
    except Exception as e:
        return {"error": f"Debug failed: {str(e)}"}

@app.get("/debug/status")
async def debug_status():
    """Simple status check"""
    return {
        "status": "✅ Server is running",
        "openai_configured": bool(os.getenv("OPENAI_API_KEY")),
        "timestamp": "2024-01-08T18:30:00Z"
    }

@app.get("/")
def read_root():
    return {"message": "FastAPI server is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)