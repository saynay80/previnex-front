import React from 'react';

const TooltipBubble = ({ children, position }) => {
    return (
        <div className={`tooltip-bubble tooltip-${position}`}>
            <div className="tooltip-content">
                {children}
            </div>
            <div className={`tooltip-arrow tooltip-${position}-arrow`}></div>
        </div>
    );
};

export default TooltipBubble;
