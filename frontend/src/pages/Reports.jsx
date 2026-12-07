import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FileBarChart,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  DoorOpen,
  Users,
  Search,
  Filter,
  RotateCcw,
} from "lucide-react";
import api from "../services/api";
import "./Reports.css";
import * as XLSX from "xlsx";

function Reports() {
  const { i18n } = useTranslation();
  const language = i18n.language;
  const isLao = language === "lo";

  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  // ຕົວກອງລາຍງານ
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  // ດຶງຂໍ້ມູນການຈອງ ແລະ ຫ້ອງປະຊຸມ
  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingResponse, roomResponse] = await Promise.all([
        api.get("/bookings"),
        api.get("/rooms"),
      ]);

      if (bookingResponse.data.success) {
        setBookings(
          Array.isArray(bookingResponse.data.data)
            ? bookingResponse.data.data
            : [],
        );
      }

      if (roomResponse.data.success) {
        setRooms(
          Array.isArray(roomResponse.data.data) ? roomResponse.data.data : [],
        );
      }
    } catch (err) {
      console.error("Reports error:", err);

      setError(
        err.response?.data?.message ||
          (isLao ? "ບໍ່ສາມາດດຶງຂໍ້ມູນລາຍງານໄດ້" : "Unable to load report data"),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  // ກອງຂໍ້ມູນຕາມເງື່ອນໄຂ
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const bookingDate = String(booking.booking_date || "").slice(0, 10);

      const matchStartDate = !startDate || bookingDate >= startDate;

      const matchEndDate = !endDate || bookingDate <= endDate;

      const matchRoom =
        selectedRoom === "All" || String(booking.room_id) === selectedRoom;

      const matchStatus =
        selectedStatus === "All" || booking.status === selectedStatus;

      return matchStartDate && matchEndDate && matchRoom && matchStatus;
    });
  }, [bookings, startDate, endDate, selectedRoom, selectedStatus]);

  // ຄຳນວນສະຖິຕິຈາກຂໍ້ມູນທີ່ກອງແລ້ວ
  const totalBookings = filteredBookings.length;

  const pendingBookings = filteredBookings.filter(
    (booking) => booking.status === "Pending",
  ).length;

  const approvedBookings = filteredBookings.filter(
    (booking) => booking.status === "Approved",
  ).length;

  const rejectedBookings = filteredBookings.filter(
    (booking) => booking.status === "Rejected",
  ).length;

  const totalAttendees = filteredBookings.reduce(
    (total, booking) => total + Number(booking.attendees || 0),
    0,
  );

  // ລ້າງຕົວກອງທັງໝົດ
  const resetFilters = () => {
    setStartDate("");
    setEndDate("");
    setSelectedRoom("All");
    setSelectedStatus("All");
  };

  // ຈັດຮູບແບບເວລາໃຫ້ເປັນ HH:mm
  const formatExcelTime = (time) => {
    if (!time) return "-";

    // ກໍລະນີເປັນ Date object
    if (time instanceof Date) {
      return `${String(time.getUTCHours()).padStart(2, "0")}:${String(
        time.getUTCMinutes(),
      ).padStart(2, "0")}`;
    }

    const value = String(time).trim();

    // ກໍລະນີເປັນ ISO Date String
    const isoMatch = value.match(/T(\d{2}):(\d{2})/);

    if (isoMatch) {
      return `${isoMatch[1]}:${isoMatch[2]}`;
    }

    // ກໍລະນີເປັນ HH:mm:ss ຫຼື HH:mm
    const timeMatch = value.match(/(\d{1,2}):(\d{2})/);

    if (timeMatch) {
      return `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`;
    }

    return "-";
  };

  // ສົ່ງອອກລາຍງານເປັນ PDF
  const exportToPDF = () => {
    window.print();
  };

  // ສົ່ງອອກລາຍງານເປັນ Excel
  const exportToExcel = () => {
    const reportData = filteredBookings.map((booking, index) => ({
      [isLao ? "ລຳດັບ" : "No."]: index + 1,
      [isLao ? "ຫົວຂໍ້ປະຊຸມ" : "Meeting Title"]: booking.meeting_title || "-",
      [isLao ? "ຫ້ອງປະຊຸມ" : "Room"]: booking.room_name || "-",
      [isLao ? "ຜູ້ຈອງ" : "Booker"]:
        booking.booker_name || booking.full_name || "-",
      [isLao ? "ພະແນກ" : "Department"]: booking.department || "-",
      [isLao ? "ວັນທີ" : "Date"]: booking.booking_date
        ? String(booking.booking_date).slice(0, 10)
        : "-",
      [isLao ? "ເວລາເລີ່ມ" : "Start Time"]: formatExcelTime(booking.start_time),
      [isLao ? "ເວລາສິ້ນສຸດ" : "End Time"]: formatExcelTime(booking.end_time),
      [isLao ? "ຜູ້ເຂົ້າຮ່ວມ" : "Attendees"]: Number(booking.attendees || 0),
      [isLao ? "ສະຖານະ" : "Status"]: booking.status || "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      isLao ? "ລາຍງານການຈອງ" : "Booking Report",
    );

    worksheet["!cols"] = [
      { wch: 8 },
      { wch: 28 },
      { wch: 20 },
      { wch: 22 },
      { wch: 18 },
      { wch: 15 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
      { wch: 16 },
    ];

    XLSX.writeFile(
      workbook,
      `Meeting_Room_Report_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  // ສົ່ງອອກລາຍງານເປັນ CSV
  const exportToCSV = () => {
    const headers = [
      isLao ? "ລຳດັບ" : "No.",
      isLao ? "ຫົວຂໍ້ປະຊຸມ" : "Meeting Title",
      isLao ? "ຫ້ອງປະຊຸມ" : "Room",
      isLao ? "ຜູ້ຈອງ" : "Booker",
      isLao ? "ພະແນກ" : "Department",
      isLao ? "ວັນທີ" : "Date",
      isLao ? "ເວລາເລີ່ມ" : "Start Time",
      isLao ? "ເວລາສິ້ນສຸດ" : "End Time",
      isLao ? "ຜູ້ເຂົ້າຮ່ວມ" : "Attendees",
      isLao ? "ສະຖານະ" : "Status",
    ];

    const escapeCSV = (value) => {
      const text = String(value ?? "-");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = filteredBookings.map((booking, index) => [
      index + 1,
      booking.meeting_title || "-",
      booking.room_name || "-",
      booking.booker_name || booking.full_name || "-",
      booking.department || "-",
      booking.booking_date
        ? `'${String(booking.booking_date).slice(0, 10)}`
        : "-",
      formatExcelTime(booking.start_time),
      formatExcelTime(booking.end_time),
      Number(booking.attendees || 0),
      booking.status || "-",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    // ເພີ່ມ UTF-8 BOM ເພື່ອຮອງຮັບພາສາລາວໃນ Excel
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Meeting_Room_Report_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <h1>{isLao ? "ລາຍງານ" : "Reports"}</h1>
          <p>
            {isLao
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
          {isLao ? "ໂຫຼດຂໍ້ມູນໃໝ່" : "Refresh"}
        </button>
      </div>

      {loading ? (
        <div className="reports-message">
          {isLao ? "ກຳລັງໂຫຼດ..." : "Loading..."}
        </div>
      ) : error ? (
        <div className="reports-message reports-error">{error}</div>
      ) : (
        <>
          {/* ສ່ວນຕົວກອງ */}
          <div className="reports-filter-section">
            <div className="reports-filter-heading">
              <div>
                <Filter size={20} />
                <h2>{isLao ? "ຕົວກອງລາຍງານ" : "Report Filters"}</h2>
              </div>

              <button
                type="button"
                className="reports-reset-button"
                onClick={resetFilters}
              >
                <RotateCcw size={16} />
                {isLao ? "ລ້າງຕົວກອງ" : "Reset Filters"}
              </button>
            </div>

            <div className="reports-filter-grid">
              <div className="reports-filter-group">
                <label>{isLao ? "ວັນທີເລີ່ມຕົ້ນ" : "Start Date"}</label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="reports-filter-group">
                <label>{isLao ? "ວັນທີສິ້ນສຸດ" : "End Date"}</label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              <div className="reports-filter-group">
                <label>{isLao ? "ຫ້ອງປະຊຸມ" : "Meeting Room"}</label>
                <select
                  value={selectedRoom}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                >
                  <option value="All">
                    {isLao ? "ທຸກຫ້ອງປະຊຸມ" : "All Rooms"}
                  </option>

                  {rooms.map((room) => (
                    <option key={room.room_id} value={String(room.room_id)}>
                      {room.room_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="reports-filter-group">
                <label>{isLao ? "ສະຖານະ" : "Status"}</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">
                    {isLao ? "ທຸກສະຖານະ" : "All Statuses"}
                  </option>
                  <option value="Pending">
                    {isLao ? "ລໍຖ້າອະນຸມັດ" : "Pending"}
                  </option>
                  <option value="Approved">
                    {isLao ? "ອະນຸມັດແລ້ວ" : "Approved"}
                  </option>
                  <option value="Rejected">
                    {isLao ? "ຖືກປະຕິເສດ" : "Rejected"}
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* ສະຫຼຸບສະຖິຕິ */}
          <div className="reports-summary">
            <div className="report-card">
              <FileBarChart size={24} />
              <div>
                <span>{isLao ? "ການຈອງທັງໝົດ" : "Total Bookings"}</span>
                <strong>{totalBookings}</strong>
              </div>
            </div>

            <div className="report-card">
              <Clock size={24} />
              <div>
                <span>{isLao ? "ລໍຖ້າອະນຸມັດ" : "Pending"}</span>
                <strong>{pendingBookings}</strong>
              </div>
            </div>

            <div className="report-card">
              <CheckCircle size={24} />
              <div>
                <span>{isLao ? "ອະນຸມັດແລ້ວ" : "Approved"}</span>
                <strong>{approvedBookings}</strong>
              </div>
            </div>

            <div className="report-card">
              <XCircle size={24} />
              <div>
                <span>{isLao ? "ຖືກປະຕິເສດ" : "Rejected"}</span>
                <strong>{rejectedBookings}</strong>
              </div>
            </div>
          </div>

          {/* ພາບລວມ */}
          <div className="reports-overview">
            <div className="reports-overview-card">
              <div className="reports-overview-icon">
                <DoorOpen size={22} />
              </div>
              <div>
                <span>{isLao ? "ຫ້ອງປະຊຸມທັງໝົດ" : "Total Rooms"}</span>
                <strong>{rooms.length}</strong>
              </div>
            </div>

            <div className="reports-overview-card">
              <div className="reports-overview-icon">
                <Users size={22} />
              </div>
              <div>
                <span>{isLao ? "ຜູ້ເຂົ້າຮ່ວມ" : "Total Attendees"}</span>
                <strong>{totalAttendees}</strong>
              </div>
            </div>
          </div>

          {/* ຕາຕະລາງລາຍງານ */}
          <div className="reports-section">
            <div className="reports-section-heading">
              <h2>{isLao ? "ລາຍລະອຽດການຈອງ" : "Booking Overview"}</h2>

              <div className="reports-export-actions">
                <span>
                  {filteredBookings.length} {isLao ? "ລາຍການ" : "records"}
                </span>

                <div className="reports-download-wrapper">
                  <button
                    type="button"
                    className="reports-export-button"
                    onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                    disabled={filteredBookings.length === 0}
                  >
                    <FileBarChart size={18} />
                    {isLao ? "ດາວໂຫຼດລາຍງານ" : "Download Report"}
                  </button>

                  {showDownloadMenu && (
                    <div className="reports-download-menu">
                      <button
                        type="button"
                        onClick={() => {
                          exportToExcel();
                          setShowDownloadMenu(false);
                        }}
                      >
                        <FileBarChart size={18} />
                        Excel (.xlsx)
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowDownloadMenu(false);
                          window.print();
                        }}
                      >
                        <FileBarChart size={18} />
                        PDF (.pdf)
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          exportToCSV();
                          setShowDownloadMenu(false);
                        }}
                      >
                        <FileBarChart size={18} />
                        CSV (.csv)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="reports-print-header">
              <h1>
                {isLao
                  ? "ລາຍງານການຈອງຫ້ອງປະຊຸມ"
                  : "Meeting Room Booking Report"}
              </h1>

              <p>
                {isLao ? "ວັນທີສ້າງລາຍງານ: " : "Report Date: "}
                {new Date().toLocaleDateString(isLao ? "lo-LA" : "en-GB")}
              </p>

              <p>
                {isLao ? "ຈຳນວນລາຍການ: " : "Total Records: "}
                {filteredBookings.length}
              </p>
            </div>

            <div className="reports-table-container">
              {filteredBookings.length === 0 ? (
                <div className="reports-message">
                  <Search size={22} />
                  <p>
                    {isLao
                      ? "ບໍ່ພົບຂໍ້ມູນຕາມເງື່ອນໄຂທີ່ເລືອກ"
                      : "No records match the selected filters"}
                  </p>
                </div>
              ) : (
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>{isLao ? "ຫົວຂໍ້ປະຊຸມ" : "Meeting Title"}</th>
                      <th>{isLao ? "ຫ້ອງປະຊຸມ" : "Room"}</th>
                      <th>{isLao ? "ຜູ້ຈອງ" : "Booker"}</th>
                      <th>{isLao ? "ພະແນກ" : "Department"}</th>
                      <th>{isLao ? "ວັນທີ" : "Date"}</th>
                      <th>{isLao ? "ເວລາ" : "Time"}</th>
                      <th>{isLao ? "ຜູ້ເຂົ້າຮ່ວມ" : "Attendees"}</th>
                      <th>{isLao ? "ສະຖານະ" : "Status"}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBookings.map((booking) => (
                      <tr key={booking.booking_id}>
                        <td>{booking.meeting_title || "-"}</td>
                        <td>{booking.room_name || "-"}</td>
                        <td>
                          {booking.booker_name || booking.full_name || "-"}
                        </td>
                        <td>{booking.department || "-"}</td>
                        <td>
                          {booking.booking_date
                            ? String(booking.booking_date).slice(0, 10)
                            : "-"}
                        </td>
                        <td>
                          {formatExcelTime(booking.start_time)}
                          {" - "}
                          {formatExcelTime(booking.end_time)}
                        </td>
                        <td>{booking.attendees || 0}</td>
                        <td>
                          <span
                            className={`report-status ${String(
                              booking.status,
                            ).toLowerCase()}`}
                          >
                            {booking.status === "Pending"
                              ? isLao
                                ? "ລໍຖ້າອະນຸມັດ"
                                : "Pending"
                              : booking.status === "Approved"
                                ? isLao
                                  ? "ອະນຸມັດແລ້ວ"
                                  : "Approved"
                                : booking.status === "Rejected"
                                  ? isLao
                                    ? "ຖືກປະຕິເສດ"
                                    : "Rejected"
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
