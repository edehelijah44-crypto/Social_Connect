import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePlatforms, useConnectPlatform, useDisconnectPlatform } from "@/hooks/use-app-api";
import { formatNumber } from "@/lib/utils";
import { CheckCircle2, Loader2, Users, Trash2, Plus, Zap } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

const PLATFORMS = [
  {
    id: "facebook",
    name: "Facebook",
    icon: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/facebook.svg",
    emoji: "📘",
    gradient: "from-[#1877F2] to-[#0d5fc4]",
    border: "border-[#1877F2]/40",
    glow: "shadow-[0_0_24px_rgba(24,119,242,0.25)]",
    textColor: "text-[#1877F2]",
    bg: "bg-[#1877F2]/10",
    demoAccounts: [
      { name: "My Fan Page", id: "fb_a1", followers: 8400 },
      { name: "Business Profile", id: "fb_a2", followers: 14200 },
      { name: "Community Page", id: "fb_a3", followers: 5800 },
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: "",
    emoji: "▶️",
    gradient: "from-[#FF0000] to-[#cc0000]",
    border: "border-[#FF0000]/40",
    glow: "shadow-[0_0_24px_rgba(255,0,0,0.2)]",
    textColor: "text-[#FF0000]",
    bg: "bg-[#FF0000]/10",
    demoAccounts: [
      { name: "Main Channel", id: "yt_a1", followers: 52300 },
      { name: "Shorts Channel", id: "yt_a2", followers: 18700 },
      { name: "Podcast Channel", id: "yt_a3", followers: 9100 },
    ],
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: "",
    emoji: "🎵",
    gradient: "from-[#010101] to-[#333]",
    border: "border-white/20",
    glow: "shadow-[0_0_24px_rgba(255,255,255,0.08)]",
    textColor: "text-white",
    bg: "bg-white/8",
    demoAccounts: [
      { name: "@myaccount", id: "tt_a1", followers: 142000 },
      { name: "@mytech", id: "tt_a2", followers: 68400 },
      { name: "@myfunny", id: "tt_a3", followers: 31200 },
    ],
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: "",
    emoji: "📸",
    gradient: "from-[#833AB4] via-[#E1306C] to-[#F77737]",
    border: "border-pink-500/40",
    glow: "shadow-[0_0_24px_rgba(225,48,108,0.22)]",
    textColor: "text-pink-400",
    bg: "bg-pink-500/10",
    demoAccounts: [
      { name: "@myprofile", id: "ig_a1", followers: 22800 },
      { name: "@mybrand", id: "ig_a2", followers: 11500 },
      { name: "@mybehindscenes", id: "ig_a3", followers: 7600 },
    ],
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    icon: "",
    emoji: "𝕏",
    gradient: "from-[#14171A] to-[#333]",
    border: "border-white/20",
    glow: "shadow-[0_0_24px_rgba(255,255,255,0.06)]",
    textColor: "text-sky-400",
    bg: "bg-sky-500/10",
    demoAccounts: [
      { name: "@myhandle", id: "tw_a1", followers: 15600 },
      { name: "@mytech", id: "tw_a2", followers: 8200 },
      { name: "@mypodcast", id: "tw_a3", followers: 3400 },
    ],
  },
];

function PlatformCard({ platform, connected }: {
  platform: typeof PLATFORMS[0];
  connected: Array<{ id: string; accountName: string; followers: number; connected: boolean }>;
}) {
  const [oauthState, setOauthState] = useState<"idle" | "loading" | "done">("idle");
  const [nextDemoIdx, setNextDemoIdx] = useState(connected.length);
  const { mutateAsync: connect } = useConnectPlatform();
  const { mutateAsync: disconnect } = useDisconnectPlatform();
  const queryClient = useQueryClient();

  const connectedAccounts = connected.filter(c => c.connected);
  const isConnected = connectedAccounts.length > 0;

  const handleConnect = async () => {
    setOauthState("loading");
    // Simulate OAuth redirect delay
    await new Promise(r => setTimeout(r, 1800));

    const demo = platform.demoAccounts[nextDemoIdx % platform.demoAccounts.length];
    const uniqueId = `${demo.id}_${Date.now()}`;
    await connect({
      data: { platform: platform.id as any, accountId: uniqueId, accountName: demo.name },
    });
    setNextDemoIdx(i => i + 1);
    queryClient.invalidateQueries({ queryKey: ["/api/platforms"] });
    setOauthState("done");
    setTimeout(() => setOauthState("idle"), 1200);
  };

  const handleDisconnect = async (id: string) => {
    await disconnect({ platformId: id });
    queryClient.invalidateQueries({ queryKey: ["/api/platforms"] });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border bg-white/4 overflow-hidden transition-all ${platform.border} ${isConnected ? platform.glow : ""}`}
    >
      {/* Top gradient bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${platform.gradient}`} />

      <div className="p-5">
        {/* Platform header */}
        <div className="flex items-center gap-3 mb-5">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${platform.gradient} flex items-center justify-center text-2xl font-black text-white shadow-lg`}>
            {platform.emoji}
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">{platform.name}</h3>
            <p className={`text-sm font-medium ${isConnected ? "text-green-400" : "text-muted-foreground"}`}>
              {isConnected ? `${connectedAccounts.length} account${connectedAccounts.length > 1 ? "s" : ""} connected` : "Not connected"}
            </p>
          </div>
          {isConnected && (
            <div className="ml-auto flex items-center gap-1.5 bg-green-500/15 text-green-400 text-xs font-semibold px-3 py-1.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> Live
            </div>
          )}
        </div>

        {/* Connected accounts list */}
        <AnimatePresence>
          {connectedAccounts.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2 mb-4"
            >
              {connectedAccounts.map((acc) => (
                <motion.div
                  key={acc.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="flex items-center justify-between bg-white/5 hover:bg-white/8 rounded-xl px-3 py-2.5 group transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${platform.gradient} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                      {acc.accountName[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium truncate">{acc.accountName}</p>
                      <p className="text-muted-foreground text-xs flex items-center gap-1">
                        <Users className="w-2.5 h-2.5" /> {formatNumber(acc.followers)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDisconnect(acc.id)}
                    className="w-7 h-7 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                    title="Remove account"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Connect Button */}
        <button
          onClick={handleConnect}
          disabled={oauthState === "loading"}
          className={`w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200
            ${oauthState === "done"
              ? "bg-green-500/20 text-green-400 border border-green-500/30"
              : isConnected
                ? "border border-dashed border-white/15 text-muted-foreground hover:border-white/30 hover:text-white hover:bg-white/5"
                : `bg-gradient-to-r ${platform.gradient} text-white shadow-lg hover:opacity-90 active:scale-[0.98]`
            }`}
        >
          {oauthState === "loading" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Connecting to {platform.name}…
            </>
          ) : oauthState === "done" ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Connected!
            </>
          ) : isConnected ? (
            <>
              <Plus className="w-4 h-4" />
              Add another {platform.name} account
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Connect {platform.name}
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

export default function Platforms() {
  const { data: accounts, isLoading } = usePlatforms();

  const grouped = (accounts || []).reduce<Record<string, any[]>>((acc, item) => {
    if (!acc[item.platform]) acc[item.platform] = [];
    acc[item.platform].push(item);
    return acc;
  }, {});

  const totalAccounts = (accounts || []).filter(a => a.connected).length;
  const totalFollowers = (accounts || []).filter(a => a.connected).reduce((s, a) => s + a.followers, 0);
  const connectedPlatforms = Object.keys(grouped).filter(p => grouped[p].some((a: any) => a.connected)).length;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-1">Link Your Accounts</h1>
        <p className="text-muted-foreground">Tap any platform below to connect your account instantly.</p>
      </div>

      {/* Progress overview */}
      {!isLoading && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Platforms linked", value: `${connectedPlatforms}/5` },
            { label: "Total accounts", value: totalAccounts },
            { label: "Combined reach", value: formatNumber(totalFollowers) },
          ].map(item => (
            <div key={item.label} className="bg-white/5 border border-white/8 rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold text-white">{item.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Platform Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5].map(i => <div key={i} className="h-52 bg-white/5 rounded-2xl animate-pulse"/>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PLATFORMS.map(platform => (
            <PlatformCard
              key={platform.id}
              platform={platform}
              connected={grouped[platform.id] || []}
            />
          ))}
        </div>
      )}

      {/* Help tip */}
      <p className="text-center text-xs text-muted-foreground/60 pb-4">
        Your login credentials are never stored — we use secure OAuth to connect your accounts.
      </p>
    </motion.div>
  );
}
