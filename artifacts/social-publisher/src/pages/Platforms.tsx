import { motion } from "framer-motion";
import { usePlatforms, useConnectPlatform, useDisconnectPlatform } from "@/hooks/use-app-api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Link as LinkIcon, Unlink } from "lucide-react";

const PLATFORM_COLORS: Record<string, string> = {
  facebook: "bg-blue-600",
  twitter: "bg-sky-500",
  instagram: "bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500",
  youtube: "bg-red-600",
  tiktok: "bg-zinc-800"
};

export default function Platforms() {
  const { data: platforms, isLoading } = usePlatforms();
  const { mutate: connect, isPending: connecting } = useConnectPlatform();
  const { mutate: disconnect, isPending: disconnecting } = useDisconnectPlatform();

  const handleConnect = (platform: string) => {
    connect({ data: { platform: platform as any, accountId: "demo", accountName: "Demo Account" }});
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Connected Platforms</h1>
        <p className="text-muted-foreground">Manage your social media integrations.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-64 bg-white/5 rounded-3xl animate-pulse"/>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {platforms?.map((plat, idx) => (
            <motion.div key={plat.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }}>
              <Card className={`relative overflow-hidden ${plat.connected ? 'border-primary/50 shadow-lg shadow-primary/10' : ''}`}>
                <div className={`absolute top-0 left-0 w-full h-2 ${PLATFORM_COLORS[plat.platform] || 'bg-gray-500'}`} />
                <CardContent className="p-8 text-center flex flex-col items-center">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-xl ${PLATFORM_COLORS[plat.platform] || 'bg-gray-500'}`}>
                    {plat.platform[0].toUpperCase()}
                  </div>
                  
                  <h3 className="text-xl font-bold text-white capitalize mb-1">{plat.platform}</h3>
                  
                  {plat.connected ? (
                    <>
                      <div className="flex items-center gap-2 text-green-400 text-sm font-medium mb-6 bg-green-500/10 px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-4 h-4" /> Connected
                      </div>
                      <div className="w-full bg-black/20 rounded-xl p-4 mb-6">
                        <p className="text-white font-medium truncate">{plat.accountName}</p>
                        <p className="text-muted-foreground text-sm">{formatNumber(plat.followers)} followers</p>
                      </div>
                      <Button 
                        variant="outline" 
                        className="w-full border-destructive/20 text-destructive hover:bg-destructive/10"
                        onClick={() => disconnect({ platformId: plat.id })}
                        disabled={disconnecting}
                      >
                        <Unlink className="w-4 h-4 mr-2" /> Disconnect
                      </Button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium mb-6 bg-white/5 px-3 py-1 rounded-full">
                        <AlertCircle className="w-4 h-4" /> Not Connected
                      </div>
                      <p className="text-sm text-muted-foreground mb-6">Connect your account to enable auto-publishing and analytics tracking.</p>
                      <Button 
                        variant="gradient" 
                        className="w-full"
                        onClick={() => handleConnect(plat.platform)}
                        disabled={connecting}
                      >
                        <LinkIcon className="w-4 h-4 mr-2" /> Connect Account
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
