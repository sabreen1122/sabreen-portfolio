interface PhoneProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

/** A phone screenshot. The exports already include the device frame, so this only adds depth. */
export function Phone({ src, alt, className = '', priority = false }: PhoneProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={410}
      height={820}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      draggable={false}
      className={`block h-auto w-full drop-shadow-[0_28px_36px_rgb(16_22_46/0.28)] select-none ${className}`}
    />
  );
}
