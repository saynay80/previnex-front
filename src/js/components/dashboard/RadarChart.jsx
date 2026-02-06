import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import Card from "@/components/shared/Card";


const RadarChart = ({
  datasets = [], 
  labels = [],
  chartTitle = '',
  cardTitle = 'Análisis de Rendimiento',
  valueLabel = 'puntos',
  cardClassName = 'p-2 br-15',
  chartHeight = '350px',
  chartContainerClassName = 'd-flex justify-content-center align-items-center',
  borderWidth = 2,
  pointRadius = 3,
  pointHoverRadius = 5
}) => {
  const chartRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    
    if (chartRef.current) {
      chartRef.current.destroy();
    }

 
    if (canvasRef.current && datasets.length > 0 && datasets[0].data.length > 0) {
      const ctx = canvasRef.current.getContext('2d');
      
     
      const mappedDatasets = datasets.map((dataset) => ({
        data: dataset.data,
        label: dataset.label || '',
        fill: dataset.fill !== undefined ? dataset.fill : true,
        backgroundColor: dataset.backgroundColor || 'rgba(255, 99, 132, 0.2)',
        borderColor: dataset.borderColor || 'rgb(255, 99, 132)',
        borderWidth: dataset.borderWidth || borderWidth,
        pointBackgroundColor: dataset.pointBackgroundColor || dataset.borderColor || 'rgb(255, 99, 132)',
        pointBorderColor: dataset.pointBorderColor || '#fff',
        pointHoverBackgroundColor: dataset.pointHoverBackgroundColor || '#fff',
        pointHoverBorderColor: dataset.pointHoverBorderColor || dataset.borderColor || 'rgb(255, 99, 132)',
        pointRadius: dataset.pointRadius || pointRadius,
        pointHoverRadius: dataset.pointHoverRadius || pointHoverRadius
      }));
      

      const chartConfig = {
        type: 'radar',
        data: {
          labels: labels,
          datasets: mappedDatasets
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
                  const datasetLabel = context.dataset.label || '';
                  const value = context.raw || 0;
                  return `${datasetLabel}: ${value} ${valueLabel}`;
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
          scales: {
            r: {
              beginAtZero: true,
              ticks: {
                backdropColor: 'rgba(0, 0, 0, 0)',
                font: {
                  size: 9
                },
                stepSize: 20
              },
              pointLabels: {
                font: {
                  size: 10
                }
              },
              angleLines: {
                display: true,
                color: 'rgba(0, 0, 0, 0.1)'
              },
              grid: {
                circular: true,
                color: 'rgba(0, 0, 0, 0.1)'
              },
              suggestedMin: 0,
              suggestedMax: 100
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
  }, [datasets, labels, chartTitle, borderWidth, pointRadius, pointHoverRadius, valueLabel]);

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

export default RadarChart;