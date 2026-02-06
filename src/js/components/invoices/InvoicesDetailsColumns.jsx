const moneyMXN = (value) =>
    new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
    }).format(Number(value ?? 0));


const InvoicesDetailsColumns = ({
                                          onOpenDetail,
                                          onPrintInvoice,
                                          onPrintPackingList,
                                          onOpenEdit,
                                          onDelete,
                                      }) => [
    {
        Header: "Referencia Nexen",
        accessor: "reference_nexen",
    },
    {
        Header: "Proveedor",
        accessor: "provider_name",
    },
    {
        Header: "Tax_Id",
        accessor: "tax_id",
    },
    {
        Header: "Numero Factura",
        accessor: "invoice_number",
    },
    {
        Header: "Fecha Factura",
        accessor: "invoice_date",
    },
    {
        Header: "Importador Exportador",
        accessor: "import_export",
    },
    {
        Header: "Total General",
        accessor: "total_general",
        Cell: ({ value }) => moneyMXN(value),
    },
    {
        Header: "Usuario",
        accessor: "user_name",
    },
    {
        Header: "Detalles",
        accessor: "details",
        Cell: ({ row }) => (
            <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onOpenDetail(row.original)}
            >
                Detalle
            </button>
        ),
    },
    {
        Header: "Invoice",
        accessor: "invoice",
        Cell: ({ row }) => (
            <button
                type="button"
                className="btn btn-primary btn-sm"
                title="Imprimir Invoice"
                onClick={(e) => onPrintInvoice(row.original, e.currentTarget)}
            >
                <i className="bi bi-printer" />
            </button>
        ),
    },
    {
        Header: "Packing List",
        accessor: "packing_list",
        Cell: ({ row }) => (
            <button
                type="button"
                className="btn btn-primary btn-sm"
                title="Imprimir Packing List"
                onClick={(e) => onPrintPackingList(row.original, e.currentTarget)}
            >
                <i className="bi bi-printer" />
            </button>
        ),
    },
    {
        Header: "Editar",
        accessor: "edit",
        Cell: ({ row }) => (
            <button
                type="button"
                className="btn btn-warning btn-sm"
                title="Editar"
                onClick={() => onOpenEdit(row.original)}
            >
                <i className="bi bi-pencil-square" />
            </button>
        ),
    },
    {
        Header: "Eliminar",
        accessor: "delete",
        Cell: ({ row }) => (
            <button
                type="button"
                className="btn btn-danger btn-sm"
                title="Eliminar"
                onClick={(e) => onDelete(row.original, e.currentTarget)}
            >
                <i className="bi bi-trash" />
            </button>
        ),
    },
];

export default InvoicesDetailsColumns;
