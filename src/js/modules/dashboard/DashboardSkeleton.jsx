import React from "react";
import "@/../assets/css/components/dashboard_skeleton.css";

const DashboardSkeleton = () => (
  <div className="dash-dashboard-skeleton">
    <div className="dash-skeleton-overview-row">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="dash-skeleton-circle-card">
          <div className="dash-circle" />
          <div className="dash-circle-title" />
          <div className="dash-circle-subtitle" />
        </div>
      ))}
    </div>

    <div className="dash-skeleton-main-row">
      <div className="dash-skeleton-courses">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="dash-course-card dash-dense">
            <div className="dash-image" />
            <div className="dash-course-title" />
            <div className="dash-course-subtitle dash-short" />
            <div className="dash-course-subtitle" />
            <div className="dash-metric-section">
              <div className="dash-metric-label" />
              <div className="dash-metric-bar" />
              <div className="dash-metric-label" />
              <div className="dash-metric-bar dash-alt" />
            </div>
            <div className="dash-course-footer">
              <div className="dash-footer-line dash-short" />
              <div className="dash-footer-line" />
              <div className="dash-footer-line" />
            </div>
          </div>
        ))}
      </div>

      <div className="dash-skeleton-side">
        <div className="dash-batch-progress">
          <div className="dash-section-title" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="dash-progress-block">
              <div className="dash-progress-label" />
              <div className="dash-progress-bar" />
            </div>
          ))}
        </div>

        <div className="dash-leaderboard">
          <div className="dash-section-title" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="dash-leaderboard-row">
              <div className="dash-avatar" />
              <div className="dash-name-line" />
              <div className="dash-score" />
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="dash-skeleton-activity">
      <div className="dash-section-title" />
      {[...Array(3)].map((_, i) => (
        <div key={i} className="dash-activity-row">
          <div className="dash-avatar" />
          <div className="dash-activity-text-block">
            <div className="dash-activity-line dash-short" />
            <div className="dash-activity-line" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default DashboardSkeleton;
