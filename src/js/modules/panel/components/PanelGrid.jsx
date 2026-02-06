import React from "react";
import EmptyState from "./EmptyState";

const PanelGrid = ({ items, renderItem, empty }) => {
  if (!items?.length) {
    return <EmptyState {...empty} />;
  }

  return <div className="panel-grid">{items.map(renderItem)}</div>;
};

export default PanelGrid;
