import React, { createContext, useContext, useState, useEffect } from "react";
import "@/../assets/css/components/responsive.css";

const ResponsiveContext = createContext();

export const useResponsive = () => useContext(ResponsiveContext);

export const ResponsiveLayout = ({ children }) => {
    const [windowSize, setWindowSize] = useState({
        width: window.innerWidth,
        height: window.innerHeight,
    });

    useEffect(() => {
        const handleResize = () => {
            setWindowSize({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <ResponsiveContext.Provider value={windowSize}>
            {children}
        </ResponsiveContext.Provider>
    );
};
