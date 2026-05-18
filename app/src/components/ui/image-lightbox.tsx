'use client';

import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ImageLightboxProps {
  src: string;
  alt?: string;
  className?: string;
}

export function ImageLightbox({ src, alt, className }: ImageLightboxProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Thumbnail with hover effect */}
      <div className={cn('relative group cursor-pointer', className)}>
        <img
          src={src}
          alt={alt || ''}
          className="max-w-full h-auto rounded-md border border-zinc-800 transition-opacity group-hover:opacity-80"
          onClick={() => setIsOpen(true)}
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 rounded-md">
          <div className="bg-zinc-900/90 rounded-full p-2">
            <ZoomIn className="h-6 w-6 text-terminal-cyan" />
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 animate-in fade-in duration-200"
          onClick={() => setIsOpen(false)}
        >
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-zinc-900/80 hover:bg-zinc-800 z-10"
          >
            <X className="h-5 w-5 text-white" />
          </Button>

          {/* Image container */}
          <div 
            className="relative max-w-7xl max-h-[90vh] w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={src}
              alt={alt || ''}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
            />
            {alt && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-4 rounded-b-lg">
                <p className="font-mono text-sm text-center">{alt}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
