import PanelGrid from "@/modules/panel/components/PanelGrid";
import BranchCard from "./BranchCard";

const BranchGrid = ({ items, onSelect }) => {
  return (
    <PanelGrid
      items={items}
      empty={{
        icon: "bi bi-geo-alt",
        title: "Sin sucursales",
        subtitle: "No hay sucursales asociadas",
      }}
      renderItem={(branch) => (
        <BranchCard key={branch.id} branch={branch} onClick={onSelect} />
      )}
    />
  );
};

export default BranchGrid;
