import React, { useState, useEffect } from "react";
import "@/../assets/css/components/searchhtml.css";

const SearchHtml = ({ containerId, itemSelector = ".sidebarx-item, .sidebarx-subitem" }) => {
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;

    const items = container.querySelectorAll(itemSelector);

    items.forEach((el) => {
      if (!searchQuery) {
        el.style.display = "";
        return;
      }
      const text = el.textContent?.toLowerCase() || "";
      el.style.display = text.includes(searchQuery.toLowerCase()) ? "" : "none";
    });
  }, [searchQuery, containerId, itemSelector]);

  return (
    <div className={`sidebarx-search-embedded p-4 br-15 ${searchQuery ? "active" : ""}`}>
      <i className="bi bi-search search-icon" />
      <input
        type="text"
        placeholder="Buscar..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      {searchQuery !== "" && (
        <span className="clear-btn" onClick={() => setSearchQuery("")}>
          <i className="bi bi-x-lg" />
        </span>
      )}
    </div>
  );
};

export default SearchHtml;
