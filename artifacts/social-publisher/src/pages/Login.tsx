import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Login() {
  const { enableDemoMode } = useAuth();

  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left side - Visuals */}
      <div className="hidden lg:flex flex-1 relative items-center justify-center overflow-hidden">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Abstract background" 
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/50 to-transparent" />
        
        <div className="relative z-10 max-w-lg px-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-white/90">The Future of Publishing</span>
            </div>
            <h1 className="text-5xl font-display font-bold text-white leading-tight mb-6">
              Create once. <br/>
              <span className="text-gradient">Publish everywhere.</span>
            </h1>
            <p className="text-lg text-white/70 leading-relaxed">
              Join thousands of creators using Social Connect to scale their audience across all social platforms simultaneously.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex-1 flex items-center justify-center p-8 relative">
        {/* Mobile background fallback */}
        <div className="absolute inset-0 lg:hidden pointer-events-none">
           <img src={`${import.meta.env.BASE_URL}images/auth-bg.png`} alt="" className="w-full h-full object-cover opacity-20" />
           <div className="absolute inset-0 bg-background/80 backdrop-blur-xl" />
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md glass-card p-10 rounded-3xl relative z-10"
        >
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent p-1 shadow-2xl shadow-primary/30">
              <div className="w-full h-full bg-background rounded-[12px] flex items-center justify-center">
                <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-10 h-10 object-contain" />
              </div>
            </div>
          </div>

          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-white mb-2">Welcome to Social Connect</h2>
            <p className="text-muted-foreground">Sign in to manage your empire.</p>
          </div>

          <div className="space-y-4">
            <Button 
              variant="gradient" 
              className="w-full h-14 text-lg"
              onClick={() => window.location.href = "/api/auth/login"}
            >
              Sign in with Replit
            </Button>
            
            <div className="relative flex items-center py-4">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-muted-foreground text-sm uppercase tracking-wider">or</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            <Button 
              variant="outline" 
              className="w-full h-14 group border-white/20 hover:bg-white/5"
              onClick={enableDemoMode}
            >
              <span>Continue in Demo Mode</span>
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-8">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
