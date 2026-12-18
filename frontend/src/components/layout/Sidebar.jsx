import { NavLink } from "react-router-dom";
import "./Layout.css";

const Sidebar = () => {
  const navigation = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "▦",
    },
    {
      label: "Projects",
      path: "/projects",
      icon: "◫",
    },
    {
      label: "Tasks",
      path: "/tasks",
      icon: "✓",
    },
    {
      label: "Team",
      path: "/team",
      icon: "♙",
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">T</div>

        <div className="brand-text">
          <h2>TaskFlow</h2>
          <span>Project Management</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <span className="nav-section-title">
            WORKSPACE
          </span>

          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        <div className="nav-section account-section">
          <span className="nav-section-title">
            ACCOUNT
          </span>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="nav-icon">⚙</span>
            <span>Settings</span>
          </NavLink>
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="help-card">
          <div className="help-icon">?</div>

          <div>
            <strong>Need help?</strong>

            <span>
              Check your workspace settings
            </span>
          </div>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/login";
          }}
        >
          <span>↪</span>
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;