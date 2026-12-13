import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import "./Admin.css";

function Admin() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [activeSection, setActiveSection] = useState("dashboard");

  useEffect(() => {
    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setCheckingAuth(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      loadRegistrations();
    }
  }, [session]);

  async function checkSession() {
    const {
      data: { session: currentSession },
    } = await supabase.auth.getSession();

    setSession(currentSession);
    setCheckingAuth(false);
  }

  async function login(event) {
    event.preventDefault();

    setLoginError("");

    const { error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError) {
      setLoginError(authError.message);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  async function loadRegistrations() {
    setLoading(true);
    setError("");

    const { data, error: loadError } = await supabase
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (loadError) {
      setError(loadError.message);
    } else {
      setRegistrations(data || []);
    }

    setLoading(false);
  }

  async function confirmRegistration(id) {
    setError("");

    const { error: confirmError } = await supabase.rpc(
      "confirm_registration",
      {
        registration_id: id,
      }
    );

    if (confirmError) {
      setError(confirmError.message);
alert("CONFIRM ERROR: " + confirmError.message);
      return;
    }

    await loadRegistrations();

    const updated = registrations.find(
      (item) => item.id === id
    );

    if (updated) {
      setSelectedRegistration({
        ...updated,
        payment_status: "paid",
        registration_status: "confirmed",
      });
    }
  }

   async function rejectRegistration(id) {
    setError("");

    const ok = window.confirm(
      "Reject and permanently DELETE this registration? This cannot be undone."
    );
    if (!ok) return;

    const { error: rejectError } = await supabase
      .from("registrations")
      .delete()
      .eq("id", id);

    if (rejectError) {
      setError(rejectError.message);
      return;
    }

    await loadRegistrations();
    setSelectedRegistration(null);
  }

  const paidRegistrations = useMemo(() => {
    return registrations.filter(
      (item) =>
        item.payment_status === "paid" ||
        item.payment_status === "confirmed"
    );
  }, [registrations]);

  const pendingRegistrations = useMemo(() => {
    return registrations.filter(
      (item) =>
        item.payment_status !== "paid" &&
        item.payment_status !== "confirmed" &&
        item.payment_status !== "rejected"
    );
  }, [registrations]);

  const rejectedRegistrations = useMemo(() => {
    return registrations.filter(
      (item) => item.payment_status === "rejected"
    );
  }, [registrations]);

  const revenue = paidRegistrations.length * 5000;

  const filteredRegistrations = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return registrations;
    }

    return registrations.filter((item) =>
      [
        item.full_name,
        item.registration_number,
        item.phone,
        item.church_name,
        item.parish,
        item.address,
      ]
        .filter(Boolean)
        .some((field) =>
          String(field).toLowerCase().includes(value)
        )
    );
  }, [registrations, search]);

  const groups = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const groupNumber = index + 1;

      const members = paidRegistrations.filter(
        (item) => Number(item.group_number) === groupNumber
      );

      return {
        number: groupNumber,
        members,
      };
    });
  }, [paidRegistrations]);

  function goToSection(section) {
    setActiveSection(section);

    const element = document.getElementById(section);

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  function selectGroup(groupNumber) {
    setSelectedGroup(groupNumber);

    setTimeout(() => {
      document
        .getElementById("group-members")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 50);
  }

  if (checkingAuth) {
    return (
      <div className="admin-page admin-loading-screen">
        <div className="admin-loading">
          Loading Admin Portal...
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="admin-page admin-login-page">
        <div className="admin-login-card">

          <div className="admin-login-brand">
            <span className="admin-logo">R</span>

            <div>
              <strong>REDEEM</strong>
              <span>ADMIN CONTROL</span>
            </div>
          </div>

          <div className="admin-login-heading">
            <p>SECURE ACCESS</p>

            <h1>Welcome back.</h1>

            <span>
              Sign in to manage camp registrations.
            </span>
          </div>

          {loginError && (
            <div className="admin-error">
              {loginError}
            </div>
          )}

          <form onSubmit={login}>

            <label>
              Email

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="admin@example.com"
                required
              />
            </label>

            <label>
              Password

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                required
              />
            </label>

            <button
              type="submit"
              className="admin-login-button"
            >
              Sign In
            </button>

          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">

      {/* SIDEBAR */}

      <aside className="admin-sidebar">

        <div>
          <div className="admin-sidebar-brand">
            <span className="admin-logo">R</span>

            <div>
              <strong>REDEEM</strong>
              <span>ADMIN CONTROL</span>
            </div>
          </div>

          <div className="admin-sidebar-label">
            WORKSPACE
          </div>

          <nav className="admin-nav">

            <button
              type="button"
              className={`admin-nav-item ${
                activeSection === "dashboard"
                  ? "active"
                  : ""
              }`}
              onClick={() => goToSection("dashboard")}
            >
              <span>⌂</span>
              Dashboard
            </button>

            <button
              type="button"
              className={`admin-nav-item ${
                activeSection === "registrations"
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                goToSection("registrations")
              }
            >
              <span>▣</span>
              Registrations
            </button>

            <button
              type="button"
              className={`admin-nav-item ${
                activeSection === "groups"
                  ? "active"
                  : ""
              }`}
              onClick={() => goToSection("groups")}
            >
              <span>◈</span>
              Camp Groups
            </button>

            <button
              type="button"
              className={`admin-nav-item ${
                activeSection === "reports"
                  ? "active"
                  : ""
              }`}
              onClick={() => goToSection("reports")}
            >
              <span>◫</span>
              Reports
            </button>

            <button
              type="button"
              className={`admin-nav-item ${
                activeSection === "settings"
                  ? "active"
                  : ""
              }`}
              onClick={() => goToSection("settings")}
            >
              <span>⚙</span>
              Settings
            </button>

          </nav>
        </div>

        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-sidebar-logout"
            onClick={logout}
          >
            <span>↪</span>
            Sign Out
          </button>
        </div>

      </aside>

      {/* MAIN */}

      <main className="admin-main">

        {/* DASHBOARD */}

        <section
          id="dashboard"
          className="admin-dashboard-section"
        >

          <header className="admin-page-header">

            <div>
              <p className="admin-eyebrow">
                REDEEM CAMP / ADMIN
              </p>

              <h1>Dashboard</h1>

              <span>
                Registration operations overview.
              </span>
            </div>

            <div className="admin-header-actions">

              <button
                type="button"
                className="admin-refresh"
                onClick={loadRegistrations}
              >
                ↻ Refresh
              </button>

              <button
                type="button"
                className="admin-register-button"
                onClick={() => {
                  window.location.href =
                    "/admin/register";
                }}
              >
                + Register Camper
              </button>

            </div>

          </header>

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          <section className="admin-stats">

            <div className="admin-stat-card">
              <span>TOTAL REGISTRATIONS</span>
              <strong>{registrations.length}</strong>
              <small>All submitted records</small>
            </div>

            <div className="admin-stat-card">
              <span>PAID CAMPERS</span>
              <strong>{paidRegistrations.length}</strong>
              <small>Successful payments</small>
            </div>

            <div className="admin-stat-card">
              <span>PENDING</span>
              <strong>{pendingRegistrations.length}</strong>
              <small>Awaiting confirmation</small>
            </div>

            <div className="admin-stat-card">
              <span>REVENUE</span>
              <strong>
                ₦{revenue.toLocaleString()}
              </strong>
              <small>₦5,000 per paid camper</small>
            </div>

          </section>

        </section>

        {/* GROUPS */}

        <section
          className="admin-panel"
          id="groups"
        >

          <div className="admin-panel-header">

            <div>
              <p>GROUP MANAGEMENT</p>
              <h2>Camp Groups</h2>
            </div>

            <span>Six designated groups</span>

          </div>

          <div className="admin-group-grid">

            {groups.map((group) => (
              <button
                type="button"
                key={group.number}
                className={`admin-group-card ${
                  selectedGroup === group.number
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  selectGroup(group.number)
                }
              >

                <div className="group-number">
                  0{group.number}
                </div>

                <div>
                  <span>
                    GROUP {group.number}
                  </span>

                  <strong>
                    {group.members.length}
                  </strong>

                  <small>
                    paid campers
                  </small>
                </div>

              </button>
            ))}

          </div>

        </section>

        {/* SELECTED GROUP */}

        {selectedGroup !== null && (
          <section
            className="admin-group-members"
            id="group-members"
          >

            <div className="admin-group-members-header">

              <div>
                <p>
                  GROUP {selectedGroup}
                </p>

                <h2>
                  Campers in Group {selectedGroup}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedGroup(null)
                }
              >
                Close
              </button>

            </div>

            <div className="admin-group-members-list">

              {groups.find(
                (group) =>
                  group.number === selectedGroup
              )?.members.length === 0 ? (

                <div className="admin-group-empty">
                  <strong>
                    No paid campers in this group
                  </strong>

                  <span>
                    Registration numbers will appear
                    here once campers are assigned to
                    this group.
                  </span>
                </div>

              ) : (

                groups
                  .find(
                    (group) =>
                      group.number === selectedGroup
                  )
                  ?.members.map((camper) => (

                    <button
                      type="button"
                      className="admin-group-member"
                      key={camper.id}
                      onClick={() => {
                        setSelectedRegistration(camper);
                        goToSection(
                          "registrations"
                        );
                      }}
                    >

                      <div>
                        <strong>
                          {camper.registration_number ||
                            "PENDING"}
                        </strong>

                        <span>
                          {camper.full_name ||
                            "Unnamed Camper"}
                        </span>
                      </div>

                      <span>
                        VIEW PROFILE →
                      </span>

                    </button>

                  ))

              )}

            </div>

          </section>
        )}

        {/* REGISTRATIONS */}

        <section
          className="admin-content"
          id="registrations"
        >

          <div className="admin-list-panel">

            <div className="admin-panel-header">

              <div>
                <p>REGISTRATION DATABASE</p>
                <h2>Campers</h2>
              </div>

              <div className="admin-list-actions">

                <input
                  className="admin-search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search camper..."
                />

                <button
                  type="button"
                  className="admin-refresh"
                  onClick={loadRegistrations}
                >
                  ↻
                </button>

              </div>

            </div>

            <div className="admin-registration-list">

              {loading ? (

                <div className="admin-empty">
                  Loading registrations...
                </div>

              ) : filteredRegistrations.length === 0 ? (

                <div className="admin-empty">
                  No registrations found.
                </div>

              ) : (

                filteredRegistrations.map((item) => {

                  const isPaid =
                    item.payment_status === "paid" ||
                    item.payment_status === "confirmed";

                  const isSelected =
                    selectedRegistration?.id ===
                    item.id;

                  return (
                    <button
                      type="button"
                      key={item.id}
                      className={`admin-registration-item ${
                        isSelected ? "active" : ""
                      }`}
                      onClick={() =>
                        setSelectedRegistration(item)
                      }
                    >

                      <div className="registration-main">

                        <strong>
                          {item.full_name ||
                            "Unnamed Camper"}
                        </strong>

                        <span>
                          {item.registration_number ||
                            "Pending registration number"}
                        </span>

                      </div>

                      <div className="registration-meta">

                        <span>
                          {item.age_group ||
                            "Age not set"}
                        </span>

                        <span
                          className={
                            isPaid
                              ? "status-paid"
                              : "status-pending"
                          }
                        >
                          {isPaid
                            ? "PAID"
                            : "PENDING"}
                        </span>

                      </div>

                    </button>
                  );
                })

              )}

            </div>

          </div>

          {/* DETAILS */}

          <div className="admin-details-panel">

            {!selectedRegistration ? (

              <div className="admin-empty admin-select-message">

                <div>

                  <div className="details-icon">
                    ◎
                  </div>

                  <strong>
                    Select a camper
                  </strong>

                  <span>
                    Choose a registration to view
                    the full profile.
                  </span>

                </div>

              </div>

            ) : (

              <>

                <div className="admin-details-header">

                  <div>
                    <p>
                      REGISTRATION PROFILE
                    </p>

                    <h2>
                      {selectedRegistration.full_name ||
                        "Unnamed Camper"}
                    </h2>
                  </div>

                  <span className="admin-registration-number">
                    {selectedRegistration.registration_number ||
                      "PENDING"}
                  </span>

                </div>

                <div className="admin-details-grid">

                  <div className="admin-detail-section">
                    <span>PHONE</span>
                    <strong>
                      {selectedRegistration.phone || "—"}
                    </strong>
                  </div>

                  <div className="admin-detail-section">
                    <span>AGE GROUP</span>
                    <strong>
                      {selectedRegistration.age_group ||
                        "—"}
                    </strong>
                  </div>

                  <div className="admin-detail-section">
                    <span>CHURCH</span>
                    <strong>
                      {selectedRegistration.church_name ||
                        "—"}
                    </strong>
                  </div>

                  <div className="admin-detail-section">
                    <span>PARISH</span>
                    <strong>
                      {selectedRegistration.parish || "—"}
                    </strong>
                  </div>

                  <div className="admin-detail-section wide">
                    <span>ADDRESS</span>
                    <strong>
                      {selectedRegistration.address || "—"}
                    </strong>
                  </div>

                  <div className="admin-detail-section">
                    <span>GUARDIAN</span>
                    <strong>
                      {selectedRegistration.guardian_name ||
                        "—"}
                    </strong>
                  </div>

                  <div className="admin-detail-section">
                    <span>GUARDIAN PHONE</span>
                    <strong>
                      {selectedRegistration.guardian_phone ||
                        "—"}
                    </strong>
                  </div>

                  <div className="admin-detail-section">
                    <span>PAYMENT</span>
                    <strong>
                      {selectedRegistration.payment_status ||
                        "—"}
                    </strong>
                  </div>

                  <div className="admin-detail-section">
                    <span>STATUS</span>
                    <strong>
                      {selectedRegistration.registration_status ||
                        "—"}
                    </strong>
                  </div>

                </div>
                <div className="admin-detail-section wide">
  <span>PAYMENT RECEIPT</span>
  {selectedRegistration.receipt_url ? (
    <>
      <a
        href={selectedRegistration.receipt_url}
        target="_blank"
        rel="noreferrer"
        style={{ color: "#8b9bff", fontWeight: 700 }}
      >
        Open full receipt ↗
      </a>
      <img
        src={selectedRegistration.receipt_url}
        alt="Payment receipt"
        onError={(e) => (e.currentTarget.style.display = "none")}
       style={{
  width: "100%",
  height: "auto",
  maxHeight: "none",
  objectFit: "contain",
  display: "block",
  borderRadius: 12,
  marginTop: 10,
}}
      />
    </>
  ) : (
    <strong>No receipt uploaded</strong>
  )}
</div>

<div className="admin-detail-section wide">
  <span>PASSPORT PHOTO</span>
  {selectedRegistration.photo_url ? (
    <img
      src={selectedRegistration.photo_url}
      alt="Camper"
      onError={(e) => (e.currentTarget.style.display = "none")}
      style={{ width: 140, borderRadius: 12, marginTop: 10 }}
    />
  ) : (
    <strong>No photo</strong>
  )}
</div>

                <div className="admin-actions">

                  {selectedRegistration.payment_status !==
                    "paid" &&
                    selectedRegistration.payment_status !==
                      "confirmed" && (

                      <button
                        type="button"
                        className="admin-confirm-button"
                        onClick={() =>
                          confirmRegistration(
                            selectedRegistration.id
                          )
                        }
                      >
                        Confirm Payment
                      </button>

                    )}

                  <button
                    type="button"
                    className="admin-reject-button"
                    onClick={() =>
                      rejectRegistration(
                        selectedRegistration.id
                      )
                    }
                  >
                    Reject
                  </button>

                </div>

              </>

            )}

          </div>

        </section>

        {/* REPORTS */}

        <section
          className="admin-extra-panel"
          id="reports"
        >

          <div className="admin-panel-header">

            <div>
              <p>ADMINISTRATION</p>
              <h2>Reports</h2>
            </div>

            <span>
              Registration overview
            </span>

          </div>

          <div className="admin-report-grid">

            <div className="admin-report-card">
              <span>TOTAL REGISTRATIONS</span>
              <strong>
                {registrations.length}
              </strong>
            </div>

            <div className="admin-report-card">
              <span>PAID CAMPERS</span>
              <strong>
                {paidRegistrations.length}
              </strong>
            </div>

            <div className="admin-report-card">
              <span>PENDING</span>
              <strong>
                {pendingRegistrations.length}
              </strong>
            </div>

            <div className="admin-report-card">
              <span>REJECTED</span>
              <strong>
                {rejectedRegistrations.length}
              </strong>
            </div>

            <div className="admin-report-card">
              <span>TOTAL REVENUE</span>
              <strong>
                ₦{revenue.toLocaleString()}
              </strong>
            </div>

          </div>

        </section>

        {/* SETTINGS */}

        <section
          className="admin-extra-panel"
          id="settings"
        >

          <div className="admin-panel-header">

            <div>
              <p>ADMINISTRATION</p>
              <h2>Settings</h2>
            </div>

            <span>
              Portal configuration
            </span>

          </div>

          <div className="admin-settings-list">

            <div className="admin-setting-row">
              <div>
                <strong>
                  Registration Fee
                </strong>

                <span>
                  Current camper registration fee
                </span>
              </div>

              <strong>
                ₦5,000
              </strong>
            </div>

            <div className="admin-setting-row">
              <div>
                <strong>
                  Camp Groups
                </strong>

                <span>
                  Number of designated groups
                </span>
              </div>

              <strong>
                6 GROUPS
              </strong>
            </div>

            <div className="admin-setting-row">
              <div>
                <strong>
                  Payment Account
                </strong>

                <span>
                  FCMB registration account
                </span>
              </div>

              <strong>
                ACTIVE
              </strong>
            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Admin;