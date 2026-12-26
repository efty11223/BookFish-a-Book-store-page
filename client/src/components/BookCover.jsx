import { useState } from "react";

export default function BookCover({ src, alt, className = "" }) {
  const [image, setImage] = useState(src);
  return (
    <img
      src={image || "/book-placeholder.svg"}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setImage("/book-placeholder.svg")}
    />
  );
}
