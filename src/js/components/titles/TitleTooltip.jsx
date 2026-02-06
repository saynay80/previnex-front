import React from 'react';
import "../../../assets/css/TitleTooltip.css";

const TitleTooltip = ({ text, type }) => {
    const className = type === 'modal' ? 'modal-title-container' : 'card-title-container'; 

    return (
        <div className={` ${className} tittle width-center` }>
            <span className="title-tooltip-text">{text}</span>
            {type === 'modal' && <div className="title-tooltip-pointer"></div>}
        </div>
    );
};

export default TitleTooltip;
