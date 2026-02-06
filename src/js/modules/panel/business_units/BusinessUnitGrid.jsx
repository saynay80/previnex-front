import PanelGrid from "@/modules/panel/components/PanelGrid";
import BusinessUnitCard from "./BusinessUnitCard";

const BusinessUnitGrid = ({ items, onSelect }) => {
  return (
    <PanelGrid
      items={items}
      empty={{
        icon: "bi bi-diagram-3",
        title: "Sin unidades de negocio",
        subtitle: "Esta organización no tiene unidades relacionadas",
      }}
      renderItem={(unit) => (
        <BusinessUnitCard key={unit.id} unit={unit} onClick={onSelect} />
      )}
    />
  );
};

export default BusinessUnitGrid;
