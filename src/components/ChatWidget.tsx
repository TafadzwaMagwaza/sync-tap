"use client";

import { useState, useEffect, Suspense, lazy } from "react";
import { Button } from "@/components/ui/button";
import { X, MessageCircle, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * FIX: Map the named export to 'default' so React.lazy accepts it
 */
const ChatKitComponent = lazy(() =>
  import("./ChatKitComponent").then((module) => ({
    default: module.ChatKitComponent,
  }))
);

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [userId, setUserId] = useState("");

  /**
   * Generate persistent user ID
   */
  useEffect(() => {
    if (typeof window === "undefined") return;

    let stored = localStorage.getItem("chat_user_id");

    if (!stored) {
      stored = `user_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      localStorage.setItem("chat_user_id", stored);
    }
    setUserId(stored);
  }, []);

  /**
   * Transition styles (CLS-free)
   */
  const containerClass = cn(
    "fixed bottom-6 right-6 bg-[#0d0d0d] text-white rounded-2xl shadow-2xl",
    "border border-[#2a2a2a] z-50 flex flex-col",
    "origin-bottom-right will-change-transform",
    "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",

    // Open animation
    isOpen
      ? "scale-100 opacity-100 translate-y-0"
      : "scale-0 opacity-0 translate-y-4 pointer-events-none",

    // Minimize (scaleY)
    isMinimized ? "scale-y-[0.1]" : "scale-y-100",

    // Size is fixed → No CLS, no reflow
    "w-[420px] h-[580px]"
  );

  return (
    <>
      {/* Floating FAB Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className={cn(
            "fixed bottom-6 right-6 rounded-full w-14 h-14 z-50 shadow-lg",
            "bg-[#6240dd] hover:bg-[#4e2fd1] text-white",
            "transition-transform duration-300",
            "animate-bounce hover:animate-none"
          )}
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Main Chat Window */}
      <div className={containerClass}>
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-[#2a2a2a] bg-[#141414]">
          <div className="flex items-center space-x-2">
            <div className="bg-[#6240dd] p-1 rounded-md">
              <MessageCircle className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-semibold text-sm">Synq Tech Assistant</h3>
          </div>

          <div className="flex items-center space-x-1">
            {/* Minimize */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMinimized((x) => !x)}
              className="h-6 w-6 text-gray-400 hover:text-white"
            >
              <Minimize2 className="h-3 w-3" />
            </Button>

            {/* Close */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsOpen(false);
                setIsMinimized(false);
              }}
              className="h-6 w-6 text-gray-400 hover:text-white"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Body */}
        {!isMinimized && (
          <div className="flex-1 min-h-0 bg-[#0d0d0d] overflow-hidden">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                  Loading assistant…
                </div>
              }
            >
              <ChatKitComponent userId={userId} userName="Customer" />
            </Suspense>
          </div>
        )}
      </div>
    </>
  );
}