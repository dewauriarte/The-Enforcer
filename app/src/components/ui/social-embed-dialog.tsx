'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Twitter, Instagram, Facebook } from 'lucide-react';

// TikTok icon component
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
  </svg>
);

// Reddit icon
const RedditIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
  </svg>
);

// Threads icon
const ThreadsIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.96-.065-1.182.408-2.256 1.33-3.022.88-.73 2.082-1.146 3.48-1.208.966-.043 1.86.043 2.674.255-.02-.886-.157-1.605-.413-2.142-.335-.704-.903-1.064-1.69-1.072-1.014.007-1.593.283-1.92.64-.37.404-.556.96-.558 1.65l-2.12-.019c.007-1.182.381-2.176 1.076-2.935.785-.857 1.96-1.313 3.498-1.357h.062c1.262.03 2.297.468 3.074 1.3.758.811 1.189 1.932 1.282 3.333l.01.168c1.097.443 1.987 1.093 2.642 1.932.943 1.21 1.308 2.722 1.086 4.5-.258 2.063-1.196 3.822-2.713 5.086-1.548 1.29-3.613 1.982-6.134 2.058-.058.001-.117.002-.175.002Zm.09-7.808c-.914.04-1.628.27-2.126.684-.499.414-.71.92-.683 1.508.027.562.262 1.03.699 1.394.49.408 1.18.605 1.928.605.085 0 .17-.002.257-.006 1.036-.056 1.826-.426 2.35-1.098.489-.628.807-1.506.943-2.608-.938-.268-1.972-.395-3.024-.395-.113 0-.227.002-.344.008v-.092Z"/>
  </svg>
);

// Bluesky icon
const BlueskyIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8Z"/>
  </svg>
);

// Pinterest icon
const PinterestIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12Z"/>
  </svg>
);

interface SocialEmbedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsertTwitter: (url: string, title?: string) => void;
  onInsertInstagram: (url: string, title?: string) => void;
  onInsertTikTok: (url: string, title?: string) => void;
  onInsertReddit: (url: string, title?: string) => void;
  onInsertFacebook: (url: string, title?: string) => void;
  onInsertThreads: (url: string, title?: string) => void;
  onInsertBluesky: (url: string, title?: string) => void;
  onInsertPinterest: (url: string, title?: string) => void;
}

type SocialPlatform = 'twitter' | 'instagram' | 'tiktok' | 'reddit' | 'facebook' | 'threads' | 'bluesky' | 'pinterest';

export function SocialEmbedDialog({ 
  open, 
  onOpenChange, 
  onInsertTwitter,
  onInsertInstagram,
  onInsertTikTok,
  onInsertReddit,
  onInsertFacebook,
  onInsertThreads,
  onInsertBluesky,
  onInsertPinterest,
}: SocialEmbedDialogProps) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [activeTab, setActiveTab] = useState<SocialPlatform>('twitter');
  const [error, setError] = useState<string | null>(null);

  const validateUrl = (url: string, platform: SocialPlatform): boolean => {
    if (!url) return false;
    
    switch (platform) {
      case 'twitter':
        return /(?:twitter\.com|x\.com)\/\w+\/status\/\d+/.test(url);
      case 'instagram':
        return /instagram\.com\/(?:p|reel)\/[A-Za-z0-9_-]+/.test(url);
      case 'tiktok':
        return /tiktok\.com\/@[^/]+\/video\/\d+/.test(url) || /vm\.tiktok\.com\//.test(url);
      case 'reddit':
        return /reddit\.com\/r\/[^/]+\/comments\//.test(url) || /redd\.it\//.test(url);
      case 'facebook':
        return /facebook\.com\/.+\/(posts|videos|photos|watch)/.test(url) || /fb\.watch\//.test(url) || /facebook\.com\/permalink\.php/.test(url);
      case 'threads':
        return /(?:threads\.net|threads\.com)\/@[^/]+\/post\//.test(url);
      case 'bluesky':
        return /bsky\.app\/profile\/[^/]+\/post\//.test(url);
      case 'pinterest':
        return /pinterest\.(?:com|[a-z]{2,3})\/pin\//.test(url) || /pin\.it\//.test(url);
      default:
        return false;
    }
  };

  const handleInsert = () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    if (!validateUrl(url, activeTab)) {
      setError(`Invalid ${activeTab} URL. Please check the format.`);
      return;
    }

    switch (activeTab) {
      case 'twitter':
        onInsertTwitter(url, title || undefined);
        break;
      case 'instagram':
        onInsertInstagram(url, title || undefined);
        break;
      case 'tiktok':
        onInsertTikTok(url, title || undefined);
        break;
      case 'reddit':
        onInsertReddit(url, title || undefined);
        break;
      case 'facebook':
        onInsertFacebook(url, title || undefined);
        break;
      case 'threads':
        onInsertThreads(url, title || undefined);
        break;
      case 'bluesky':
        onInsertBluesky(url, title || undefined);
        break;
      case 'pinterest':
        onInsertPinterest(url, title || undefined);
        break;
    }

    setUrl('');
    setTitle('');
    setError(null);
    onOpenChange(false);
  };

  const getPlaceholder = () => {
    switch (activeTab) {
      case 'twitter':
        return 'https://twitter.com/user/status/123...';
      case 'instagram':
        return 'https://www.instagram.com/p/ABC123/';
      case 'tiktok':
        return 'https://www.tiktok.com/@user/video/123...';
      case 'reddit':
        return 'https://www.reddit.com/r/subreddit/comments/...';
      case 'facebook':
        return 'https://www.facebook.com/user/posts/...';
      case 'threads':
        return 'https://www.threads.com/@user/post/...';
      case 'bluesky':
        return 'https://bsky.app/profile/user/post/...';
      case 'pinterest':
        return 'https://www.pinterest.com/pin/123...';
      default:
        return '';
    }
  };

  const getExamples = () => {
    switch (activeTab) {
      case 'twitter':
        return ['twitter.com/username/status/1234567890', 'x.com/username/status/1234567890'];
      case 'instagram':
        return ['instagram.com/p/ABC123xyz/', 'instagram.com/reel/ABC123xyz/'];
      case 'tiktok':
        return ['tiktok.com/@username/video/1234567890'];
      case 'reddit':
        return ['reddit.com/r/subreddit/comments/abc123/title'];
      case 'facebook':
        return ['facebook.com/user/posts/123456', 'fb.watch/xxxxx/'];
      case 'threads':
        return ['threads.com/@username/post/ABC123', 'threads.net/@username/post/ABC123'];
      case 'bluesky':
        return ['bsky.app/profile/user.bsky.social/post/abc123'];
      case 'pinterest':
        return ['pinterest.com/pin/123456789/', 'pin.it/abc123'];
      default:
        return [];
    }
  };

  const platforms: { id: SocialPlatform; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'twitter', label: 'Twitter/X', icon: <Twitter className="h-3.5 w-3.5" />, color: 'text-sky-400' },
    { id: 'instagram', label: 'Instagram', icon: <Instagram className="h-3.5 w-3.5" />, color: 'text-pink-500' },
    { id: 'tiktok', label: 'TikTok', icon: <TikTokIcon className="h-3.5 w-3.5" />, color: '' },
    { id: 'facebook', label: 'Facebook', icon: <Facebook className="h-3.5 w-3.5" />, color: 'text-blue-500' },
    { id: 'reddit', label: 'Reddit', icon: <RedditIcon className="h-3.5 w-3.5" />, color: 'text-orange-500' },
    { id: 'threads', label: 'Threads', icon: <ThreadsIcon className="h-3.5 w-3.5" />, color: '' },
    { id: 'bluesky', label: 'Bluesky', icon: <BlueskyIcon className="h-3.5 w-3.5" />, color: 'text-sky-500' },
    { id: 'pinterest', label: 'Pinterest', icon: <PinterestIcon className="h-3.5 w-3.5" />, color: 'text-red-600' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan">Insert Social Media Embed</DialogTitle>
          <DialogDescription>
            Embed posts from your favorite social networks
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as SocialPlatform); setError(null); }}>
          <TabsList className="grid w-full grid-cols-4 gap-1">
            {platforms.slice(0, 4).map(p => (
              <TabsTrigger key={p.id} value={p.id} className="font-mono text-[10px] gap-1 px-2">
                <span className={p.color}>{p.icon}</span>
                <span className="hidden sm:inline">{p.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsList className="grid w-full grid-cols-4 gap-1 mt-1">
            {platforms.slice(4).map(p => (
              <TabsTrigger key={p.id} value={p.id} className="font-mono text-[10px] gap-1 px-2">
                <span className={p.color}>{p.icon}</span>
                <span className="hidden sm:inline">{p.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="font-mono text-xs">Post URL</Label>
              <Input
                value={url}
                onChange={(e) => { setUrl(e.target.value); setError(null); }}
                placeholder={getPlaceholder()}
                className="font-mono text-sm"
              />
              {error && <p className="text-red-400 text-xs font-mono">{error}</p>}
            </div>

            <div className="space-y-2">
              <Label className="font-mono text-xs">Title (optional)</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Custom title for the embed"
                className="font-mono text-sm"
              />
            </div>

            <div className="bg-zinc-900/50 rounded-lg p-3 text-xs font-mono text-zinc-400">
              <p className="font-bold text-zinc-300 mb-1">Example URLs:</p>
              {getExamples().map((example, i) => (
                <p key={i}>• {example}</p>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="font-mono"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleInsert}
            disabled={!url.trim()}
            className="font-mono"
          >
            Insert Embed
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
