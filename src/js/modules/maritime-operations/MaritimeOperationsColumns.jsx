import Button from "@/components/shared/Button";
import RedirectButton from "@/components/global/RedirectButton";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import SweetAlert from "@/components/sweet/SweetAlert";
import apiService from "@/services/apiService";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("maritime_operations", languageId, "headers");
const t = (key) => headers[key] || key;

const makeMaritimeOperationsColumns = (onRectify, onViewRectified, getFetchData) => [
  { Header: t("id"), accessor: "id" },
  { Header: t("import_export"), accessor: "import_export.legal_name" },
  { Header: t("client"), accessor: "client.name" },
  { Header: t("customs_office"), accessor: "customs_office.name" },
  { Header: t("customs_key"), accessor: "customs_key.code" },
  { Header: t("master_bl"), accessor: "master_bl" },
  { Header: t("house_bl"), accessor: "house_bl" },
  { Header: t("container_one"), accessor: "container_one" },
  { Header: t("container_two"), accessor: "container_two" },
  { Header: t("client_reference"), accessor: "client_reference" },
  { Header: t("client_balance"), accessor: "client_balance" },
  { Header: t("packages_count"), accessor: "packages_count" },
  { Header: t("reference"), accessor: "reference" },
  { Header: t("items_count"), accessor: "items_count" },
  {
    Header: t("operation_status"),
    id: "operation_status",
    accessor: "operation_status_id",
    Cell: ({ row }) => {
      const original = row;
      const statusObj = original.operation_status || null;
      const statusId = statusObj?.id ?? original.operation_status_id ?? null;
      const statusName = statusObj?.name ?? "-";
      if (!statusId) {
        return <span className="badge bg-secondary">-</span>;
      }

      let badgeClass = "badge bg-secondary";

      switch (Number(statusId)) {
        case 1:
          badgeClass = "badge bg-warning text-dark";
          break;
        case 2:
          badgeClass = "badge bg-success";
          break;
        case 3:
          badgeClass = "badge bg-danger";
          break;
        default:
          badgeClass = "badge bg-secondary";
          break;
      }

      return <span className={badgeClass}>{statusName}</span>;
    }
  },

  {
  Header: t("inventory"),
  accessor: "inventory_button",
  disableSortBy: true,
  Cell: ({ row }) => {
    const id = row?.id;
    const statusValue = row?.status_id;
    const master = row?.master_bl;
    const house = row?.house_bl;
    const guideLabel = house || master || `#${id}`;
    const rectified = !!row?.rectified;
    const trafficTypeId = row?.traffic_type_id;
    const operationStatusId = row?.operation_status_id;

    if (!id) return null;

    if (Number(statusValue) === 2) {
      const handleReactivate = async () => {
        try {
          const url = `/maritime-operations/status/${id}`;
          const res = await apiService.put(url, {});

          if (res?.status === false) {
            await SweetAlert("error", {
              text: res?.message || "No se pudo reactivar la operación.",
            });
            return;
          }

          await SweetAlert("success", {
            title: "Correcto.",
            text: "Operación reactivada correctamente.",
          });

          const fetchData =
            typeof getFetchData === "function" ? getFetchData() : null;
          if (typeof fetchData === "function") {
            await fetchData();
          }
        } catch (e) {
          await SweetAlert("error", {
            title: "Cuidado.",
            text: "Ocurrió un error al reactivar la operación.",
          });
        }
      };

      return (
        <Button
          className="btn-outline-warning btn-sm px-3 br-10 d-flex align-items-center gap-1"
          icon={<i className="bi bi-arrow-clockwise" />}
          label={t("reactivate_operation") || "Reactivar operación"}
          onClick={handleReactivate}
        />
      );
    }

    return (
      <RedirectButton
        label={t("inventory")}
        to="/maritime-operations-manifest"
        icon="bi bi-box-seam"
        param={{
          operation_id: id,
          rectified,
          traffic_type_id: trafficTypeId,
          operation_status_id: operationStatusId,
          guide: guideLabel,
        }}
        className="btn-sm btn-primary ps-2 pe-2 pt-1 pb-1 px-3 br-10 d-flex"
      />
    );
  },
},

  {
    Header: t("rectify"),
    accessor: "rectify_button",
    disableSortBy: true,
    Cell: ({ row }) => {
      const id = row?.id;
      if (!id) return null;
      const operation_status_id = row?.operation_status_id;
      if (Number(operation_status_id) !== 3) {
        return (
          <span
            className="badge bg-light text-muted border"
            title={t("not_available")}
          >
            {t("not_available")}
          </span>
        );
      }
      const isRectified =
        row?.rectified === true ||
        row?.rectified === 1 ||
        row?.rectified === "1";

      if (isRectified) {
        return (
          <Button
            className="btn-warning ps-2 pe-2 pt-1 pb-1 br-50"
            label={t("view_rectified")}
            icon={<i className="bi bi-eye" />}
            onClick={() => onViewRectified?.(row)}
          />
        );
      }

      return (
        <Button
          label={t("rectify")}
          className="btn-outline-warning btn-sm px-3 br-10 d-flex align-items-center gap-2"
          icon={<i className="bi bi-arrow-counterclockwise" />}
          onClick={() => onRectify?.(row)}
        />
      );
    }
  }
];

export default makeMaritimeOperationsColumns;
