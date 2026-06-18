import React from 'react';
import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
  fps: number;
  isConnecting: boolean;
  error?: string | null;
}

export function StatusBadge({ fps, isConnecting, error }: StatusBadgeProps) {
  if (error) {
    return <Badge variant="destructive" className="absolute top-4 left-4 z-10 backdrop-blur-md bg-red-500/80">Error</Badge>;
  }

  if (isConnecting) {
    return <Badge variant="secondary" className="absolute top-4 left-4 z-10 backdrop-blur-md bg-zinc-900/50 text-white border-zinc-700">Connecting...</Badge>;
  }

  return (
    <Badge variant="secondary" className="absolute top-4 left-4 z-10 backdrop-blur-md bg-zinc-900/50 text-white border-zinc-700">
      {fps} FPS
    </Badge>
  );
}
