import { cn } from '@/presentation/lib/cn';
import { sceneFor } from './ambientIllustration.config';
import { SCENES } from './scenes';

interface AmbientIllustrationProps {
  ambient: string;
  className?: string;
  /** 'cover' preenche o espaço (cortando bordas); 'contain' mostra a cena inteira. */
  fit?: 'cover' | 'contain';
}

/** Ilustração do cômodo, escolhida pelo nome do ambiente. */
export function AmbientIllustration({ ambient, className, fit = 'cover' }: AmbientIllustrationProps) {
  const Scene = SCENES[sceneFor(ambient)];
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio={fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet'}
      role="img"
      aria-label={`Ilustração: ${ambient}`}
      className={cn('block h-full w-full', className)}
    >
      <Scene />
    </svg>
  );
}
