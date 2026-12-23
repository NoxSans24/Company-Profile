import { useEffect, useRef, useState } from "react";

const FALLBACK_LOGO = "/images/logo-ask.png";

export function BrandLogoImg({
  src,
  alt = "Logo PT Amanah Selaras Karya",
  width,
  height,
  className,
}: {
  src?: string | null;
  alt?: string;
  width: number;
  height: number;
  className?: string;
}) {
  const initialSrc = src?.trim() || FALLBACK_LOGO;
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setImgSrc(src?.trim() || FALLBACK_LOGO);
  }, [src]);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0 && imgSrc !== FALLBACK_LOGO) {
      setImgSrc(FALLBACK_LOGO);
    }
  }, [imgSrc]);

  return (
    <img
      ref={imgRef}
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      onError={() => {
        if (imgSrc !== FALLBACK_LOGO) setImgSrc(FALLBACK_LOGO);
      }}
      className={className}
    />
  );
}
