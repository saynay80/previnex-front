import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import Card from "@/components/shared/Card";


const LineChart = ({
  data = [],
  labels = [],
  chartTitle = '',
  cardTitle = 'Tendencia de Ventas',
  borderColor = '',
  backgroundColor = '',
  fill = false,
  tension = 0.1,
  valueLabel = 'unidades',
  cardClassName = 'p-2 br-15',
  chartHeight = '250px',
  chartContainerClassName = 'd-flex justify-content-center align-items-center'
}) => {
  const chartRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    
    if (canvasRef.current && data.length > 0) {
      const ctx = canvasRef.current.getContext('2d');
      
    
      const chartConfig = {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            data: data,
            fill: fill,
            borderColor: borderColor,
            backgroundColor: backgroundColor,
            tension: tension,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false, 
          layout: {
            padding: {
              top: 5,
              right: 15,
              bottom: 10,
              left: 10
            }
          },
          plugins: {
            tooltip: {
              callbacks: {
                label: function(context) {
                  const value = context.raw || 0;
                  return `${value} ${valueLabel}`;
                }
              }
            },
            legend: {
              display: false
            },
            title: {
              display: !!chartTitle,
              text: chartTitle,
              font: {
                size: 12
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                font: {
                  size: 10
                },
                padding: 5
              },
              grid: {
                display: true
              }
            },
            x: {
              ticks: {
                font: {
                  size: 10
                },
                padding: 5
              },
              grid: {
                display: false
              }
            }
          }
        }
      };

  
      chartRef.current = new Chart(ctx, chartConfig);
    }

    const handleResize = () => {
      if (chartRef.current) {
        chartRef.current.resize();
      }
    };

   
    window.addEventListener('resize', handleResize);


    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [data, labels, chartTitle, borderColor, backgroundColor, fill, tension, valueLabel]);

  return (
    <Card className={`${cardClassName} w-100 h-100 d-flex flex-column`}>
      <h2 className="text-center mb-3" style={{ fontSize: "1.2rem" }}>{cardTitle}</h2>
      <div 
        ref={containerRef}
        className={`${chartContainerClassName} flex-grow-1 w-100`}
        style={{ height: `calc(${chartHeight} - 50px)` }}
      >
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }}></canvas>
      </div>
    </Card>
  );
};

export default LineChart;