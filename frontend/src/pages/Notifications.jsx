
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Bell,
  CheckCheck,
  CalendarDays,
  RefreshCw,
  Inbox
} from "lucide-react";
import api from "../services/api";
import "./Notifications.css";

function Notifications() {
  const { i18n } = useTranslation();
  const isLao = i18n.language === "lo";

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ດຶງຂໍ້ມູນແຈ້ງເຕືອນ
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const [notificationRes, countRes] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread-count")
      ]);

      if (notificationRes.data.success) {
        setNotifications(notificationRes.data.data || []);
      }

      if (countRes.data.success) {
        setUnreadCount(countRes.data.data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Load notifications error:", err);
      setError(
        isLao
          ? "ບໍ່ສາມາດໂຫຼດຂໍ້ມູນແຈ້ງເຕືອນໄດ້"
          : "Unable to load notifications"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // ໝາຍວ່າອ່ານແລ້ວ
  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await api.put(
        `/notifications/${notificationId}/read`
      );

      if (response.data.success) {
        setNotifications((previous) =>
          previous.map((item) =>
            item.notification_id === notificationId
              ? { ...item, is_read: true }
              : item
          )
        );

        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (err) {
      console.error("Mark as read error:", err);
      setError(
        isLao
          ? "ບໍ່ສາມາດໝາຍວ່າອ່ານແລ້ວໄດ້"
          : "Unable to mark notification as read"
      );
    }
  };

  // ຈັດຮູບແບບວັນທີ
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString(
      isLao ? "lo-LA" : "en-GB",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }
    );
  };

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div>
          <h1>
            <Bell size={26} />
            {isLao ? "ການແຈ້ງເຕືອນ" : "Notifications"}
          </h1>

          <p>
            {isLao
              ? "ລາຍການແຈ້ງເຕືອນກ່ຽວກັບການຈອງຫ້ອງປະຊຸມ"
              : "Your meeting room booking notifications"}
          </p>
        </div>

        <button
          type="button"
          className="notifications-refresh"
          onClick={fetchNotifications}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {isLao ? "ໂຫຼດໃໝ່" : "Refresh"}
        </button>
      </div>

      <div className="notifications-summary">
        <div className="notifications-summary-icon">
          <Bell size={23} />
        </div>

        <div>
          <span>
            {isLao ? "ຍັງບໍ່ອ່ານ" : "Unread notifications"}
          </span>
          <strong>{unreadCount}</strong>
        </div>
      </div>

      {error && (
        <div className="notifications-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="notifications-empty">
          <RefreshCw className="notifications-spinner" size={28} />
          <p>{isLao ? "ກຳລັງໂຫຼດ..." : "Loading..."}</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="notifications-empty">
          <Inbox size={42} />
          <h3>
            {isLao ? "ບໍ່ມີການແຈ້ງເຕືອນ" : "No notifications"}
          </h3>
          <p>
            {isLao
              ? "ທ່ານຍັງບໍ່ມີລາຍການແຈ້ງເຕືອນ"
              : "You have no notifications yet"}
          </p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((item) => (
            <div
              key={item.notification_id}
              className={`notification-card ${
                item.is_read ? "read" : "unread"
              }`}
            >
              <div className="notification-icon">
                <Bell size={21} />
              </div>

              <div className="notification-content">
                <div className="notification-title-row">
                  <h3>{item.title}</h3>

                  {!item.is_read && (
                    <span className="notification-new">
                      {isLao ? "ໃໝ່" : "New"}
                    </span>
                  )}
                </div>

                <p>{item.message}</p>

                <div className="notification-meta">
                  <span>
                    <CalendarDays size={14} />
                    {formatDate(item.created_at)}
                  </span>

                  {item.booking_id && (
                    <span>
                      Booking #{item.booking_id}
                    </span>
                  )}
                </div>
              </div>

              {!item.is_read && (
                <button
                  type="button"
                  className="notification-read-btn"
                  onClick={() =>
                    handleMarkAsRead(item.notification_id)
                  }
                  title={isLao ? "ໝາຍວ່າອ່ານແລ້ວ" : "Mark as read"}
                >
                  <CheckCheck size={18} />
                  <span>
                    {isLao ? "ອ່ານແລ້ວ" : "Mark as read"}
                  </span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
