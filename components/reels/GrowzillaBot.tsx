import Image from 'next/image';

type BotPose = 'front' | 'left' | 'right' | 'sitting' | 'head';

const poses: Record<BotPose, { src: string; width: number; height: number }> = {
  front: { src: '/bot/GrowzillaBotFullFront.png', width: 1254, height: 1254 },
  left: { src: '/bot/GrowzillaBotFullLeft.png', width: 1223, height: 1286 },
  right: { src: '/bot/GrowzillaBotFullRight.png', width: 1223, height: 1286 },
  sitting: { src: '/bot/GrowzillaBotSitting.png', width: 1254, height: 1254 },
  head: { src: '/bot/GrowzillaBotHead.png', width: 1254, height: 1254 },
};

type GrowzillaBotProps = {
  pose: BotPose;
  className?: string;
  priority?: boolean;
  alt?: string;
  sizes?: string;
};

export function GrowzillaBot({ pose, className, priority = false, alt = '', sizes: sizesOverride }: GrowzillaBotProps) {
  const image = poses[pose];
  const sizes = sizesOverride || (pose === 'front'
    ? '(max-width: 760px) 140px, (max-width: 960px) 190px, 320px'
    : pose === 'head' ? '35px' : '(max-width: 760px) 110px, 190px');

  return <div className={className} aria-hidden={alt ? undefined : true}>
    <Image src={image.src} width={image.width} height={image.height} sizes={sizes} priority={priority} alt={alt} />
  </div>;
}
