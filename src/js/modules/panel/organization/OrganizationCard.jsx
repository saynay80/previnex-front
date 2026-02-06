import PanelCardBase from "@/modules/panel/components/PanelCardBase";

const OrganizationCard = ({ organization, onClick }) => {
  return (
    <PanelCardBase
      icon="bi bi-buildings"
      title={organization.name}
      subtitle={organization.business_name || "Sin razón social"}
      onClick={() => onClick(organization)}
    />
  );
};

export default OrganizationCard;
