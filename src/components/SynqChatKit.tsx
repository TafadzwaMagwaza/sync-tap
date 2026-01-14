// ============================================
// FRONTEND: SynqChatKit.tsx Component
// ============================================
import React, { useCallback, useState } from "react";
import { X, MessageCircle } from "lucide-react";

interface SynqChatKitProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SynqChatKit: React.FC<SynqChatKitProps> = ({ isOpen, onClose }) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate unique device ID for user
  const getDeviceId = useCallback(() => {
    let deviceId = localStorage.getItem("synq_device_id");
    if (!deviceId) {
      deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem("synq_device_id", deviceId);
    }
    return deviceId;
  }, []);

  // Fetch session token when chat opens
  const initializeChatKit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const deviceId = getDeviceId();
      const response = await fetch("/api/backend/getChatKitSessionToken", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId }),
      });

      if (!response.ok) {
        throw new Error("Failed to initialize chat");
      }

      const data = await response.json();
      setClientSecret(data.client_secret);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("ChatKit initialization error:", err);
    } finally {
      setLoading(false);
    }
  }, [getDeviceId]);

  React.useEffect(() => {
    if (isOpen && !clientSecret) {
      initializeChatKit();
    }
  }, [isOpen, clientSecret, initializeChatKit]);

  return (
    <>
      {/* Chat Widget Container */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          <div className="bg-black rounded-3xl shadow-2xl w-96 h-[650px] flex flex-col border border-gray-800 overflow-hidden">
            {/* Header */}
            <div className="bg-black p-5 border-b border-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-white font-bold text-2xl">synq</div>
                </div>
                <button
                  onClick={onClose}
                  className="hover:bg-gray-900 p-2 rounded-full transition"
                >
                  <X size={20} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Chat Content */}
            <div className="flex-1 overflow-y-auto p-5 bg-black flex flex-col justify-center items-center">
              {loading && (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-400">Initializing chat...</p>
                </div>
              )}

              {error && (
                <div className="text-center">
                  <p className="text-red-500 mb-4">{error}</p>
                  <button
                    onClick={initializeChatKit}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                  >
                    Retry
                  </button>
                </div>
              )}

              {clientSecret && (
                <div className="w-full h-full">
                  {/* ChatKit iframe or component would be loaded here */}
                  {/* This is where the actual ChatKit widget renders */}
                  <div
                    id="chatkit-container"
                    className="w-full h-full"
                    data-client-secret={clientSecret}
                  />
                </div>
              )}

              {!loading && !error && !clientSecret && (
                <div className="text-center">
                  <div className="text-white text-3xl font-bold mb-4">
                    Hi there 👋
                  </div>
                  <div className="text-2xl text-white mb-8">
                    How can we help?
                  </div>
                  <button
                    onClick={initializeChatKit}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition"
                  >
                    Start Chat
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => {
            // Trigger open
          }}
          className="fixed bottom-6 right-6 z-50 rounded-full p-4 shadow-2xl hover:shadow-xl transition-all transform hover:scale-110 bg-black hover:bg-gray-900 border border-gray-800"
        >
          <MessageCircle size={24} className="text-white" />
        </button>
      )}
    </>
  );
};