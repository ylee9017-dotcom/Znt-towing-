import Image from 'next/image';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

const SIZE_MAP = {
  sm: { box: 'w-9 h-9 rounded-md', img: 36, text: 'text-2xl' },
  md: { box: 'w-11 h-11 rounded-lg', img: 44, text: 'text-2xl' },
  lg: { box: 'w-14 h-14 rounded-xl', img: 56, text: 'text-3xl' },
} as const;

export function BrandMark({ size = 'sm', showWordmark = true }: BrandMarkProps) {
  const cfg = SIZE_MAP[size];

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`${cfg.box} bg-[#101D31] border border-[#E7A52D]/40 overflow-hidden inline-flex items-center justify-center shrink-0`}
      >
        <Image
          src="/images/znt-logo.jpg"
          alt="ZNT Towing emblem"
          width={cfg.img}
          height={cfg.img}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </span>
      {showWordmark && (
        <span
          className={`font-display ${cfg.text} font-bold tracking-tight text-white whitespace-nowrap shrink-0`}
        >
          ZNT TOWING
        </span>
      )}
    </span>
  );
}
