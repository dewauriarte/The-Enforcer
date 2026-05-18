'use client';

import { useState } from 'react';
import { Music2 } from 'lucide-react';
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

// Spotify icon
const SpotifyIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
  </svg>
);

// SoundCloud icon
const SoundCloudIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M1.175 12.225c-.051 0-.094.046-.101.1l-.233 2.154.233 2.105c.007.058.05.098.101.098.05 0 .09-.04.099-.098l.255-2.105-.27-2.154c0-.057-.045-.1-.09-.1m-.899.828c-.06 0-.091.037-.104.094L0 14.479l.165 1.308c0 .055.045.094.09.094s.089-.045.104-.104l.21-1.319-.21-1.334c0-.061-.044-.09-.09-.09m1.83-1.229c-.061 0-.12.045-.12.104l-.21 2.563.225 2.458c0 .06.045.12.119.12.061 0 .105-.061.121-.12l.254-2.474-.254-2.548c-.016-.06-.061-.12-.121-.12m.945-.089c-.075 0-.135.06-.15.135l-.193 2.64.21 2.544c.016.077.075.138.149.138.075 0 .135-.061.15-.15l.24-2.532-.24-2.623c0-.075-.06-.135-.135-.135m1.155.36c-.005-.09-.075-.149-.159-.149-.09 0-.158.06-.164.149l-.217 2.43.2 2.563c0 .09.075.157.165.157.074 0 .148-.068.148-.158l.227-2.563-.227-2.444m.9-.631c-.09 0-.165.075-.18.181l-.21 2.563.227 2.563c.015.09.075.165.18.165.09 0 .164-.075.18-.18l.24-2.548-.24-2.578c-.015-.09-.09-.165-.18-.165m.96-.449c-.102 0-.18.075-.195.195l-.195 2.578.21 2.548c0 .12.075.195.195.195.104 0 .18-.075.195-.195l.24-2.548-.24-2.592c-.015-.105-.09-.18-.21-.18m.959-.41c-.12 0-.195.091-.21.21l-.24 2.578.225 2.563c.015.12.105.21.21.21.119 0 .209-.09.224-.209l.254-2.565-.254-2.587c-.015-.12-.105-.21-.224-.21m.975-.229c-.135 0-.225.104-.24.225l-.224 2.617.224 2.534c.015.135.105.225.24.225.119 0 .224-.09.239-.225l.254-2.534-.254-2.617c-.015-.135-.119-.24-.239-.24m1.005.179c-.016-.15-.12-.255-.256-.255-.135 0-.24.105-.255.256l-.24 2.633.24 2.518c.015.149.12.255.255.255.135 0 .24-.105.256-.256l.27-2.518-.27-2.633m1.815-.66c-.06-.045-.135-.074-.225-.074-.09 0-.165.029-.225.074-.105.06-.165.165-.18.285l-.21 2.558.194 2.534c.016.135.075.24.181.3.06.03.135.06.21.06.09 0 .165-.03.226-.075.119-.06.179-.165.195-.285l.225-2.534-.24-2.558c-.015-.12-.06-.225-.165-.285m1.065 3.79c.06-.045.105-.135.12-.225l.24-2.535-.255-2.843c0-.09-.045-.18-.12-.225-.044-.03-.105-.06-.165-.06-.06 0-.12.03-.165.06-.06.045-.105.135-.12.225l-.24 2.843.24 2.534c.016.091.06.181.12.226.046.03.105.06.165.06.061 0 .121-.03.165-.06m1.245-3.9c-.075-.06-.165-.09-.27-.09s-.195.03-.271.09c-.075.06-.135.165-.149.3l-.211 2.558.211 2.534c.015.135.074.24.149.3.075.06.165.09.271.09.104 0 .194-.03.27-.09.074-.06.134-.165.149-.3l.226-2.534-.226-2.558c-.015-.135-.075-.24-.149-.3m1.29.09c-.09-.075-.195-.12-.314-.12-.12 0-.225.045-.315.12-.09.075-.149.195-.165.345l-.195 2.443.195 2.414c.016.15.075.27.165.345.09.075.195.12.315.12.119 0 .224-.045.314-.12.09-.075.15-.195.165-.345l.21-2.414-.21-2.443c-.015-.15-.075-.27-.165-.345m1.335.15c-.104-.09-.224-.135-.359-.135-.135 0-.254.045-.359.135-.09.075-.149.21-.164.375l-.181 2.258.181 2.228c.015.165.074.3.164.375.105.09.224.135.359.135.135 0 .255-.045.359-.135.09-.075.15-.21.165-.375l.195-2.228-.195-2.258c-.015-.165-.075-.3-.165-.375m1.395.24c-.12-.105-.255-.165-.42-.165-.165 0-.3.06-.42.165-.105.09-.165.24-.18.42l-.165 2.033.165 2.003c.015.18.075.33.18.42.12.105.255.165.42.165.164 0 .299-.06.419-.165.105-.09.165-.24.18-.42l.18-2.003-.18-2.033c-.015-.18-.075-.33-.18-.42m1.5.39c-.135-.12-.285-.18-.465-.18-.181 0-.33.06-.466.18-.12.105-.18.27-.195.465l-.149 1.758.149 1.728c.015.195.075.36.195.465.136.12.285.18.466.18.179 0 .33-.06.465-.18.12-.105.18-.27.195-.465l.164-1.728-.164-1.758c-.015-.195-.075-.36-.195-.465m1.59.57c-.15-.135-.315-.21-.525-.21-.195 0-.36.075-.51.21-.135.12-.21.3-.225.51l-.135 1.513.135 1.483c.015.21.09.39.225.51.15.135.315.21.51.21.21 0 .375-.075.525-.21.135-.12.21-.3.226-.51l.149-1.483-.149-1.513c-.016-.21-.091-.39-.226-.51m4.65-1.935c-.39-.105-.81-.165-1.245-.165-.735 0-1.439.165-2.069.45-.195.09-.315.285-.315.495v6.84c0 .225.165.42.39.465.06.015.135.021.21.021h3.029c1.74 0 3.15-1.41 3.15-3.15 0-1.74-1.41-3.15-3.15-3.15"/>
  </svg>
);

interface MusicEmbedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsertSpotify: (url: string, title?: string) => void;
  onInsertSoundCloud: (url: string, title?: string) => void;
  onInsertYoutubeMusic: (url: string, title?: string) => void;
}

export function MusicEmbedDialog({ 
  open, 
  onOpenChange, 
  onInsertSpotify,
  onInsertSoundCloud,
  onInsertYoutubeMusic,
}: MusicEmbedDialogProps) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [activeTab, setActiveTab] = useState('spotify');
  const [error, setError] = useState<string | null>(null);

  const validateUrl = (inputUrl: string, platform: string): boolean => {
    if (!inputUrl) return false;
    
    switch (platform) {
      case 'spotify':
        return /open\.spotify\.com\/(intl-[a-z]{2}\/)?((track|album|playlist|episode|show)\/[A-Za-z0-9]+)/.test(inputUrl);
      case 'soundcloud':
        return /soundcloud\.com\//.test(inputUrl);
      case 'youtubemusic':
        return /music\.youtube\.com\/watch\?v=[A-Za-z0-9_-]+/.test(inputUrl);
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
      setError('Invalid ' + activeTab + ' URL. Please check the format.');
      return;
    }

    switch (activeTab) {
      case 'spotify':
        onInsertSpotify(url, title || undefined);
        break;
      case 'soundcloud':
        onInsertSoundCloud(url, title || undefined);
        break;
      case 'youtubemusic':
        onInsertYoutubeMusic(url, title || undefined);
        break;
    }

    setUrl('');
    setTitle('');
    setError(null);
    onOpenChange(false);
  };

  const getPlaceholder = () => {
    switch (activeTab) {
      case 'spotify':
        return 'https://open.spotify.com/track/xxxxx';
      case 'soundcloud':
        return 'https://soundcloud.com/artist/track-name';
      case 'youtubemusic':
        return 'https://music.youtube.com/watch?v=xxxxx';
      default:
        return '';
    }
  };

  const handleTabChange = (v: string) => {
    setActiveTab(v);
    setError(null);
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    setError(null);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  const dialogContentClass = 'sm:max-w-md';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogContentClass} fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan">Insert Music Embed</DialogTitle>
          <DialogDescription>
            Embed tracks, albums, or playlists from Spotify, SoundCloud, or YouTube Music
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="spotify" className="font-mono text-xs gap-1">
              <SpotifyIcon className="h-3.5 w-3.5 text-green-500" />
              Spotify
            </TabsTrigger>
            <TabsTrigger value="soundcloud" className="font-mono text-xs gap-1">
              <SoundCloudIcon className="h-3.5 w-3.5 text-orange-500" />
              SoundCloud
            </TabsTrigger>
            <TabsTrigger value="youtubemusic" className="font-mono text-xs gap-1">
              <Music2 className="h-3.5 w-3.5 text-red-500" />
              YT Music
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="font-mono text-xs">URL</Label>
              <Input
                value={url}
                onChange={handleUrlChange}
                placeholder={getPlaceholder()}
                className="font-mono text-sm"
              />
              {error && <p className="text-red-400 text-xs font-mono">{error}</p>}
            </div>

            <div className="space-y-2">
              <Label className="font-mono text-xs">Title (optional)</Label>
              <Input
                value={title}
                onChange={handleTitleChange}
                placeholder="Custom title for the embed"
                className="font-mono text-sm"
              />
            </div>

            <div className="bg-zinc-900/50 rounded-lg p-3 text-xs font-mono text-zinc-400">
              <p className="font-bold text-zinc-300 mb-1">Supported URLs:</p>
              {activeTab === 'spotify' && (
                <>
                  <p>Tracks: open.spotify.com/track/...</p>
                  <p>Albums: open.spotify.com/album/...</p>
                  <p>Playlists: open.spotify.com/playlist/...</p>
                  <p>Podcasts: open.spotify.com/episode/...</p>
                </>
              )}
              {activeTab === 'soundcloud' && (
                <>
                  <p>Tracks: soundcloud.com/artist/track</p>
                  <p>Sets: soundcloud.com/artist/sets/playlist</p>
                </>
              )}
              {activeTab === 'youtubemusic' && (
                <>
                  <p>Songs: music.youtube.com/watch?v=...</p>
                  <p>Videos: music.youtube.com/watch?v=...</p>
                </>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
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
