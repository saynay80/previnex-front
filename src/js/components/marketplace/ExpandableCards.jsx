import React, { useState } from "react";
import "./expandable-cards.css";

const ExpandableCards = ({ items }) => {
  const [activeIndex, setActiveIndex] = useState(0);

 return (
    <section className="section marketplaces">
      <div className="container">
        <h2 className="line-title">Marketplaces</h2>
        <div className="custom-carousel">
          {items.map((item, index) => (
            <div
              key={index}
              className={`item ${activeIndex === index ? "active" : ""}`}
              tabIndex={0}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <div
                className="brand-color"
                
              >
                <img src={item.image} alt={item.name} />
              </div>
              <div className="item-desc">
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExpandableCards;
