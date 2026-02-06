import React from "react";
import Image from "@/components/images/Image";

const PanelCardBase = ({ icon, title, subtitle, onClick, disabled = false }) => {
  return (
    <button type="button" className="panel-card" onClick={onClick} disabled={disabled}>
      <div className="panel-card-image">
        <div className="panel-card-image-inner">
          <Image imageName="background2.webp" simple className="panel-card-image-img" />
        </div>
      </div>

      <div className="panel-card-content">
        <div className="panel-card-icon-wrap">
          <div className="panel-card-icon">
            <i className={icon} />
          </div>
        </div>

        <div className="panel-card-text">
          <div className="panel-card-title text-truncate">{title}</div>
          {subtitle && <div className="panel-card-subtitle text-truncate">{subtitle}</div>}
        </div>
      </div>
    </button>
  );
};

export default PanelCardBase;
