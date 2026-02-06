import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import Card from "@/components/shared/Card";

const BarChart = ({
  data = [],
  labels = [],
  chartTitle = '',
  cardTitle = 'Ventas por Categoría',
  backgroundColor = [],
  borderColor = [],
  borderWidth = 1,
  valueLabel = 'unidades',
  cardClassName = 'p-4 br-15',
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
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            data: data,
            backgroundColor: Array.isArray(backgroundColor) 
              ? backgroundColor.slice(0, data.length) 
              : backgroundColor,
            borderColor: Array.isArray(borderColor) 
              ? borderColor.slice(0, data.length) 
              : borderColor,
            borderWidth: borderWidth
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false, 
          layout: {
            padding: {
              top: 15,
              right: 25,
              bottom: 15,
              left: 15
            }
          },
          plugins: {
            tooltip: {
              padding: 12,
              titleFont: {
                size: 14,
                weight: 'bold'
              },
              bodyFont: {
                size: 13
              },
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
                size: 14,
                weight: 'bold'
              },
              padding: {
                top: 15,
                bottom: 15
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                font: {
                  size: 12
                },
                padding: 8
              },
              grid: {
                display: true,
                color: 'rgba(0, 0, 0, 0.05)'
              }
            },
            x: {
              ticks: {
                font: {
                  size: 12
                },
                padding: 8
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
  }, [data, labels, chartTitle, backgroundColor, borderColor, borderWidth, valueLabel]);

  
  const cardStyle = {
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column'
  };

  return (
    <Card className={cardClassName} style={cardStyle}>
      <h2 className="text-center mb-4" style={{ fontSize: "1.25rem", fontWeight: "600" }}>{cardTitle}</h2>
      <div 
        ref={containerRef}
        className={`${chartContainerClassName} flex-grow-1 w-100`} 
        style={{ height: `calc(${chartHeight} - 70px)` }}
      >
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }}></canvas>
      </div>
    </Card>
  );
};

export default BarChart;