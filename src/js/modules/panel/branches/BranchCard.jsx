import PanelCardBase from "@/modules/panel/components/PanelCardBase";

const BranchCard = ({ branch, onClick }) => {
  return (
    <PanelCardBase
      icon="bi bi-geo-alt"
      title={branch.name}
      subtitle={branch.city || branch.state}
      onClick={() => onClick(branch)}
    />
  );
};

export default BranchCard;
