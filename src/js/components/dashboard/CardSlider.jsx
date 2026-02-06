import React, { useState, useEffect } from 'react';
import '@/../assets/css/components/cardSlider.css';

const CardSlider = ({ 
  cards,
  cardWidth,
  cardHeight,
  expandedWidth,
  backgroundColor,
  accentColor,
  titleWidth,
  className,
  boton
}) => {
  const [activeIndex, setActiveIndex] = useState(0);



  const cardsToRender = cards.length > 0 ? cards : defaultCards;

  const handleCardClick = (index) => {
    setActiveIndex(index);
  };

  useEffect(() => {
    const handleResize = () => {
      document.documentElement.style.setProperty('--cs-card-width', `${cardWidth}px`);
      document.documentElement.style.setProperty('--cs-card-height', `${cardHeight}px`);
      document.documentElement.style.setProperty('--cs-expanded-width', `${expandedWidth}px`);
      document.documentElement.style.setProperty('--cs-bg-color', backgroundColor);
      document.documentElement.style.setProperty('--cs-accent-color', accentColor);
      document.documentElement.style.setProperty('--cs-title-width', `${titleWidth}px`);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [cardWidth, cardHeight, expandedWidth, backgroundColor, accentColor, titleWidth]);

  return (
    <section className={`cs-expandable-card-slider ${className}`}>
      <div className="cs-cards-container">
        {cardsToRender.map((card, index) => (
          <div
            key={card.id || index}
            className={`cs-card ${index === activeIndex ? 'cs-active' : ''}`}
            style={{ backgroundImage: `url(${card.image})` }}
            onClick={() => handleCardClick(index)}
          >
            <div className="cs-card-overlay"></div>
            <div className={`cs-card-desc ${index === activeIndex ? 'cs-active' : ''}`}>
              <h3 className="cs-card-title">{card.title}</h3>
              <p className="cs-card-text">{card.description}</p>
              <div className='btn btn-primary'>{boton}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CardSlider;
