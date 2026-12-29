import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getNotifications,
  markNotificationRead,
} from "../../services/notificationService";
import "./Layout.css";

const Navbar = () => {
  const [search, setSearch] = useState("");
  const [user, setUser] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const { user: authUser } = useAuth();

  const location = useLocation();

  useEffect(() => {
    try {
      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      setUser(storedUser);
    } catch {
      setUser({});
    }
  }, [location]);

  const loadNotifications = useCallback(async () => {
    try {
      setNotificationLoading(true);
      setNotificationError("");

      const response = await getNotifications();
      setNotifications(response.notifications || []);
    } catch (error) {
      setNotificationError(
        error.response?.data?.message ||
        "Failed to load notifications"
      );
    } finally {
      setNotificationLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authUser) {
      setNotifications([]);
      return;
    }

    loadNotifications();
  }, [authUser, loadNotifications]);

  useEffect(() => {
    if (authUser && notificationOpen) {
      loadNotifications();
    }
  }, [notificationOpen, authUser, loadNotifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const handleMarkRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (error) {
      setNotificationError(
        error.response?.data?.message ||
        "Failed to update notification"
      );
    }
  };

  const userName = user?.name || "User";

  const initial = userName
    .charAt(0)
    .toUpperCase();

  return (
    <header className="navbar">
      <div className="mobile-brand">
        <div className="brand-logo">T</div>

        <strong>TaskFlow</strong>
      </div>

      <div className="search-container">
        <div className="search-input-wrapper">
          <span className="search-icon">⌕</span>

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search projects, tasks..."
          />

          <span className="search-shortcut">
            Ctrl K
          </span>
        </div>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className="notification-button"
          aria-label="Notifications"
          onClick={() =>
            setNotificationOpen((open) => !open)
          }
        >
          ♢
          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount}
            </span>
          )}
        </button>

        {notificationOpen && (
          <div className="notification-panel">
            <strong>Notifications</strong>

            {notificationLoading ? (
              <p>Loading notifications...</p>
            ) : notificationError ? (
              <p className="notification-error">
                {notificationError}
              </p>
            ) : notifications.length === 0 ? (
              <p>No notifications yet.</p>
            ) : (
              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification._id}
                  className={`notification-item ${
                    notification.isRead ? "read" : ""
                  }`}
                  onClick={() =>
                    handleMarkRead(notification._id)
                  }
                  disabled={notification.isRead}
                >
                  <span>{notification.message}</span>
                  <small>
                    {new Date(
                      notification.createdAt
                    ).toLocaleString()}
                  </small>
                </button>
              ))
            )}
          </div>
        )}

        <div className="profile">
          <div className="profile-avatar">
            {initial}
          </div>

          <div className="profile-details">
            <strong>{userName}</strong>

            <span>
              {user?.role || "Member"}
            </span>
          </div>

          <span className="profile-arrow">
            ▾
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;