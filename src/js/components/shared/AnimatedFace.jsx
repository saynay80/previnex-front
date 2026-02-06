import React, { useState, useEffect, useRef } from "react";
import "@/../assets/css/animate.css";

const AnimatedFace = () => {
    const [isBouncing, setIsBouncing] = useState(false);
    const [expression, setExpression] = useState("happy");
    const [eyePosition, setEyePosition] = useState({ leftX: 0, leftY: 0, rightX: 0, rightY: 0 });
    const [isFixedRight, setIsFixedRight] = useState(false);
    const faceRef = useRef(null);

    const handleMouseMove = (event) => {
        if (!isFixedRight && faceRef.current) {
            const faceRect = faceRef.current.getBoundingClientRect();
            const faceCenterX = faceRect.left + faceRect.width / 2;
            const faceCenterY = faceRect.top + faceRect.height / 2;

            const deltaX = event.clientX - faceCenterX;
            const deltaY = event.clientY - faceCenterY;

            const maxEyeMovement = 8;
            const eyeMoveX = Math.min(Math.max(deltaX / 25, -maxEyeMovement), maxEyeMovement);
            const eyeMoveY = Math.min(Math.max(deltaY / 25, -maxEyeMovement), maxEyeMovement);

            setEyePosition({ leftX: eyeMoveX, leftY: eyeMoveY, rightX: eyeMoveX, rightY: eyeMoveY });
        }
    };

    const handleClick = () => {
        setIsBouncing(true);
        setExpression("angry");

        setTimeout(() => {
            setExpression("calming");
            setTimeout(() => {
                setExpression("happy");
                setIsBouncing(false);
            }, 600);
        }, 300);
    };

    const handleFocus = () => {
        setIsFixedRight(true);
        setEyePosition({ leftX: 8, leftY: 0, rightX: 8, rightY: 0 });
    };

    const handleBlur = () => {
        setIsFixedRight(false);
        setEyePosition({ leftX: 0, leftY: 0, rightX: 0, rightY: 0 });
    };

    useEffect(() => {
        window.addEventListener("mousemove", handleMouseMove);

        const inputs = document.querySelectorAll('input[type="text"], input[type="password"]');
        inputs.forEach((input) => {
            input.addEventListener("focus", handleFocus);
            input.addEventListener("blur", handleBlur);
        });

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            inputs.forEach((input) => {
                input.removeEventListener("focus", handleFocus);
                input.removeEventListener("blur", handleBlur);
            });
        };
    }, []);

    return (
        <div className="animated-face-container" ref={faceRef}>
            <div
                className={`animated-face ${isBouncing ? "bounce" : ""} ${expression}`}
                onClick={handleClick}
            >
                <div className="eye left">
                    <div
                        className="pupil"
                        style={{ transform: `translate(${eyePosition.leftX}px, ${eyePosition.leftY}px)` }}
                    ></div>
                </div>
                <div className="eye right">
                    <div
                        className="pupil"
                        style={{ transform: `translate(${eyePosition.rightX}px, ${eyePosition.rightY}px)` }}
                    ></div>
                </div>
                <div className="mouth"></div>
            </div>
        </div>
    );
};

export default AnimatedFace;
