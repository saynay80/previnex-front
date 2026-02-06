import React, { useState, useEffect } from "react";
import Section from "@/components/security/Section";
import Card from "@/components/shared/Card";
import DoughnutChart from "@/components/dashboard/DoughnutChart";
import PolarAreaChart from "@/components/dashboard/PolarAreaChart";
import CardSlider from "@/components/dashboard/CardSlider";
import LineChart from "@/components/dashboard/LineChart";
import BarChart from "@/components/dashboard/BarChart";
import RadarChart from "@/components/dashboard/RadarChart";
import StatsCard from "@/components/dashboard/StatsCard";
import DashboardSkeleton from "@/modules/dashboard/DashboardSkeleton";
import apiService from "@/services/apiService";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import {
  chartColors,
  statsCardColors,
  chartTypeColors,
  marketplaceLabels,
} from "@/components/dashboard/ColorsDashboard";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [t, setT] = useState(() => (key) => key);

  useEffect(() => {
    const loadTranslationsAndData = async () => {
      try {
        const languageId = await useModuleTranslations();
        const translations = await loadModuleJson("dashboard", languageId);
        setT(() => (key) => translations[key] || key);

        const response = await apiService.get("/dashboard");
        if (response.status) {
          setDashboardData(response.data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadTranslationsAndData();
  }, []);

  const doughnutData = () => {
    if (!dashboardData) return { data: [], labels: [] };
    const marketplaceData = dashboardData.marketplace_products || {};
    const labels = Object.keys(marketplaceData).map((key) => marketplaceLabels[key] || key);
    const data = Object.values(marketplaceData);
    return { labels, data };
  };

  const radarDatasets = [
    {
      label: "2023",
      data: [65, 59, 90, 81, 56, 55, 40],
      backgroundColor: chartTypeColors.radar.dataset1.backgroundColor,
      borderColor: chartTypeColors.radar.dataset1.borderColor,
    },
    {
      label: "2024",
      data: [28, 48, 40, 19, 96, 27, 100],
      backgroundColor: chartTypeColors.radar.dataset2.backgroundColor,
      borderColor: chartTypeColors.radar.dataset2.borderColor,
    },
  ];

  const commonCardClassName = "p-4 br-5 shadow";
  const uniformGap = "16px";

  if (loading) return <DashboardSkeleton />;

  return (
    <Section sectionName="dashboard">
      {() => (
        <div style={{ height: "calc(100vh - 100px)", overflowY: "auto", padding: "20px" }} className="w-100">
          <div className="d-flex flex-column w-100" style={{ gap: uniformGap }}>
<CardSlider
  cards={[
      {
      id: 1,
      title: t("cardslider_title_1"),
      description: t("cardslider_description_1"),
      image: "https://www.notebookcheck.info/fileadmin/_processed_/4/a/csm_IMG_5064_4c5fe9f8cd.jpg"
    },
    {
      id: 2,
      title: t("cardslider_title_2"),
      description: t("cardslider_description_2"),
      image: "https://laptopmedia.com/wp-content/uploads/2024/12/5-27.jpg"
    },
    {
      id: 3,
      title: t("cardslider_title_3"),
      description: t("cardslider_description_3"),
      image: "https://s1.abcstatics.com/abc/www/multimedia/favorito/2024/12/03/anna-keibalo-nlPEozXmbJE-unsplash-R5DP1lNjTrZusPJuHM8LMGN-1200x840@diario_abc.jpg"
    }
  
  ]}
  cardWidth={450}
  cardHeight={300}
  expandedWidth={750}
  backgroundColor="#ffffff"
  accentColor="#1e90ff"
  titleWidth={0}
  className="my-custom-slider"
  boton={t("cardslider_button")}
/>


            <div className="d-flex flex-row w-100" style={{ gap: uniformGap }}>
              <div style={{ width: "60%" }}>
                <Card className={commonCardClassName} style={{ backgroundColor: "white" }}>
                  <h5 className="text-center mb-3">{t("general_stats")}</h5>
                  {dashboardData && (
                    <div className="d-flex justify-content-between" style={{ gap: "20px" }}>
                      <div style={{ width: "50%" }}>
                        <StatsCard
                          stats={[
                            { ...statsCardColors[0], quantity: dashboardData.total_products.toString(), text: t("products") },
                            { ...statsCardColors[1], quantity: dashboardData.total_categories.toString(), text: t("categories") },
                            { ...statsCardColors[2], quantity: dashboardData.total_brands.toString(), text: t("brands") },
                            { ...statsCardColors[3], quantity: dashboardData.total_available_inventory.toString(), text: t("available_inventory") },
                          ]}
                          title={t("inventory_summary")}
                          width="100%"
                        />
                      </div>
                      <div style={{ width: "50%" }}>
                        <StatsCard
                          stats={[
                            { ...statsCardColors[4], quantity: dashboardData.total_users.toString(), text: t("users") },
                            { ...statsCardColors[5], quantity: dashboardData.total_contries.toString(), text: t("countries") },
                            { ...statsCardColors[5], quantity: "", text: "", bgColor: "transparent", color: "transparent", icon: "users" },
                            { ...statsCardColors[5], quantity: "", text: "", bgColor: "transparent", color: "transparent", icon: "users" },
                          ]}
                          title={t("general_summary")}
                          width="100%"
                        />
                      </div>
                    </div>
                  )}
                </Card>
              </div>
              <div style={{ width: "40%" }}>
                <RadarChart
                  datasets={radarDatasets}
                  labels={[t("sales"), t("marketing"), t("development"), t("service"), t("support"), t("administration"), t("security")]}
                  valueLabel={t("points")}
                  cardTitle={t("performance_analysis")}
                  chartHeight="410px"
                  chartOptions={{ maintainAspectRatio: false }}
                />
              </div>
            </div>

            <div className="d-flex flex-row w-100" style={{ gap: uniformGap }}>
              <div style={{ width: "40%" }}>
                <DoughnutChart
                  data={doughnutData().data}
                  labels={doughnutData().labels}
                  backgroundColor={chartColors.primary.slice(0, 5)}
                  valueLabel={t("units")}
                  cardTitle={t("marketplace")}
                  cardClassName={commonCardClassName}
                  chartHeight="350px"
                />
              </div>
              <div style={{ width: "60%" }}>
                <BarChart
                  data={[120, 90, 70, 85, 50]}
                  labels={[t("electronics"), t("home"), t("clothing"), t("toys"), t("others")]}
                  backgroundColor={chartColors.primaryTransparent.slice(0, 5)}
                  borderColor={chartColors.primary.slice(0, 5)}
                  borderWidth={1}
                  valueLabel={t("units")}
                  cardTitle={t("sales_by_category")}
                  cardClassName={commonCardClassName}
                  chartHeight="350px"
                />
              </div>
            </div>

            <div className="d-flex flex-row w-100" style={{ gap: uniformGap }}>
              <div style={{ width: "60%" }}>
                <LineChart
                  data={[65, 59, 80, 81, 56, 55, 40]}
                  labels={[t("jan"), t("feb"), t("mar"), t("apr"), t("may"), t("jun"), t("jul")]}
                  borderColor={chartTypeColors.line.borderColor}
                  backgroundColor={chartTypeColors.line.backgroundColor}
                  fill
                  tension={0.4}
                  valueLabel={t("units")}
                  cardTitle={t("sales_trend")}
                  cardClassName={commonCardClassName}
                  chartHeight="350px"
                />
              </div>
              <div style={{ width: "40%" }}>
                <PolarAreaChart
                  data={[11, 16, 7, 3, 14]}
                  labels={["Q1", "Q2", "Q3", t("returns"), t("projections")]}
                  backgroundColor={chartColors.primary.slice(0, 5)}
                  valueLabel={t("millions")}
                  cardTitle={t("sales_and_projections")}
                  cardClassName={commonCardClassName}
                  chartHeight="350px"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
};

export default Dashboard;
