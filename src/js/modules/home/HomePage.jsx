import React, { useEffect, useState, useRef } from "react";
import Image from "@/components/images/Image";

import "@/../assets/css/components/home_page2.css";
import "@/../assets/css/components/home_page.css";

export default function HomePage() {
  const [transparent, setTransparent] = useState(true);
  const headerRef = useRef(null);
  const colorOnScroll = 500;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      setTransparent(y <= colorOnScroll);
      if (headerRef.current) {
        const oVal = y / 3;
        headerRef.current.style.transform = `translate3d(0, ${oVal}px, 0)`;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div>
      <nav
        className={[
          "navbar",
          "navbar-toggleable-md",
          "fixed-top",
          "ts-nav",
          transparent ? "navbar-transparent" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="container ts-nav-container">
          <div className="navbar-translate ts-brand-wrap">
            <a className="navbar-brand ts-brand" href="/" aria-label="Ir al inicio">
              <Image imageName="tulum-system.svg" className="logo-image ts-logo" />
            </a>
          </div>
          <div className="ml-auto ts-actions">
            <a href="/login" className="btn btn-primary btn-round ts-login-btn" aria-label="Ir a login">
              <i className="bi bi-person-badge-fill" aria-hidden="true" />
              <span className="ts-login-text">LOGIN</span>
            </a>
          </div>
        </div>
      </nav>

      <div className="wrapper">
        <div
          className="page-header section-dark"
          style={{
            backgroundImage:
              "url('https://price-stock.nexenelog.mx/assets/background2.png')",
          }}
        >
          <div className="filter" />
          <div className="content-center" ref={headerRef}>
            <div className="container">
              <div className="title-brand">
                <h1 className="presentation-title">PREVINEX SYSTEM</h1>
                <div className="fog-low">
                  <img
                    src="http://demos.creative-tim.com/paper-kit-2/assets/img/fog-low.png"
                    alt=""
                  />
                </div>
                <div className="fog-low right">
                  <img
                    src="http://demos.creative-tim.com/paper-kit-2/assets/img/fog-low.png"
                    alt=""
                  />
                </div>
              </div>
            </div>
          </div>
          <div
            className="moving-clouds"
            style={{
              backgroundImage:
                "url('http://demos.creative-tim.com/paper-kit-2/assets/img/clouds.png')",
            }}
          />
        </div>
      </div>
    </div>
  );
}
