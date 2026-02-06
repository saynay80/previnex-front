import React, { useState } from "react";
import Slider from "react-slick";
import Card from "@/components/shared/Card";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const CarruselCard = ({ items }) => {
    const settings = {
        dots: false,
        infinite: false,
        speed: false,
        slidesToShow: 4,
        arrows: true,
    };

    return (
        <div
            style={{ width: "1900px" }}
            className="static px-6 mt-4 flex items-center justify-center"
        >
            <Slider {...settings}>
                {items.map((item, index) => (
                    <div key={index} className="px-lg-5">
                        <Card className={"br-25 p-4"}>
                            <img src={item.image} alt={item.title} />
                            <div className="sticky-thead">
                                <h4>{item.title}</h4>
                                <DescriptionToggle description={item.description} />
                            </div>
                        </Card>
                    </div>
                ))}
            </Slider>
        </div>
    );
};

const DescriptionToggle = ({ description }) => {
    const [isVisible, setIsVisible] = useState(false);

    const handleClick = () => {
        setIsVisible(!isVisible);
    };

    return (
        <div>
            <p
                onClick={handleClick}
                style={{
                    cursor: "pointer",
                    color: "black",
                    overflow: "hidden",
                    whiteSpace: isVisible ? "normal" : "nowrap",
                    textOverflow: "ellipsis",
                    display: "inline-block",
                    maxWidth: "100%",
                }}
            >
                {description}
            </p>
        </div>
    );
};

export default CarruselCard;