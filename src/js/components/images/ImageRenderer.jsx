import React from "react";
import defaultImage from "../../../assets/img/previnex.png"; 

const ImageRenderer = ({ imageName = "", alt = "Avatar", className = "", style = {} }) => {
  let imageUrl;

    if (imageName?.startsWith("http") || imageName?.startsWith("/storage") || imageName?.startsWith("data:image")) {
    imageUrl = imageName;
  } else {
    try {
      imageUrl = require(`../../../assets/img/${imageName}`);
    } catch (error) {

      imageUrl = defaultImage;
    }
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      className={`img-fluid ${className}`}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        ...style,
      }}
    />
  );
};

export default ImageRenderer;