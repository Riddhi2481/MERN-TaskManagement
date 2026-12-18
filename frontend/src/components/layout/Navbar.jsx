import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./Layout.css";

const Navbar = () => {
  const [search, setSearch] = useState("");
  const [user, setUser] = useState({});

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
        >
          ♢
          <span className="notification-badge"></span>
        </button>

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