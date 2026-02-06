import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import Card from "@/components/shared/Card";


const PolarAreaChart = ({
  data = [],
  labels = [],
  chartTitle = '',
  cardTitle = 'Análisis de Ventas y Proyecciones',
  backgroundColor = [],
  valueLabel = 'millones',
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
        type: 'polarArea',
        data: {
          labels: labels,
          datasets: [{
            label: chartTitle,
            data: data,
            backgroundColor: backgroundColor.slice(0, data.length),
            borderColor: 'white',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false, 
          layout: {
            padding: {
              bottom: 10
            }
          },
          plugins: {
            tooltip: {
              callbacks: {
                label: function(context) {
                  const label = context.label || '';
                  const value = context.raw || 0;
                  return `${label}: ${value} ${valueLabel}`;
                }
              }
            },
            legend: {
              position: 'bottom',
              labels: {
                padding: 8,
                boxWidth: 10,
                font: {
                  size: 10
                }
              }
            },
            title: {
              display: !!chartTitle,
              text: chartTitle,
              font: {
                size: 12
              }
            }
          },
          animation: {
            animateRotate: true,
            animateScale: true
          },
          scales: {
            r: {
              ticks: {
                backdropColor: 'rgba(0, 0, 0, 0)',
                display: false
              },
              max: 20,
              beginAtZero: true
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
  }, [data, labels, chartTitle, backgroundColor, valueLabel]);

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

export default PolarAreaChart;