import { PublicView } from './PublicView';
import type { ColorMode, PublicSkinKey } from '../lib/appearance';
import { getSampleCreator } from '../lib/sampleCreators';

interface SamplePageFrameProps {
  skin: PublicSkinKey;
  colorMode?: ColorMode;
  compact?: boolean;
  showBadge?: boolean;
  className?: string;
}

/**
 * Renders the real PublicView component with an in-memory sample fixture.
 * Makes zero API or analytics calls and is non-interactive.
 */
export function SamplePageFrame({
  skin,
  colorMode = 'light',
  compact = false,
  showBadge = true,
  className = '',
}: SamplePageFrameProps) {
  const fixture = getSampleCreator(skin);

  return (
    <div
      data-sample-frame={skin}
      className={`relative ${compact ? 'pointer-events-none select-none' : ''} ${className}`}
    >
      {showBadge && (
        <span
          aria-label="Sample page"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border font-mono text-mono-sm text-ink-muted uppercase absolute top-3 right-3 z-20"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span>Sample page</span>
        </span>
      )}
      <PublicView
        data={fixture.data}
        compact={compact}
        forceColorMode={colorMode}
        sampleMode
      />
    </div>
  );
}
