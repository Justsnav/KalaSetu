import { useState } from "react";

/** Image that falls back to `fallback` when the URL is missing or broken. */
const SafeImage = ({ src, alt, fallback = "Handmade", className = "", fallbackClassName = "text-xs text-ash", ...props }) => {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div className={`flex h-full w-full items-center justify-center text-center ${fallbackClassName}`}>
        {fallback}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={`h-full w-full object-cover ${className}`}
      {...props}
    />
  );
};

export default SafeImage;
