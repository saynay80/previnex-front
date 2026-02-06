import PanelCardBase from "@/modules/panel/components/PanelCardBase";

const BusinessUnitCard = ({ unit, onClick }) => {
  const desc = String(unit.description || "").trim();
  const showDesc = desc && desc.toLowerCase() !== "importado desde layout";

  return (
    <PanelCardBase
      icon="bi bi-diagram-3"
      title={unit.name}
      subtitle={showDesc ? unit.description : null}
      onClick={() => onClick(unit)}
    />
  );
};

export default BusinessUnitCard;
