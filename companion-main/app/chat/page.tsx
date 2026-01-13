"use client";

import { MessageCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ChatUI from "@/components/ChatUI";
import { useAuthGuard } from "@/hooks/useAuthGuard";

export default function ChatPage() {
  const { user, loading } = useAuthGuard();

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <p className="text-textdark/70">Connecting to your companion...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          title="AI Chat Companion"
          subtitle="Your judgment-free space to share and receive support"
          icon={<MessageCircle className="h-8 w-8" />}
          
        />
        {/* under PageHeader in app/chat/page.tsx */}
<p className="mt-1 text-[11px] text-textdark/50">
  If messages stop sending or something feels off, try logging out and
  logging back in. That refreshes your secure session.
</p>

        <div className="h-[600px] md:h-[700px] fade-in">
          <ChatUI userId={user.id} />
        </div>
      </div>
    </div>
  );
}
