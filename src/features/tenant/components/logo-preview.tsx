import { ImageOff } from 'lucide-react';
import { useState } from 'react';

const PREVIEWABLE = /^(https?:\/\/|\/|data:image\/)/i;

interface LogoPreviewProps {
  src: string;
  alt: string;
}

/** Small preview of a logo URL. Render with key={src} so a new URL resets the error state. */
export function LogoPreview({ src, alt }: LogoPreviewProps) {
  const [failed, setFailed] = useState(false);
  const trimmed = src.trim();

  return (
    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/50">
      {trimmed !== '' && PREVIEWABLE.test(trimmed) && !failed ? (
        <img
          src={trimmed}
          alt={alt}
          className="size-full object-contain"
          referrerPolicy="no-referrer"
          onError={() => {
            setFailed(true);
          }}
        />
      ) : (
        <ImageOff className="size-5 text-muted-foreground" aria-label={`${alt}: no preview`} />
      )}
    </div>
  );
}
