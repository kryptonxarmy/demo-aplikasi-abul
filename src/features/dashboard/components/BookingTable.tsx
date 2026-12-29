import type { BookingDashboardRecord } from "../types/dashboard";

interface BookingTableProps {
  records: BookingDashboardRecord[];
  title: string;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function BookingTable({ records, title }: BookingTableProps) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <span>Booking records</span>
          <h2>{title}</h2>
        </div>
        <strong>{records.length} data</strong>
      </div>

      {records.length === 0 ? (
        <p className="admin-empty">Belum ada booking pada kategori ini.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Acara</th>
                <th>Kontak</th>
                <th>DP</th>
                <th>Status</th>
                <th>Bukti</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td>
                    <strong>{record.customerName}</strong>
                    <small>{record.id.slice(-8).toUpperCase()}</small>
                  </td>
                  <td>
                    <strong>{formatDate(record.eventDate)}</strong>
                    <small>{record.details.packageName || record.serviceType}</small>
                  </td>
                  <td>
                    <strong>{record.phone}</strong>
                    <small>{record.details.instagram || "-"}</small>
                  </td>
                  <td>
                    <strong>Rp {record.details.downPayment || "0"}</strong>
                  </td>
                  <td>
                    <span className="admin-status">{record.status}</span>
                  </td>
                  <td>
                    {record.proofName ? (
                      <a
                        href={`/api/admin/proofs/${record.id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Lihat bukti
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
