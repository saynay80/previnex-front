import React from "react";
import "@/../assets/css/components/contentLoader.css";

export default function ContentLoader() {
  return (
    <div className="content-loader-overlay">
      <div className="loader-cube">
        <div></div><div></div><div></div><div></div>
      </div>
    </div>
  );
}
