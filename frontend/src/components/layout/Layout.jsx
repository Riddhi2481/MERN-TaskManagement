import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

import "./Layout.css";

const Layout = () => {
  return (
    <div className="app-container">
      <Sidebar />

      <Navbar />

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;