import { useEffect, useMemo, useState, useCallback } from "react";
import Modal from "@/components/shared/Modal";
import Button from "@/components/shared/Button";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";
import { useNavigate } from "react-router-dom";
import Table from "@/components/table/Table";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { loadModuleJson } from "@/../i18n/loader";
import MaritimeOperationsCreateModal from "./MaritimeOperationsCreateModal";
import { showLoader, hideLoader } from "@/components/global/globalLoader";

const MaritimeRectifiedListModal = ({ parentOperation, onClose }) => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [opsHeaders, setOpsHeaders] = useState(null);

  const [rectifyData, setRectifyData] = useState(null);
  const [rectifyBase, setRectifyBase] = useState("operation");

  const [childFor, setChildFor] = useState(null);
  const [childLoading, setChildLoading] = useState(false);
  const [childRows, setChildRows] = useState([]);

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const headers = await loadModuleJson("maritime_operations", languageId, "headers");
      setOpsHeaders(headers || {});
    })();
  }, []);

  const t = useCallback((key) => opsHeaders?.[key] ?? key, [opsHeaders]);

  const fetchRows = useCallback(async () => {
    if (!parentOperation?.id) return;
    try {
      setLoading(true);
      const res = await apiService.get(
        `/maritime-operations/tablerectify/${parentOperation.id}`
      );
      const list = res?.data?.data || res?.data || [];
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      await SweetAlert("error", {
        text: "No se pudo cargar el listado de rectificados marítimos."
      });
    } finally {
      setLoading(false);
    }
  }, [parentOperation?.id]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const fetchChildRows = useCallback(async (rectifiedId) => {
    if (!rectifiedId) return;
    setChildLoading(true);
    try {
      const res = await apiService.get(
        `/maritime-operations/tablerectify/rectify/${rectifiedId}`
      );
      const list = res?.data?.data || res?.data || [];
      setChildRows(Array.isArray(list) ? list : []);
    } catch (e) {
      setChildRows([]);
      await SweetAlert("error", {
        text: "No se pudo cargar el listado de rectificados hijos."
      });
    } finally {
      setChildLoading(false);
    }
  }, []);

  const openRectified = useCallback(
    (rect) => {
      const status_id =
        rect?.operation_status_id ??
        rect?.operation_status?.id ??
        2;

      const master = rect?.master_bl;
      const house = rect?.house_bl;
      const guideLabel = house || master || `#${rect?.id}`;

      localStorage.setItem(
        "redirectParam",
        JSON.stringify({
          operation_id: rect?.id,
          guide: guideLabel,
          status_id,
          is_rectified: true,
          rectified: true,
          rectify_base: "rectified",
          operation_type: "maritime"
        })
      );
      navigate("/maritime-operations-manifest");
    },
    [navigate]
  );

  const handleRectifyChildClick = useCallback(async (data) => {
    if (!data?.id) return;
    showLoader();
    try {
      const res = await apiService.get(
        `/maritime-operations/show/rectify/${data.id}`
      );
      const full = res?.data?.data ?? res?.data ?? data;

      setRectifyBase("rectified");
      setRectifyData(full);
    } catch (e) {
      setRectifyBase("rectified");
      setRectifyData(data);
    } finally {
      hideLoader();
    }
  }, []);

  const handleRectifyChildSaved = useCallback(
    async (res) => {
      showLoader();
      try {
        const server = res?.data?.data || res?.data || {};
        const newId = server?.id;

        if (!newId) {
          setRectifyData(null);
          await fetchRows();
          if (childFor?.id) await fetchChildRows(childFor.id);
          return;
        }

        const master = server?.master_bl ?? rectifyData?.master_bl;
        const house = server?.house_bl ?? rectifyData?.house_bl;
        const guideLabel = house || master || `#${newId}`;
        const status_id = server?.operation_status_id ?? 2;

        setRectifyData(null);

        await fetchRows();
        if (childFor?.id) await fetchChildRows(childFor.id);

        localStorage.setItem(
          "redirectParam",
          JSON.stringify({
            operation_id: newId,
            guide: guideLabel,
            status_id,
            is_rectified: true,
            rectified: true,
            rectify_base: "rectified",
            operation_type: "maritime"
          })
        );
        navigate("/maritime-operations-manifest");
      } catch (e) {
        setRectifyData(null);
        await fetchRows();
        if (childFor?.id) await fetchChildRows(childFor.id);
      } finally {
        hideLoader();
      }
    },
    [navigate, fetchRows, rectifyData, childFor, fetchChildRows]
  );

  const handleViewChildren = useCallback(
    async (rectifiedRow) => {
      if (!rectifiedRow?.id) return;

      if (childFor?.id === rectifiedRow.id) {
        setChildFor(null);
        setChildRows([]);
        return;
      }

      setChildFor(rectifiedRow);
      await fetchChildRows(rectifiedRow.id);
    },
    [childFor, fetchChildRows]
  );

  const buildColumns = useCallback(
    ({ forChildren = false } = {}) => [
      { Header: t("id"), accessor: "id" },
      { Header: t("import_export"), accessor: "import_export.name" },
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
      { Header: t("items_count"), accessor: "items_count" },
      {
        Header: t("operation_status"),
        accessor: "operation_status.name",
        Cell: ({ row }) => {
          const data = row?.original ?? row;
          const statusObj = data.operation_status || {};
          const statusId = statusObj.id ?? data.operation_status_id;
          const statusName = statusObj.name ?? row.value ?? "-";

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
          }

          return <span className={badgeClass}>{statusName}</span>;
        }
      },
      {
        Header: t("inventory"),
        id: "actions",
        disableSortBy: true,
        Cell: ({ row }) => {
          const data = row?.original ?? row;
          const rectifiedId = data?.id;
          const status_id =
            data?.status?.id ??
            data?.status ??
            data?.status_id;

          if (!rectifiedId) return null;

          if (Number(status_id) === 2) {
            const handleReactivate = async () => {
              try {
                const url = `/maritime-operations/status/rectify/${rectifiedId}`;
                const res = await apiService.put(url, {});

                if (res?.status === false) {
                  await SweetAlert("error", {
                    text: res?.message || "No se pudo reactivar la operación."
                  });
                  return;
                }

                await SweetAlert("success", {
                  title: "Correcto.",
                  text: "Operación reactivada correctamente."
                });

                if (!forChildren) {
                  await fetchRows();
                } else if (childFor?.id) {
                  await fetchChildRows(childFor.id);
                }
              } catch (e) {
                await SweetAlert("error", {
                  title: "Cuidado.",
                  text: "Ocurrió un error al reactivar la operación."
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
            <Button
              className="btn-outline-primary btn-sm d-flex align-items-center gap-1"
              label={t("inventory")}
              icon={<i className="bi bi-box-arrow-up-right" />}
              onClick={() => openRectified(row.original)}
            />
          );
        }
      },
      {
        Header: t("rectify"),
        accessor: "rectify_button",
        disableSortBy: true,
        Cell: ({ row }) => {
          const data = row?.original ?? row;
          const id = data?.id;
          if (!id) return null;

          const operation_status_id =
            data?.operation_status?.id ??
            data?.operation_status_id;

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
            data?.rectified === true ||
            data?.rectified === 1 ||
            data?.rectified === "1";

          if (isRectified) {
            return (
              <Button
                className="btn-outline-info btn-sm px-3 br-10 d-flex align-items-center gap-2"
                label={t("view_rectified")}
                icon={<i className="bi bi-eye" />}
                onClick={() => handleViewChildren(data)}
              />
            );
          }

          return (
            <Button
              label={t("rectify")}
              className="btn-outline-warning btn-sm px-3 br-10 d-flex align-items-center gap-2"
              icon={<i className="bi bi-arrow-counterclockwise" />}
              onClick={() => handleRectifyChildClick(data)}
            />
          );
        }
      }
    ],
    [t, openRectified, fetchRows, fetchChildRows, childFor, handleRectifyChildClick, handleViewChildren]
  );

  const columns = useMemo(() => buildColumns({ forChildren: false }), [buildColumns]);
  const childColumns = useMemo(() => buildColumns({ forChildren: true }), [buildColumns]);

  const filtered = useMemo(() => {
    if (!searchQuery) return rows;
    const q = searchQuery.toLowerCase();
    return rows.filter((r) => {
      const cand = [
        r?.id,
        r?.master_bl,
        r?.house_bl,
        r?.container_one,
        r?.container_two,
        r?.client_reference,
        r?.client?.name,
        r?.customs_office?.name,
        r?.customs_key?.code,
        r?.packages_count,
        r?.items_count,
        r?.created_at
      ]
        .map((v) => String(v ?? "").toLowerCase())
        .join(" ");
      return cand.includes(q);
    });
  }, [rows, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const pageData = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, currentPage, perPage]);

  return (
    <>
      <Modal
        title={`${t("rectified_of") || "Rectificados de la operación"} #${parentOperation?.id}`}
        size="modal-xl"
        onClose={onClose}
        hideSaveButton
      >
        <Table
          id="maritime-rectified-list"
          columns={columns}
          data={pageData}
          loading={loading}
          showSearch={true}
          showPagination={true}
          perPage={perPage}
          currentPage={currentPage}
          totalPages={totalPages}
          setCurrentPage={setCurrentPage}
          setPerPage={setPerPage}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {childFor && (
          <div className="mt-4">
            <div className="btn btn-dark btlr-20 btrr-20 bbr-0 d-flex align-items-center p-3 gap-2">
              <span>
                {t("rectified_of") || "Rectificados de"} #{childFor.id}
              </span>
              <Button
                className="btn-outline-light btn-sm ms-auto"
                icon={<i className="bi bi-x-lg" />}
                label={t("close") || "Cerrar"}
                onClick={() => {
                  setChildFor(null);
                  setChildRows([]);
                }}
              />
            </div>

            <div className="card p-2 btlr-0">
              <Table
                id="maritime-rectified-children-list"
                columns={childColumns}
                data={childRows}
                loading={childLoading}
                showSearch={false}
                showPagination={false}
                perPage={10}
                currentPage={1}
                totalPages={1}
              />
            </div>
          </div>
        )}
      </Modal>

      {rectifyData && (
        <MaritimeOperationsCreateModal
          mode="rectify"
          rectifyBase={rectifyBase}
          initialData={rectifyData}
          titleOverride={t("rectify") || "Rectificar operación marítima"}
          onClose={() => setRectifyData(null)}
          onSaved={handleRectifyChildSaved}
        />
      )}
    </>
  );
};

export default MaritimeRectifiedListModal;
