import React, { useEffect, useState } from "react";
import { useTable } from "react-table";
import StatusBadge from "@/components/status/StatusBadge";
import LoadingTable from "@/components/table/LoadingTable";
import NoDataFound from "@/components/table/NoDataFound";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { loadModuleJson } from "@/../i18n/loader";

const Table = ({
  columns,
  data,
  id,
  showSearch = true,
  showPagination = true,
  perPage,
  currentPage,
  totalPages,
  setCurrentPage,
  setPerPage,
  searchQuery,
  setSearchQuery,
  actionButton,
  loading,
  renderExpandedRow
}) => {
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    rows,
    prepareRow
  } = useTable({ columns, data });

  const [texts, setTexts] = useState(null);

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const tableText = await loadModuleJson("table", languageId);
      setTexts(tableText.table);
    })();
  }, []);

  const renderPagination = () => {
    const pagination = [];
    const range = 1;
    pagination.push(1);
    if (currentPage > range + 1) pagination.push("...");

    for (let i = Math.max(2, currentPage - range); i <= Math.min(totalPages - 1, currentPage + range); i++) {
      pagination.push(i);
    }

    if (currentPage < totalPages - range) pagination.push("...");
    if (totalPages > 1) pagination.push(totalPages);

    return (
      <div className="d-flex justify-content-between align-items-center mt-3">
        <ul className="pagination justify-content-center">
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => setCurrentPage((old) => Math.max(old - 1, 1))}>
              &lt;
            </button>
          </li>
          {pagination.map((page, index) => (
            <li key={`page-${index}`} className={`page-item ${currentPage === page ? "active" : ""}`}>
              <button
                className="page-link"
                onClick={() => {
                  if (page !== "...") setCurrentPage(page);
                }}
              >
                {page}
              </button>
            </li>
          ))}
          <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => setCurrentPage((old) => (old < totalPages ? old + 1 : old))}>
              &gt;
            </button>
          </li>
        </ul>
      </div>
    );
  };

  if (!texts) return null;

  return (
    <div className="w-100">
  <div className="mb-3 d-flex flex-wrap flex-md-nowrap justify-content-between align-items-start gap-2">
  {showSearch && (
    <div className="d-flex flex-column flex-md-row w-100 justify-content-between gap-2">
      <div className="d-flex flex-column flex-sm-row gap-2">
        <input
          type="text"
          placeholder={texts.search}
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="form-control form-control-sm search br-10"
          style={{ maxWidth: "400px" }}
        />
        {actionButton}
      </div>
      <div className="d-flex flex-wrap align-items-center gap-2 justify-content-start justify-content-md-end mt-2 mt-md-0">
        <span>
          {texts.page} {currentPage} {texts.of} {totalPages}
        </span>
        <select
          value={perPage}
          onChange={(e) => {
            setPerPage(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="custom-perpage-select form-select form-select-sm"
        >
          <option value={2}>2</option>
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>
      </div>
    </div>
  )}
</div>


      {loading ? (
        <LoadingTable />
      ) : data.length === 0 ? (
        <NoDataFound message={texts.noData} />
      ) : (
        <div style={{ overflow: "auto", maxHeight: 630, position: "relative" }}>
          <table {...getTableProps()} className="table table-striped" id={id}>
            <thead className="sticky-thead">
              {headerGroups.map((headerGroup) => {
                const { key, ...restGroupProps } = headerGroup.getHeaderGroupProps();
                return (
                  <tr key={key} {...restGroupProps}>
                    {headerGroup.headers.map((column) => {
                      const { key: colKey, ...colProps } = column.getHeaderProps();
                      return (
                        <th key={colKey} {...colProps} className="th-rounded bold text-start  border-none">
                          {column.render("Header")}
                        </th>
                      );
                    })}
                  </tr>
                );
              })}
            </thead>
            <tbody {...getTableBodyProps()}>
              {rows.map((row) => {
                prepareRow(row);
                const { key: rowKey, ...rowProps } = row.getRowProps();
                return (
                  <React.Fragment key={rowKey}>
                    <tr {...rowProps}>
                      {row.cells.map((cell) => {
                        const { key: cellKey, ...cellProps } = cell.getCellProps();
                        return (
                          <td key={cellKey} {...cellProps}>
                            {cell.column.actionType === "statusBadge" ? (
                              <StatusBadge status={row.original.status} />
                            ) : (
                              cell.render("Cell")
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    {renderExpandedRow && renderExpandedRow(row)}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="d-flex width-center w-100">
        {showPagination && renderPagination()}
      </div>
    </div>
  );
};

export default Table;
