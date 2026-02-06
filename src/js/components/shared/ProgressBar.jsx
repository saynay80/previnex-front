import React, { useEffect, useState } from "react";
import "../../../assets/css/components/progressbar.css";

const ProgressBar = ({ progress }) => {
  const safeProgress = Math.max(progress, 1);
  const [icons, setIcons] = useState([]);

  const customIcons = [
    //celular
    `<svg width="24" height="24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
    //regalo
    `<svg width="24" height="24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M12 7v14M2 11h20M8 7c-1-2 1-4 2-2s2 2 2 2 0-2 2-2 3 2 2 4"/></svg>`,
    //laptop
    `<svg width="24" height="24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 18h20"/></svg>`
  ];

  useEffect(() => {
    if (safeProgress >= 80) return;

    const svg = customIcons[Math.floor(Math.random() * customIcons.length)];
    let offset = 12;
    if (safeProgress < 20) offset = 60;
    else if (safeProgress > 90) offset = 900;

    const newIcon = {
      id: Math.random().toString(36).substring(7),
      svg,
      left: `calc(${safeProgress}% + ${offset}px)`
    };

    setIcons((prev) => [...prev, newIcon]);
  }, [safeProgress]);

  useEffect(() => {
    const cleanup = setInterval(() => {
      setIcons((prev) => prev.slice(-20));
    }, 2000);
    return () => clearInterval(cleanup);
  }, []);

  return (
    <div className="progressbar-overlay">
      <div className="progressbar-box">
        <div
          className="progressbar-floating-group"
          style={{ left: `calc(${safeProgress}% - 100px)` }}
        >
          {icons.map((icon) => (
            <div
              key={icon.id}
              className="progressbar-icon"
              style={{ left: icon.left }}
              dangerouslySetInnerHTML={{ __html: icon.svg }}
            />
          ))}

          {/*Carrito  */}
          <div className="progressbar-cart-icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="120"
              height="120"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3D0C5E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ animation: "wiggleCart 1.2s ease-in-out infinite" }}
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </div>
        </div>

        <div className="progressbar-container">
          <div className="progressbar-bar" style={{ width: `${progress}%` }}>
            <div className="progressbar-text">{progress}%</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;

