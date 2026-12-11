
import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import "./Admin.css";

function Admin() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const result = await supabase.auth.getSession();

      if (mounted) {
        setSession(result.data.session);
        setCheckingAuth(false);
      }
    }

    checkSession();

    const authListener = supabase.auth.onAuthStateChange(
      function (_event, newSession) {
        if (mounted) {
          setSession(newSession);
        }
      }
    );

    return function () {
      mounted = false;
      authListener.data.subscription.unsubscribe();
    };
  }, []);

  useEffect(
    function () {
      if (session) {
        loadRegistrations();
      }
    },
    [session]
  );

  async function login(event) {
    event.preventDefault();

    setLoginError("");
    setLoggingIn(true);

    const result = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (result.error) {
      setLoginError(result.error.message);
      setLoggingIn(false);
      return;
    }

    setSession(result.data.session);
    setPassword("");
    setLoggingIn(false);
  }

  async function loadRegistrations() {
    setLoading(true);
    setError("");

    const result = await supabase
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (result.error) {
      setError(result.error.message);
      setRegistrations([]);
    } else {
      setRegistrations(result.data || []);

      if (selected) {
        const updated = (result.data || []).find(function (item) {
          return item.id === selected.id;
        });

        setSelected(updated || null);
      }
    }

    setLoading(false);
  }

  async function confirmPayment() {
    if (!selected) return;

    const confirmed = window.confirm(
      "Confirm that this participant's ₦5,000 payment has been verified?"
    );

    if (!confirmed) return;

    setActionLoading(true);
    setError("");

    const result = await supabase.rpc("confirm_registration", {
      registration_id: selected.id,
    });

    if (result.error) {
      setError(result.error.message);
      setActionLoading(false);
      return;
    }

    await loadRegistrations();

    const refreshed = await supabase
      .from("registrations")
      .select("*")
      .eq("id", selected.id)
      .single();

    setSelected(refreshed.data || null);
    setActionLoading(false);

    window.alert(
      "Payment confirmed. Registration Number: " + result.data
    );
  }

  async function rejectPayment() {
    if (!selected) return;

    const confirmed = window.confirm(
      "Reject this payment and registration?"
    );

    if (!confirmed) return;

    setActionLoading(true);
    setError("");

    const result = await supabase
      .from("registrations")
      .update({
        payment_status: "rejected",
        registration_status: "rejected",
      })
      .eq("id", selected.id);

    if (result.error) {
      setError(result.error.message);
      setActionLoading(false);
      return;
    }

    await loadRegistrations();

    const refreshed = await supabase
      .from("registrations")
      .select("*")
      .eq("id", selected.id)
      .single();

    setSelected(refreshed.data || null);
    setActionLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setSelected(null);
  }

  const filteredRegistrations = useMemo(
    function () {
      const query = search.trim().toLowerCase();

      if (!query) {
        return registrations;
      }

      return registrations.filter(function (registration) {
        const values = [
          registration.full_name,
          registration.registration_number,
          registration.phone,
          registration.church_name,
          registration.parish,
        ];

        return values.filter(Boolean).some(function (value) {
          return String(value).toLowerCase().includes(query);
        });
      });
    },
    [registrations, search]
  );

  const total = registrations.length;

  const pending = registrations.filter(function (item) {
    return item.payment_status === "pending";
  }).length;

  const confirmed = registrations.filter(function (item) {
    return item.payment_status === "confirmed";
  }).length;

  const rejected = registrations.filter(function (item) {
    return item.payment_status === "rejected";
  }).length;

  if (checkingAuth) {
    return (
      <div className="admin-page">
        <div className="admin-loading">
          Checking admin access...
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="admin-page admin-login-page">
        <div className="admin-login-card">
          <div className="admin-login-logo">R</div>

          <div className="admin-login-heading">
            <span>RCCG Rivers Province 25</span>
            <strong>
              Junior Church · December CampOut 2026
            </strong>
          </div>

          <h1>Admin Portal</h1>

          <p className="admin-login-subtitle">
            Sign in to manage registrations and payment verification.
          </p>

          <form onSubmit={login} className="admin-login-form">
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={function (event) {
                  setEmail(event.target.value);
                }}
                placeholder="Admin email"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={function (event) {
                  setPassword(event.target.value);
                }}
                placeholder="Admin password"
                required
              />
            </label>

            {loginError && (
              <div className="admin-login-error">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="admin-login-button"
              disabled={loggingIn}
            >
              {loggingIn ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <button
            type="button"
            className="admin-back-button"
            onClick={function () {
              window.location.href = "/";
            }}
          >
            Back to Registration
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <div className="admin-brand">
            <span className="admin-logo">R</span>

            <div>
              <strong>RCCG Rivers Province 25</strong>
              <span>
                Junior Church · December CampOut 2026
              </span>
            </div>
          </div>

          <h1>Admin Portal</h1>

          <p>Registration and payment management</p>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            onClick={loadRegistrations}
            className="admin-refresh"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={logout}
            className="admin-logout"
          >
            Sign Out
          </button>
        </div>
      </header>

      {error && <div className="admin-error">{error}</div>}

      <section className="admin-stats">
        <div className="admin-stat-card">
          <span>Total Registrations</span>
          <strong>{total}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Pending Payments</span>
          <strong>{pending}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Confirmed</span>
          <strong>{confirmed}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Rejected</span>
          <strong>{rejected}</strong>
        </div>
      </section>

      <section className="admin-content">
        <div className="admin-list-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Registrations</h2>
              <span>
                {filteredRegistrations.length} records
              </span>
            </div>
          </div>

          <input
            className="admin-search"
            type="text"
            placeholder="Search name, registration number, phone, church..."
            value={search}
            onChange={function (event) {
              setSearch(event.target.value);
            }}
          />

          {loading ? (
            <div className="admin-empty">
              Loading registrations...
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="admin-empty">
              No registrations found.
            </div>
          ) : (
            <div className="admin-registration-list">
              {filteredRegistrations.map(function (registration) {
                const itemClass =
                  "admin-registration-item" +
                  (selected &&
                  selected.id === registration.id
                    ? " active"
                    : "");

                return (
                  <button
                    type="button"
                    key={registration.id}
                    className={itemClass}
                    onClick={function () {
                      setSelected(registration);
                    }}
                  >
                    <div>
                      <strong>
                        {registration.full_name ||
                          "Unnamed Participant"}
                      </strong>

                      <span>
                        {registration.registration_number ||
                          "Registration number pending"}
                      </span>

                      <small>
                        {registration.church_name ||
                          "Church not provided"}
                      </small>
                    </div>

                    <span
                      className={
                        "admin-status " +
                        registration.payment_status
                      }
                    >
                      {registration.payment_status}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="admin-details-panel">
          {!selected ? (
            <div className="admin-empty admin-select-message">
              <strong>Select a registration</strong>

              <span>
                Choose a registration from the list to view
                the full details.
              </span>
            </div>
          ) : (
            <>
              <div className="admin-details-header">
                <div>
                  <span>REGISTRATION DETAILS</span>

                  <h2>{selected.full_name}</h2>

                  {selected.registration_number ? (
                    <strong className="admin-registration-number">
                      {selected.registration_number}
                    </strong>
                  ) : (
                    <span className="admin-pending-number">
                      Registration number pending
                    </span>
                  )}
                </div>

                <span
                  className={
                    "admin-status large " +
                    selected.payment_status
                  }
                >
                  {selected.payment_status}
                </span>
              </div>

              <div className="admin-details-grid">
                <div className="admin-detail-section">
                  <h3>Participant</h3>

                  <p>
                    <b>Full Name:</b>{" "}
                    {selected.full_name || "—"}
                  </p>

                  <p>
                    <b>Address:</b>{" "}
                    {selected.address || "—"}
                  </p>

                  <p>
                    <b>Phone:</b>{" "}
                    {selected.phone || "—"}
                  </p>

                  <p>
                    <b>Age Group:</b>{" "}
                    {selected.age_group || "—"}
                  </p>
                </div>

                <div className="admin-detail-section">
                  <h3>Church</h3>

                  <p>
                    <b>Church:</b>{" "}
                    {selected.church_name || "—"}
                  </p>

                  <p>
                    <b>Parish:</b>{" "}
                    {selected.parish || "—"}
                  </p>

                  <p>
                    <b>Coordinator:</b>{" "}
                    {selected.coordinator_name || "—"}
                  </p>

                  <p>
                    <b>Coordinator Phone:</b>{" "}
                    {selected.coordinator_phone || "—"}
                  </p>
                </div>

                <div className="admin-detail-section">
                  <h3>Guardian</h3>

                  <p>
                    <b>Name:</b>{" "}
                    {selected.guardian_name || "—"}
                  </p>

                  <p>
                    <b>Relationship:</b>{" "}
                    {selected.relationship || "—"}
                  </p>

                  <p>
                    <b>Phone:</b>{" "}
                    {selected.guardian_phone || "—"}
                  </p>

                  <p>
                    <b>Emergency Contact:</b>{" "}
                    {selected.emergency_contact || "—"}
                  </p>
                </div>
              </div>

              <div className="admin-files">
                <h3>Uploaded Files</h3>

                {selected.photo_url ? (
                  <div className="admin-photo-box">
                    <span>Passport / Photo</span>

                    <img
                      src={selected.photo_url}
                      alt={selected.full_name}
                    />
                  </div>
                ) : (
                  <div className="admin-no-file">
                    No photo uploaded
                  </div>
                )}

                {selected.receipt_url ? (
                  <a
                    href={selected.receipt_url}
                    target="_blank"
                    rel="noreferrer"
                    className="admin-receipt-button"
                  >
                    View Payment Receipt
                  </a>
                ) : (
                  <div className="admin-no-file">
                    No payment receipt uploaded
                  </div>
                )}
              </div>

              <div className="admin-actions">
                {selected.payment_status === "pending" && (
                  <>
                    <button
                      type="button"
                      className="admin-confirm-button"
                      onClick={confirmPayment}
                      disabled={actionLoading}
                    >
                      {actionLoading
                        ? "Processing..."
                        : "Confirm Payment & Generate Number"}
                    </button>

                    <button
                      type="button"
                      className="admin-reject-button"
                      onClick={rejectPayment}
                      disabled={actionLoading}
                    >
                      Reject Payment
                    </button>
                  </>
                )}

                {selected.payment_status === "confirmed" && (
                  <div className="admin-confirmed-message">
                    <strong>Payment Confirmed</strong>

                    <span>
                      Registration number:{" "}
                      {selected.registration_number}
                    </span>
                  </div>
                )}

                {selected.payment_status === "rejected" && (
                  <div className="admin-rejected-message">
                    This payment has been rejected.
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default Admin;
