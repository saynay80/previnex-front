import React from 'react';
import "../../../assets/css/Load.css";

const LoadingTable = () => {
    return (
        <div className="loading-table">
            <div className="loading-thead btn-primary">
                <div className="loading-row-th">
                    <div className="loading-cell-th long"></div>
                    <div className="loading-cell-th"></div>
                    <div className="loading-cell-th"></div>
                    <div className="loading-cell-th"></div>
                    <div className="loading-cell-th"></div>
                    <div className="loading-cell-th"></div>
                </div>
            </div>
            {Array.from({ length: 5 }).map((_, index) => ( 
                <div className="loading-row" key={index}>
                    <div className="loading-cell long"></div>
                    <div className="loading-cell"></div>
                    <div className="loading-cell"></div>
                    <div className="loading-cell"></div>
                    <div className="loading-cell"></div>
                    <div className="loading-cell short"></div>
                </div>
            ))}
        </div>
    );
};

export default LoadingTable;
