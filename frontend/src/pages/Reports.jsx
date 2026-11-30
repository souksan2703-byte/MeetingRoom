
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FileBarChart,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  DoorOpen,
  Users
} from "lucide-react";
import api from "../services/api";
import "./Reports.css";

function Reports() {
  const { i18n } = useTranslation();
  const language = i18n.language;

  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ດຶງຂໍ້ມູນການຈອງ ແລະ ຫ້ອງປະຊຸມ
  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingResponse, roomResponse] = await Promise.all([
        api.get("/bookings"),
        api.get("/rooms")
      ]);

      if (bookingResponse.data.success) {
        setBookings(
          Array.isArray(bookingResponse.data.data)
            ? bookingResponse.data.data
            : []
        );
      }

      if (roomResponse.data.success) {
        setRooms(
          Array.isArray(roomResponse.data.data)
            ? roomResponse.data.data
            : []
        );
      }
    } catch (err) {
      console.error("Reports error:", err);

      setError(
        err.response?.data?.message ||
          (language === "lo"
            ? "ບໍ່ສາມາດດຶງຂໍ້ມູນລາຍງານໄດ້"
            : "Unable to load report data")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;
  const approvedBookings = bookings.filter(
    (booking) => booking.status === "Approved"
  ).length;
  const rejectedBookings = bookings.filter(
    (booking) => booking.status === "Rejected"
  ).length;

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <h1>
            {language === "lo" ? "ລາຍງານ" : "Reports"}
          </h1>
          <p>
            {language === "lo"
              ? "ສະຫຼຸບ ແລະ ຕິດຕາມສະຖິຕິການຈອງຫ້ອງປະຊຸມ"
              : "Meeting room booking statistics and reports"}
          </p>
        </div>

        <button
          className="reports-refresh"
          onClick={fetchReportData}
          disabled={loading}
        >
          <RefreshCw size={18} />
          {language === "lo" ? "ໂຫຼດຂໍ້ມູນໃໝ່" : "Refresh"}
        </button>
      </div>

      {loading ? (
        <div className="reports-message">
          {language === "lo" ? "ກຳລັງໂຫຼດ..." : "Loading..."}
        </div>
      ) : error ? (
        <div className="reports-message reports-error">{error}</div>
      ) : (
        <>
          <div className="reports-summary">
            <div className="report-card">
              <FileBarChart size={24} />
              <div>
                <span>
                  {language === "lo" ? "ການຈອງທັງໝົດ" : "Total Bookings"}
                </span>
                <strong>{totalBookings}</strong>
              </div>
            </div>

            <div className="report-card">
              <Clock size={24} />
              <div>
                <span>
                  {language === "lo" ? "ລໍຖ້າອະນຸມັດ" : "Pending"}
                </span>
                <strong>{pendingBookings}</strong>
              </div>
            </div>

            <div className="report-card">
              <CheckCircle size={24} />
              <div>
                <span>
                  {language === "lo" ? "ອະນຸມັດແລ້ວ" : "Approved"}
                </span>
                <strong>{approvedBookings}</strong>
              </div>
            </div>

            <div className="report-card">
              <XCircle size={24} />
              <div>
                <span>
                  {language === "lo" ? "ຖືກປະຕິເສດ" : "Rejected"}
                </span>
                <strong>{rejectedBookings}</strong>
              </div>
            </div>
          </div>

          <div className="reports-overview">
            <div className="reports-overview-card">
              <div className="reports-overview-icon">
                <DoorOpen size={22} />
              </div>
              <div>
                <span>
                  {language === "lo" ? "ຫ້ອງປະຊຸມທັງໝົດ" : "Total Rooms"}
                </span>
                <strong>{rooms.length}</strong>
              </div>
            </div>

            <div className="reports-overview-card">
              <div className="reports-overview-icon">
                <Users size={22} />
              </div>
              <div>
                <span>
                  {language === "lo"
                    ? "ຜູ້ເຂົ້າຮ່ວມທັງໝົດ"
                    : "Total Attendees"}
                </span>
                <strong>
                  {bookings.reduce(
                    (total, booking) => total + Number(booking.attendees || 0),
                    0
                  )}
                </strong>
              </div>
            </div>
          </div>

          <div className="reports-section">
            <div className="reports-section-heading">
              <h2>
                {language === "lo"
                  ? "ລາຍລະອຽດການຈອງ"
                  : "Booking Overview"}
              </h2>
              <span>
                {bookings.length}{" "}
                {language === "lo" ? "ລາຍການ" : "records"}
              </span>
            </div>

            <div className="reports-table-container">
              {bookings.length === 0 ? (
                <div className="reports-message">
                  {language === "lo"
                    ? "ບໍ່ມີຂໍ້ມູນການຈອງ"
                    : "No booking data"}
                </div>
              ) : (
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>{language === "lo" ? "ຫົວຂໍ້ປະຊຸມ" : "Meeting Title"}</th>
                      <th>{language === "lo" ? "ຫ້ອງປະຊຸມ" : "Room"}</th>
                      <th>{language === "lo" ? "ຜູ້ຈອງ" : "Booker"}</th>
                      <th>{language === "lo" ? "ພະແນກ" : "Department"}</th>
                      <th>{language === "lo" ? "ວັນທີ" : "Date"}</th>
                      <th>{language === "lo" ? "ເວລາ" : "Time"}</th>
                      <th>{language === "lo" ? "ຜູ້ເຂົ້າຮ່ວມ" : "Attendees"}</th>
                      <th>{language === "lo" ? "ສະຖານະ" : "Status"}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.booking_id}>
                        <td>{booking.meeting_title || "-"}</td>
                        <td>{booking.room_name || "-"}</td>
                        <td>{booking.booker_name || booking.full_name || "-"}</td>
                        <td>{booking.department || "-"}</td>
                        <td>
                          {booking.booking_date
                            ? String(booking.booking_date).slice(0, 10)
                            : "-"}
                        </td>
                        <td>
                          {String(booking.start_time || "").slice(0, 5)}
                          {" - "}
                          {String(booking.end_time || "").slice(0, 5)}
                        </td>
                        <td>{booking.attendees || 0}</td>
                        <td>
                          <span
                            className={`report-status ${String(
                              booking.status
                            ).toLowerCase()}`}
                          >
                            {booking.status === "Pending"
                              ? language === "lo" ? "ລໍຖ້າອະນຸມັດ" : "Pending"
                              : booking.status === "Approved"
                              ? language === "lo" ? "ອະນຸມັດແລ້ວ" : "Approved"
                              : booking.status === "Rejected"
                              ? language === "lo" ? "ຖືກປະຕິເສດ" : "Rejected"
                              : booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
