import PanelGrid from "@/modules/panel/components/PanelGrid";
import OrganizationCard from "./OrganizationCard";

const OrganizationGrid = ({ items, onSelect }) => {
  return (
    <PanelGrid
      items={items}
      empty={{
        icon: "bi bi-buildings",
        title: "No hay organizaciones",
        subtitle: "No existen organizaciones activas",
      }}
      renderItem={(org) => (
        <OrganizationCard key={org.id} organization={org} onClick={onSelect} />
      )}
    />
  );
};

export default OrganizationGrid;
