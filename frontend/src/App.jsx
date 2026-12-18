import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BriefcaseMedical,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  KeyRound,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  ShieldCheck,
  UserRound,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { api, assetUrl, getToken, setToken } from "./api";
import { navigation } from "./config/navigation";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import RecordsPage from "./pages/RecordsPage";
import RecordModal from "./components/RecordModal";
import ChangePasswordModal from "./components/ChangePasswordModal";
import ProfileModal from "./components/ProfileModal";
import "./style.css";
import "./theme.css";
const getTimeGreeting = () =>
  new Date().getHours() < 12 ? "Good morning" : "Good afternoon";

function App() {
  const [token, setTok] = useState(getToken());
  const [timeGreeting, setTimeGreeting] = useState(getTimeGreeting);
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("vetpharma_theme") || "light",
  );
  const [section, setSection] = useState("Overview");
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [modal, setModal] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const resetTokenInUrl = new URLSearchParams(window.location.search).get(
    "resetToken",
  );
  const notify = (m) => {
    setToast(m);
    setTimeout(() => setToast(""), 3200);
  };
  const logout = () => {
    setToken(null);
    setTok(null);
    setUser(null);
  };
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("vetpharma_theme", theme);
  }, [theme]);
  useEffect(() => {
    const timer = window.setInterval(() => setTimeGreeting(getTimeGreeting()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (token) api("/auth/me").then(setUser).catch(logout);
  }, [token]);
  useEffect(() => {
    function closeAccountMenu(event) {
      if (!accountMenuRef.current?.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", closeAccountMenu);
    return () => document.removeEventListener("mousedown", closeAccountMenu);
  }, []);
  if (!token || resetTokenInUrl)
    return (
      <Login
        onLogin={(r) => {
          setToken(r.token);
          setTok(r.token);
          setUser(r.user);
        }}
      />
    );
  return (
    <div className="app">
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <BriefcaseMedical size={19} />
          </div>
          <span>
            vet<span className="brand-green">pharma</span>
            <small>OPERATIONS</small>
          </span>
          <button
            className="icon-btn mobile-close"
            onClick={() => setMobile(false)}
          >
            <X size={17} />
          </button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-logo">VP</div>
          <div className="workspace-text">
            <b>VetPharma Central</b>
            <span>Pharmacy workspace</span>
          </div>
          <ChevronDown size={15} />
        </div>
        {navigation.map((group) => (
          <div className="nav-group" key={group.title}>
            <div className="nav-label">{group.title}</div>
            {group.items.map(([name, Icon]) => (
              <button
                key={name}
                className={`nav-item ${section === name ? "active" : ""}`}
                onClick={() => {
                  setSection(name);
                  setMobile(false);
                }}
              >
                <Icon size={17} />
                <span>{name}</span>
                {section === name && <i className="nav-dot" />}
              </button>
            ))}
          </div>
        ))}
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={17} />
            </div>
            <b>Need a hand?</b>
            <p>Visit the help center for setup guides.</p>
            <button onClick={() => notify("Help center is coming soon")}>
              Open help center <ArrowUpRight size={13} />
            </button>
          </div>
          <button
            className="nav-item"
            onClick={() => notify("Settings are managed by your administrator")}
          >
            <Settings size={17} />
            <span>Settings</span>
          </button>
          <div className="profile-row">
            <div className="avatar">
              {user?.profile?.avatar_url ? (
                <img src={assetUrl(user.profile.avatar_url)} alt="" />
              ) : (
                (user?.username || "A").slice(0, 1).toUpperCase()
              )}
            </div>
            <div className="profile-text">
              <b>{user?.full_name || user?.username || "Administrator"}</b>
              <span>{user?.email || "Workspace member"}</span>
            </div>
          </div>
        </div>
      </aside>
      {mobile && <div className="scrim" onClick={() => setMobile(false)} />}
      <main className="main">
        <header className="topbar">
          <div className="crumb">
            <button
              className="icon-btn mobile-menu"
              onClick={() => setMobile(true)}
            >
              <Menu size={18} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={14} />
            <b>{section}</b>
          </div>
          <div className="top-actions">
            <div className="today">
              <span className="online-dot" /> All systems operational
            </div>
            <button
              className="icon-btn notification"
              onClick={() => notify("You’re all caught up")}
            >
              <Bell size={18} />
              <i />
            </button>
            <div className="account-menu-wrap" ref={accountMenuRef}>
              <button
                className="account-trigger"
                aria-label="Open account menu"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen((open) => !open)}
              >
                <span className="top-avatar">
                  {user?.profile?.avatar_url ? (
                    <img src={assetUrl(user.profile.avatar_url)} alt="" />
                  ) : (
                    (user?.username || "A").slice(0, 1).toUpperCase()
                  )}
                </span>
                <ChevronDown size={14} />
              </button>
              {userMenuOpen && (
                <div className="account-menu" role="menu">
                  <div className="account-menu-profile">
                    <b>
                      {user?.full_name || user?.username || "Administrator"}
                    </b>
                    <span>{user?.email || "Workspace member"}</span>
                  </div>
                  <button
                    className="account-menu-profile-action"
                    role="menuitem"
                    onClick={() =>
                      setTheme((current) =>
                        current === "dark" ? "light" : "dark",
                      )
                    }
                  >
                    {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                    {theme === "dark" ? "Light mode" : "Dark mode"}
                  </button>{" "}
                  <button
                    className="account-menu-profile-action"
                    role="menuitem"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setProfileModalOpen(true);
                    }}
                  >
                    <UserRound size={15} />
                    Edit profile
                  </button>{" "}
                  <button
                    className="account-menu-password"
                    role="menuitem"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setPasswordModalOpen(true);
                    }}
                  >
                    <KeyRound size={15} />
                    Change password
                  </button>{" "}
                  <button
                    className="account-menu-logout"
                    role="menuitem"
                    onClick={logout}
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <Sparkles size={13} /> YOUR PHARMACY, IN CONTROL
              </div>
              <h1>
                {section === "Overview" ? timeGreeting : section}
                <span>{section === "Overview" ? ", team" : ""}</span>
              </h1>
              <p>
                {section === "Overview"
                  ? "Here’s what’s happening across your pharmacy today."
                  : "Manage your " +
                    section.toLowerCase() +
                    " and keep operations moving."}
              </p>
            </div>
            <div className="heading-actions">
              <button
                className="btn btn-quiet"
                onClick={() => {
                  setRefresh(refresh + 1);
                  notify("Data refreshed");
                }}
              >
                <Activity size={15} /> Refresh
              </button>
              {["Products", "Categories", "Brands", "Suppliers"].includes(
                section,
              ) && (
                <button
                  className="btn btn-primary"
                  onClick={() => setModal({ type: "create", name: section })}
                >
                  <Plus size={16} /> Add{" "}
                  {section === "Products"
                    ? "product"
                    : section.slice(0, -1).toLowerCase()}
                </button>
              )}
              {section === "Sales" && (
                <button
                  className="btn btn-primary"
                  onClick={() => setModal({ type: "sale" })}
                >
                  <Plus size={16} /> New sale
                </button>
              )}
              {section === "Purchases" && (
                <button
                  className="btn btn-primary"
                  onClick={() => setModal({ type: "purchase" })}
                >
                  <Plus size={16} /> New purchase
                </button>
              )}
            </div>
          </div>
          {section === "Overview" ? (
            <Dashboard refresh={refresh} onNavigate={setSection} />
          ) : (
            <RecordsPage
              key={section + refresh}
              name={section}
              search={search}
              setSearch={setSearch}
              notify={notify}
              onCreate={() => setModal({ type: "create", name: section })}
              onSale={() => setModal({ type: "sale" })}
              onPurchase={() => setModal({ type: "purchase" })}
            />
          )}
          <footer>
            <span>© 2025 VetPharma</span>
            <span>
              <span className="online-dot" /> Secure workspace <i /> Built for
              better care
            </span>
          </footer>
        </div>
      </main>
      {toast && (
        <div className="toast">
          <ShieldCheck size={17} />
          {toast}
          <button onClick={() => setToast("")}>
            <X size={14} />
          </button>
        </div>
      )}
      {profileModalOpen && (
        <ProfileModal
          user={user}
          onClose={() => setProfileModalOpen(false)}
          onSuccess={(updatedUser) => {
            setUser((current) => ({ ...current, ...updatedUser }));
            setProfileModalOpen(false);
            notify("Profile updated successfully");
          }}
        />
      )}{" "}
      {passwordModalOpen && (
        <ChangePasswordModal
          onClose={() => setPasswordModalOpen(false)}
          onSuccess={() => {
            setPasswordModalOpen(false);
            notify("Password changed successfully");
          }}
        />
      )}{" "}
      {modal && (
        <RecordModal
          modal={modal}
          close={() => setModal(null)}
          done={() => {
            setModal(null);
            setRefresh(refresh + 1);
            notify("Changes saved successfully");
          }}
        />
      )}
    </div>
  );
}
export default App;
