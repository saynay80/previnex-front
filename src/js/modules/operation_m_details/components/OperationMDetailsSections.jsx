import { useState } from 'react';
import apiService from '@/services/apiService';
import Button from "@/components/shared/Button";
import SweetAlertNotification from '@/components/sweet/SweetAlertNotification';
import ReactDOM from 'react-dom/client';

const Field = ({ label, value, emptySymbol = "—" }) => {
  const v = String(value ?? "").trim();
  return (
    <div className="d-flex flex-column">
      <span className="text-muted" style={{ fontSize: 11 }}>
        {label}
      </span>
      <span className="fw-semibold" style={{ fontSize: 13 }}>
        {v || emptySymbol}
      </span>
    </div>
  );
};

const SectionCard = ({ title, code, count, children, icon = "bi-folder", labels }) => (
  <div className="card border-0 shadow-sm rounded-4 mb-3">
    <div className="card-body p-3">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center bg-dark bg-opacity-10"
            style={{ width: 34, height: 34 }}
          >
            <i className={`bi ${icon} text-dark`}></i>
          </div>
          <div className="d-flex flex-column">
            <span className="fw-bold">{title}</span>
            <span className="text-muted" style={{ fontSize: 11 }}>
              {code}
            </span>
          </div>
        </div>
        {count !== undefined && (
          <span className="badge bg-dark">
            {count} {count === 1 ? labels?.labels?.record : labels?.labels?.records}
          </span>
        )}
      </div>
      {children}
    </div>
  </div>
);

export const OperationM500Section = ({ data, labels, emptySymbol }) => {
  if (!data) {
    return (
      <SectionCard
        title={labels?.sections?.operation_500}
        code="500-501"
        count={0}
        icon="bi-file-earmark-text"
        labels={labels}
      >
        <div className="text-muted">{labels?.messages?.no_data}</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title={labels?.sections?.operation_500}
      code="500-501"
      count={1}
      icon="bi-file-earmark-text"
      labels={labels}
    >
      <div className="row g-3">
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.pedimento} value={data.pedimento_number} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.version} value={data.version} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.patent} value={data.patent} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field
            label={labels?.labels?.customs_clearance_office}
            value={data.customs_clearance_office?.name || data.customs_clearance_office?.code}
            emptySymbol={emptySymbol}
          />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field
            label={labels?.labels?.customs_entry_exit_office}
            value={data.customs_entry_exit_office?.name || data.customs_entry_exit_office?.code}
            emptySymbol={emptySymbol}
          />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.operation_type_code} value={data.operation_type_code} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.pedimento_type_code} value={data.pedimento_type_code} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.exchange_rate} value={data.exchange_rate} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.insurance_amount} value={data.insurance_amount} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.freight_amount} value={data.freight_amount} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.packing_amount} value={data.packing_amount} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.other_incremental_amount} value={data.other_incremental_amount} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.gross_weight} value={data.gross_weight} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.reference_number} value={data.reference_number} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.reference_original} value={data.reference_original} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.cfdi_issuer_tax_id} value={data.cfdi_issuer_tax_id} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.customer} value={data.customer?.name} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.supplier} value={data.supplier?.description} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.country} value={data.country?.name} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-3">
          <Field label={labels?.labels?.traffic_type} value={data.traffic_type?.name} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <Field
            label={labels?.labels?.customs_agent}
            value={data.customs_agent?.name ? `${data.customs_agent.name} ${data.customs_agent.last_name || ''}`.trim() : emptySymbol}
            emptySymbol={emptySymbol}
          />
        </div>
      </div>
    </SectionCard>
  );
};

export const CommercialTermsM505Section = ({ data, labels, emptySymbol }) => {
  if (!data) {
    return (
      <SectionCard
        title={labels?.sections?.commercial_terms_505}
        code="505"
        count={0}
        icon="bi-file-text"
        labels={labels}
      >
        <div className="text-muted">{labels?.messages?.no_data}</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title={labels?.sections?.commercial_terms_505}
      code="505"
      count={1}
      icon="bi-file-text"
      labels={labels}
    >
      <div className="row g-3">
        <div className="col-12 col-md-6 col-lg-4">
          <Field label={labels?.labels?.invoice_date} value={data.invoice_date} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <Field label={labels?.labels?.cove_number} value={data.cove_number} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <Field label={labels?.labels?.incoterm} value={data.incoterm?.code || data.incoterm?.name} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <Field label={labels?.labels?.currency} value={data.currency?.code || data.currency?.name} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <Field label={labels?.labels?.total_value_usd} value={data.total_value_usd} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <Field label={labels?.labels?.total_value_currency} value={data.total_value_currency} emptySymbol={emptySymbol} />
        </div>
        <div className="col-12">
          <div className="border-top pt-3 mt-2">
            <span className="fw-semibold d-block mb-2">{labels?.labels?.supplier_info}</span>
            <div className="row g-3">
              <div className="col-12 col-md-6 col-lg-4">
                <Field label={labels?.labels?.supplier_external_code} value={data.supplier_external_code} emptySymbol={emptySymbol} />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <Field label={labels?.labels?.supplier_name} value={data.supplier_name} emptySymbol={emptySymbol} />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <Field label={labels?.labels?.supplier_street} value={data.supplier_street} emptySymbol={emptySymbol} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
};

export const DatesM506Section = ({ data, labels, emptySymbol }) => {
  if (!data || data.length === 0) {
    return (
      <SectionCard
        title={labels?.sections?.dates_506}
        code="506"
        count={0}
        icon="bi-calendar3"
        labels={labels}
      >
        <div className="text-muted">{labels?.messages?.no_data}</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title={labels?.sections?.dates_506}
      code="506"
      count={data.length}
      icon="bi-calendar3"
      labels={labels}
    >
      <div className="d-flex flex-column gap-2">
        {data.map((item, idx) => (
          <div key={`date-${idx}`} className="rounded-4 border bg-light p-3">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Field label={labels?.labels?.date_type_code} value={item.date_type_code} emptySymbol={emptySymbol} />
              </div>
              <div className="col-12 col-md-6">
                <Field label={labels?.labels?.operation_date} value={item.operation_date} emptySymbol={emptySymbol} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

export const IdentifiersM507Section = ({ data, labels, emptySymbol, rfc }) => {
  const [downloadingId, setDownloadingId] = useState(null);

  if (!data || data.length === 0) {
    return (
      <SectionCard
        title={labels?.sections?.identifiers_507}
        code="507"
        count={0}
        icon="bi-upc-scan"
        labels={labels}
      >
        <div className="text-muted">{labels?.messages?.no_data}</div>
      </SectionCard>
    );
  }

  const downloadAcknowledgement = async (item) => {
    // const tipo = {
    //   ED: 'edocument',
    // };

    // if (!tipo[item.identifier_key]) {
    //   const alertContainer = document.createElement("div");
    //   document.body.appendChild(alertContainer);
    //   const root = ReactDOM.createRoot(alertContainer);
    //   root.render(<SweetAlertNotification type="error" title="Error" message="No es edocument" />);

    //   return () => {
    //     root.unmount();
    //     alertContainer.remove();
    //   };
    // }

    const tipoPersona = rfc.length === 12 ? 1 : 2

    const payload = {
      idEdocument: item.identifier_value,
      rfcSolicitante: rfc,
      tipoPersona,
      tipo: 'edocument',
    };

    const endpoint = '/vucem/acuses/descargar';

    try {
      setDownloadingId(item.identifier_value);

      const res = await apiService.postBlob(endpoint, payload, {
        accept: 'application/pdf, application/xml, text/xml',
      });

      if (res?.expired) {
        const alertContainer = document.createElement('div');
        document.body.appendChild(alertContainer);
        const root = ReactDOM.createRoot(alertContainer);
        root.render(
          <SweetAlertNotification type="error" title="Error" message="Tu sesión expiró. Vuelve a iniciar sesión." />
        );

        return () => {
          root.unmount();
          alertContainer.remove();
        };
      }

      if (!res?.ok) {
        const alertContainer = document.createElement('div');
        document.body.appendChild(alertContainer);
        const root = ReactDOM.createRoot(alertContainer);
        root.render(<SweetAlertNotification type="error" title="Error" message="No se pudo descargar el acuse" />);

        return () => {
          root.unmount();
          alertContainer.remove();
        };
      }

      const cd = res.headers?.['content-disposition'] || res.headers?.['Content-Disposition'];
      let filename = `${payload.idEdocument}_acuse`;

      if (cd) {
        const match = cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
        if (match?.[1]) filename = decodeURIComponent(match[1]);
      } else {
        const ct = res.headers?.['content-type'] || '';
        if (ct.includes('xml')) filename += '.xml';
        else filename += '.pdf';
      }

      const blobUrl = window.URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      console.error(e);
      const alertContainer = document.createElement('div');
      document.body.appendChild(alertContainer);
      const root = ReactDOM.createRoot(alertContainer);
      root.render(<SweetAlertNotification type="error" title="Error" message="Error al descargar el acuse" />);

      return () => {
        root.unmount();
        alertContainer.remove();
      };
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <SectionCard
      title={labels?.sections?.identifiers_507}
      code="507"
      count={data.length}
      icon="bi-upc-scan"
      labels={labels}>
      <div className="table-responsive">
        <table className="table table-sm table-hover mb-0" style={{ fontSize: 13 }}>
          <thead className="table-light">
            <tr>
              <th>{labels?.labels?.number}</th>
              <th>{labels?.labels?.identifier_key}</th>
              <th>{labels?.labels?.identifier_value}</th>
              <th>{labels?.labels?.complement_1}</th>
              <th>{labels?.labels?.complement_2}</th>
              <th>{labels?.labels?.complement_3}</th>
              <th>Acuse</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr key={`identifier-${idx}`}>
                <td>
                  <span className="badge bg-dark">{idx + 1}</span>
                </td>
                <td className="fw-semibold">{item.identifier_key || emptySymbol}</td>
                <td>{item.identifier_value || emptySymbol}</td>
                <td>{item.complement_1 || emptySymbol}</td>
                <td>{item.complement_2 || emptySymbol}</td>
                <td>{item.complement_3 || emptySymbol}</td>
                <td>
                  <Button
                    label={downloadingId === item.identifier_value ? 'Descargando...' : 'Descargar'}
                    disabled={downloadingId === item.identifier_value}
                    onClick={() => downloadAcknowledgement(item)}
                    icon={
                      downloadingId === item.identifier_value ? (
                        <i className="bi bi-arrow-repeat"></i>
                      ) : (
                        <i className="bi bi-cloud-arrow-down"></i>
                      )
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
};

export const CustomsAccountsM508Section = ({ data, labels, emptySymbol }) => {
  if (!data || data.length === 0) {
    return (
      <SectionCard
        title={labels?.sections?.customs_accounts_508}
        code="508"
        count={0}
        icon="bi-bank"
        labels={labels}
      >
        <div className="text-muted">{labels?.messages?.no_data}</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title={labels?.sections?.customs_accounts_508}
      code="508"
      count={data.length}
      icon="bi-bank"
      labels={labels}
    >
      <div className="d-flex flex-column gap-2">
        {data.map((item, idx) => (
          <div key={`account-${idx}`} className="rounded-4 border bg-light p-3">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge bg-dark">{labels?.labels?.number} {idx + 1}</span>
            </div>
            <div className="row g-3">
              <div className="col-12 col-md-6 col-lg-4">
                <Field label={labels?.labels?.issuing_institution_code} value={item.issuing_institution_code} emptySymbol={emptySymbol} />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <Field label={labels?.labels?.contract_number} value={item.contract_number} emptySymbol={emptySymbol} />
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <Field label={labels?.labels?.certificate_folio} value={item.certificate_folio} emptySymbol={emptySymbol} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

export const ContributionsM509Section = ({ data, labels, emptySymbol }) => {
  if (!data || data.length === 0) {
    return (
      <SectionCard
        title={labels?.sections?.contributions_509}
        code="509"
        count={0}
        icon="bi-cash-coin"
        labels={labels}
      >
        <div className="text-muted">{labels?.messages?.no_data}</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title={labels?.sections?.contributions_509}
      code="509"
      count={data.length}
      icon="bi-cash-coin"
      labels={labels}
    >
      <div className="table-responsive">
        <table className="table table-sm table-hover mb-0" style={{ fontSize: 13 }}>
          <thead className="table-light">
            <tr>
              <th>{labels?.labels?.number}</th>
              <th>{labels?.labels?.contribution_code}</th>
              <th>{labels?.labels?.contribution_amount}</th>
              <th>{labels?.labels?.payment_method_code}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr key={`contribution-${idx}`}>
                <td><span className="badge bg-dark">{idx + 1}</span></td>
                <td className="fw-semibold">{item.contribution_code || emptySymbol}</td>
                <td>{item.contribution_amount || emptySymbol}</td>
                <td>{item.payment_method_code || emptySymbol}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
};

export const ContributionBasesM510Section = ({ data, labels, emptySymbol }) => {
  if (!data || data.length === 0) {
    return (
      <SectionCard
        title={labels?.sections?.contribution_bases_510}
        code="510"
        count={0}
        icon="bi-calculator"
        labels={labels}
      >
        <div className="text-muted">{labels?.messages?.no_data}</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title={labels?.sections?.contribution_bases_510}
      code="510"
      count={data.length}
      icon="bi-calculator"
      labels={labels}
    >
      <div className="table-responsive">
        <table className="table table-sm table-hover mb-0" style={{ fontSize: 13 }}>
          <thead className="table-light">
            <tr>
              <th>{labels?.labels?.number}</th>
              <th>{labels?.labels?.contribution_code}</th>
              <th>{labels?.labels?.contribution_rate}</th>
              <th>{labels?.labels?.rate_type_code}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr key={`base-${idx}`}>
                <td><span className="badge bg-dark">{idx + 1}</span></td>
                <td className="fw-semibold">{item.contribution_code || emptySymbol}</td>
                <td>{item.contribution_rate || emptySymbol}</td>
                <td>{item.rate_type_code || emptySymbol}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
};