import { motion, AnimatePresence } from "framer-motion";
import { usePlatforms, useConnectPlatform, useDisconnectPlatform } from "@/hooks/use-app-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/lib/utils";
import { CheckCircle2, Plus, Trash2, Users, ChevronDown, ChevronUp, Wifi } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

const PLATFORM_META: Record<string, { label: string; color: string; bg: string; textColor: string; emoji: string }> = {
  facebook:  { label: "Facebook",  color: "bg-blue-600",   bg: "bg-blue-600/10",   textColor: "text-blue-400",   emoji: "f" },
  youtube:   { label: "YouTube",   color: "bg-red-600",    bg: "bg-red-600/10",    textColor: "text-red-400",    emoji: "▶" },
  tiktok:    { label: "TikTok",    color: "bg-zinc-800",   bg: "bg-zinc-700/20",   textColor: "text-zinc-300",   emoji: "♪" },
  instagram: { label: "Instagram", color: "bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500", bg: "bg-pink-600/10", textColor: "text-pink-400", emoji: "◈" },
  twitter:   { label: "Twitter/X", color: "bg-sky-500",    bg: "bg-sky-600/10",    textColor: "text-sky-400",    emoji: "𝕏" },
};

const DEMO_ACCOUNTS: Record<string, Array<{ name: string; id: string; followers: number }>> = {
  facebook:  [
    { name: "Business Fan Page", id: `fb_new_${Date.now()}_1`, followers: 3200 },
    { name: "Community Group",   id: `fb_new_${Date.now()}_2`, followers: 1800 },
    { name: "Brand Showcase",    id: `fb_new_${Date.now()}_3`, followers: 5100 },
  ],
  youtube:   [
    { name: "Gaming Channel",    id: `yt_new_${Date.now()}_1`, followers: 7400 },
    { name: "Tutorial Series",   id: `yt_new_${Date.now()}_2`, followers: 3900 },
    { name: "Reaction Videos",   id: `yt_new_${Date.now()}_3`, followers: 12000 },
  ],
  tiktok:    [
    { name: "@odinewaccount1",   id: `tt_new_${Date.now()}_1`, followers: 22000 },
    { name: "@odinewaccount2",   id: `tt_new_${Date.now()}_2`, followers: 8800 },
    { name: "@odinewaccount3",   id: `tt_new_${Date.now()}_3`, followers: 41000 },
  ],
  instagram: [
    { name: "@odinewpage1",      id: `ig_new_${Date.now()}_1`, followers: 4600 },
    { name: "@odinewpage2",      id: `ig_new_${Date.now()}_2`, followers: 9100 },
    { name: "@odinewpage3",      id: `ig_new_${Date.now()}_3`, followers: 2300 },
  ],
  twitter:   [
    { name: "@ODI_NewAcc1",      id: `tw_new_${Date.now()}_1`, followers: 1100 },
    { name: "@ODI_NewAcc2",      id: `tw_new_${Date.now()}_2`, followers: 6700 },
    { name: "@ODI_NewAcc3",      id: `tw_new_${Date.now()}_3`, followers: 4200 },
  ],
};

type Account = {
  id: string;
  platform: string;
  accountName: string;
  accountId: string;
  connected: boolean;
  followers: number;
};

function PlatformCard({ platform, accounts }: { platform: string; accounts: Account[] }) {
  const meta = PLATFORM_META[platform] || { label: platform, color: "bg-gray-600", bg: "bg-gray-600/10", textColor: "text-gray-400", emoji: "?" };
  const [expanded, setExpanded] = useState(true);
  const [adding, setAdding] = useState(false);
  const { mutateAsync: connect, isPending: connecting } = useConnectPlatform();
  const { mutateAsync: disconnect, isPending: disconnecting } = useDisconnectPlatform();
  const queryClient = useQueryClient();
  const [addIndex, setAddIndex] = useState(0);

  const connectedAccounts = accounts.filter(a => a.connected);
  const totalFollowers = connectedAccounts.reduce((sum, a) => sum + a.followers, 0);

  const handleAddAccount = async () => {
    const demos = DEMO_ACCOUNTS[platform] || [];
    const demo = demos[addIndex % demos.length];
    const uniqueId = `${demo.id}_${Date.now()}`;
    setAdding(true);
    try {
      await connect({
        data: {
          platform: platform as any,
          accountName: demo.name,
          accountId: uniqueId,
        }
      });
      setAddIndex(i => i + 1);
      queryClient.invalidateQueries({ queryKey: ['/api/platforms'] });
    } finally {
      setAdding(false);
    }
  };

  const handleDisconnect = async (id: string) => {
    await disconnect({ platformId: id });
    queryClient.invalidateQueries({ queryKey: ['/api/platforms'] });
  };

  return (
    <Card className="overflow-hidden">
      {/* Platform Header */}
      <div className={`h-1.5 w-full ${meta.color}`} />
      <CardHeader className="pb-0 pt-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl ${meta.color} flex items-center justify-center text-white font-black text-lg shadow-lg`}>
              {meta.emoji}
            </div>
            <div>
              <CardTitle className="text-white text-lg">{meta.label}</CardTitle>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge className={`text-xs ${meta.bg} ${meta.textColor} border-0`}>
                  {connectedAccounts.length} account{connectedAccounts.length !== 1 ? "s" : ""}
                </Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Users className="w-3 h-3" /> {formatNumber(totalFollowers)} total
                </span>
              </div>
            </div>
          </div>
          <button onClick={() => setExpanded(e => !e)} className="text-muted-foreground hover:text-white transition-colors p-1">
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </CardHeader>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CardContent className="pt-4 pb-5 space-y-2">
              {connectedAccounts.length === 0 && (
                <p className="text-muted-foreground text-sm text-center py-4">No accounts connected yet.</p>
              )}
              {connectedAccounts.map((acc, idx) => (
                <motion.div
                  key={acc.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="flex items-center justify-between bg-white/5 hover:bg-white/8 rounded-xl px-4 py-3 group transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg ${meta.color} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                      {acc.accountName[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium truncate">{acc.accountName}</p>
                      <p className="text-muted-foreground text-xs flex items-center gap-1">
                        <Users className="w-3 h-3" /> {formatNumber(acc.followers)} followers
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1 text-green-400 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      <Wifi className="w-3 h-3" /> Live
                    </div>
                    <button
                      onClick={() => handleDisconnect(acc.id)}
                      disabled={disconnecting}
                      className="w-7 h-7 rounded-lg bg-white/0 hover:bg-red-500/10 text-muted-foreground hover:text-red-400 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
                      title="Disconnect"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}

              {/* Add Account Button */}
              <Button
                variant="outline"
                className="w-full mt-2 border-dashed border-white/15 text-muted-foreground hover:text-white hover:border-white/30 gap-2"
                onClick={handleAddAccount}
                disabled={connecting || adding}
              >
                <Plus className="w-4 h-4" />
                {connecting || adding ? "Connecting..." : `Add ${meta.label} Account`}
              </Button>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export default function Platforms() {
  const { data: accounts, isLoading } = usePlatforms();

  // Group accounts by platform
  const grouped = (accounts || []).reduce<Record<string, Account[]>>((acc, item) => {
    if (!acc[item.platform]) acc[item.platform] = [];
    acc[item.platform].push(item as Account);
    return acc;
  }, {});

  const platformOrder = ["facebook", "youtube", "tiktok", "instagram", "twitter"];
  const orderedPlatforms = [
    ...platformOrder.filter(p => grouped[p]),
    ...Object.keys(grouped).filter(p => !platformOrder.includes(p)),
  ];

  const totalAccounts = (accounts || []).filter(a => a.connected).length;
  const totalFollowers = (accounts || []).filter(a => a.connected).reduce((sum, a) => sum + a.followers, 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Connected Platforms</h1>
          <p className="text-muted-foreground">Manage multiple accounts per platform for maximum reach.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white/5 rounded-xl px-4 py-2 text-center">
            <p className="text-xl font-bold text-white">{totalAccounts}</p>
            <p className="text-xs text-muted-foreground">Accounts</p>
          </div>
          <div className="bg-white/5 rounded-xl px-4 py-2 text-center">
            <p className="text-xl font-bold text-white">{formatNumber(totalFollowers)}</p>
            <p className="text-xs text-muted-foreground">Total Reach</p>
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="bg-green-500/10 border border-green-500/20 rounded-xl px-5 py-3 flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
        <p className="text-sm text-green-300">
          <span className="font-semibold">{orderedPlatforms.length} platforms active</span> — each with{" "}
          <span className="font-semibold">3+ accounts</span>. Click "Add Account" on any platform to connect more.
        </p>
      </div>

      {/* Platform Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1,2,3,4,5].map(i => <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse"/>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {orderedPlatforms.map((platform, idx) => (
            <motion.div key={platform} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.07 }}>
              <PlatformCard platform={platform} accounts={grouped[platform] || []} />
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
