import React, { useEffect, useState } from "react";

const images = import.meta.glob("/src/assets/img/*", { eager: true });
const API_URL = import.meta.env.VITE_API_URL_STORAGE;

export default function Image({ imageName, imageId, width = 100, height = "auto", className = "", simple }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    const key = `/src/assets/img/${imageName}`;
    if (imageId) setSrc(`${API_URL}/${imageId}`);
    else if (imageName && images[key]) setSrc(images[key].default);
    else setSrc(images["/src/assets/img/ufo.svg"]?.default);
  }, [imageId, imageName]);

  if (!src) return null;

  const img = (
    <img
      src={src}
      alt={imageName || imageId || "imagen"}
      style={!simple ? { width, height, objectFit: "cover" } : undefined}
      className={simple ? `marketplace-image ${className}` : `img-fluid ${className}`}
      onError={() => setSrc(images["/src/assets/img/ufo.svg"]?.default)}
    />
  );

  return simple ? img : <div className="d-flex justify-content-center align-items-center">{img}</div>;
}
