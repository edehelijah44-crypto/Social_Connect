import { useState } from "react";
import { motion } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCreatePost } from "@/hooks/use-app-api";
import { Image as ImageIcon, Video, Type, Calendar, Send, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  caption: z.string().min(1, "Master caption is required"),
  mediaUrl: z.string().optional(),
  mediaType: z.enum(["image", "video", "text"]),
  platforms: z.array(z.string()).min(1, "Select at least one platform"),
  scheduledAt: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const PLATFORMS = [
  { id: "facebook", label: "Facebook", color: "bg-blue-600" },
  { id: "twitter", label: "Twitter", color: "bg-sky-500" },
  { id: "instagram", label: "Instagram", color: "bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500" },
  { id: "youtube", label: "YouTube", color: "bg-red-600" },
  { id: "tiktok", label: "TikTok", color: "bg-zinc-800" },
];

export default function CreatePost() {
  const [, setLocation] = useLocation();
  const { mutate: createPost, isPending } = useCreatePost();
  const [activeTab, setActiveTab] = useState("master");

  const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      platforms: [],
      mediaType: "image",
    }
  });

  const selectedPlatforms = watch("platforms");

  const onSubmit = (data: FormValues) => {
    createPost({
      data: {
        ...data,
        platforms: data.platforms as any[],
        platformCaptions: data.platforms.map(p => ({
          platform: p as any,
          caption: data.caption,
          hashtags: []
        }))
      }
    }, {
      onSuccess: () => setLocation("/posts")
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Create New Post</h1>
          <p className="text-muted-foreground">Draft once, publish everywhere.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Editor */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-6 space-y-6">
              <div>
                <label className="text-sm font-medium text-white mb-2 block">Internal Title</label>
                <Input {...register("title")} placeholder="e.g., Summer Campaign Launch" className="text-lg" />
                {errors.title && <p className="text-destructive text-sm mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="text-sm font-medium text-white mb-2 block">Media Content</label>
                <Controller
                  name="mediaType"
                  control={control}
                  render={({ field }) => (
                    <div className="flex gap-3 mb-4">
                      <Button type="button" variant={field.value === 'image' ? 'default' : 'outline'} onClick={() => field.onChange('image')} className="flex-1 gap-2"><ImageIcon className="w-4 h-4"/> Image</Button>
                      <Button type="button" variant={field.value === 'video' ? 'default' : 'outline'} onClick={() => field.onChange('video')} className="flex-1 gap-2"><Video className="w-4 h-4"/> Video</Button>
                      <Button type="button" variant={field.value === 'text' ? 'default' : 'outline'} onClick={() => field.onChange('text')} className="flex-1 gap-2"><Type className="w-4 h-4"/> Text</Button>
                    </div>
                  )}
                />
                <Input {...register("mediaUrl")} placeholder="Media URL (e.g. https://images.unsplash.com/...)" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-white block">Caption</label>
                  <Button type="button" variant="ghost" size="sm" className="h-6 text-xs text-primary gap-1 px-2">
                    <Sparkles className="w-3 h-3" /> AI Generate
                  </Button>
                </div>
                <textarea 
                  {...register("caption")}
                  className="w-full h-40 bg-black/20 border border-white/10 rounded-xl p-4 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                  placeholder="Write your brilliant caption here..."
                ></textarea>
                {errors.caption && <p className="text-destructive text-sm mt-1">{errors.caption.message}</p>}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-white mb-4">Select Platforms</h3>
              <div className="space-y-3">
                {PLATFORMS.map(platform => {
                  const isSelected = selectedPlatforms.includes(platform.id);
                  return (
                    <label key={platform.id} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-primary bg-primary/10' : 'border-white/10 hover:bg-white/5'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full ${platform.color} flex items-center justify-center text-white font-bold text-xs`}>
                          {platform.label[0]}
                        </div>
                        <span className="font-medium text-white">{platform.label}</span>
                      </div>
                      <input 
                        type="checkbox" 
                        value={platform.id}
                        {...register("platforms")}
                        className="w-5 h-5 rounded border-white/20 text-primary focus:ring-primary focus:ring-offset-background bg-black/20"
                      />
                    </label>
                  )
                })}
              </div>
              {errors.platforms && <p className="text-destructive text-sm mt-2">{errors.platforms.message}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-bold text-white">Publishing Options</h3>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground block">Schedule (Optional)</label>
                <Input type="datetime-local" {...register("scheduledAt")} className="w-full" />
              </div>

              <div className="pt-4 space-y-3">
                <Button type="submit" variant="gradient" className="w-full gap-2" disabled={isPending}>
                  {isPending ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Send className="w-5 h-5" />}
                  {watch("scheduledAt") ? "Schedule Post" : "Publish Now"}
                </Button>
                <Button type="button" variant="outline" className="w-full">
                  Save as Draft
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </motion.div>
  );
}
