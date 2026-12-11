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

  const [adminFilter, setAdminFilter] = useState("all");
  const [selectedGroup, setSelectedGroup] = useState(null);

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
      const data = result.data || [];

      setRegistrations(data);

      if (selected) {
        const updated = data.find(function (item) {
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
    setRegistrations([]);
  }

  /*
   * GROUPING
   *
   * Registration order:
   * 1 = Group 1
   * 2 = Group 2
   * 3 = Group 3
   * 4 = Group 4
   * 5 = Group 5
   * 6 = Group 6
   * 7 = Group 1
   * 8 = Group 2
   * etc.
   */
  const registrationsWithGroups = useMemo(function () {
    const ordered = [...registrations].sort(function (a, b) {
      const first = new Date(a.created_at || 0).getTime();
      const second = new Date(b.created_at || 0).getTime();

      return first - second;
    });

    return ordered.map(function (registration, index) {
      return {
        ...registration,
        group_number: (index % 6) + 1,
      };
    });
  }, [registrations]);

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

  const totalAmountPaid = confirmed * 5000;

  const groupCounts = [1, 2, 3, 4, 5, 6].map(function (groupNumber) {
    return {
      number: groupNumber,
      count: registrationsWithGroups.filter(function (registration) {
        return registration.group_number === groupNumber;
      }).length,
    };
  });

  const filteredRegistrations = useMemo(
    function () {
      const query = search.trim().toLowerCase();

      return registrationsWithGroups.filter(function (registration) {
        const values = [
          registration.full_name,
          registration.registration_number,
          registration.phone,
          registration.church_name,
          registration.parish,
          registration.guardian_name,
          registration.coordinator_name,
          "group " + registration.group_number,
        ];

        const matchesSearch =
          !query ||
          values.filter(Boolean).some(function (value) {
            return String(value).toLowerCase().includes(query);
          });

        let matchesFilter = true;

        if (adminFilter === "pending") {
          matchesFilter = registration.payment_status === "pending";
        }

        if (adminFilter === "confirmed") {
          matchesFilter = registration.payment_status === "confirmed";
        }

        if (adminFilter === "rejected") {
          matchesFilter = registration.payment_status === "rejected";
        }

        if (adminFilter === "paid") {
          matchesFilter = registration.payment_status === "confirmed";
        }

        if (adminFilter === "group") {
          matchesFilter =
            registration.group_number === selectedGroup;
        }

        return matchesSearch && matchesFilter;
      });
    },
    [
      registrationsWithGroups,
      search,
      adminFilter,
      selectedGroup,
    ]
  );

  function showAll() {
    setAdminFilter("all");
    setSelectedGroup(null);
  }

  function showPending() {
    setAdminFilter("pending");
    setSelectedGroup(null);
  }

  function showConfirmed() {
    setAdminFilter("confirmed");
    setSelectedGroup(null);
  }

  function showRejected() {
    setAdminFilter("rejected");
    setSelectedGroup(null);
  }

  function showPaid() {
    setAdminFilter("paid");
    setSelectedGroup(null);
  }

  function showGroup(groupNumber) {
    setAdminFilter("group");
    setSelectedGroup(groupNumber);
    setSelected(null);
  }

  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  if (checkingAuth) {
    return (
      <div className="admin-page">
        <div className="admin-empty">
          Checking admin access...
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="admin-page admin-login-page">
        <div className="admin-login-card">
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

          <p>Sign in to manage registrations and payments.</p>

          {loginError && (
            <div className="admin-error">
              {loginError}
            </div>
          )}

          <form onSubmit={login}>
            <input
              type="email"
              placeholder="Admin email"
              value={email}
              onChange={function (event) {
                setEmail(event.target.value);
              }}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={function (event) {
                setPassword(event.target.value);
              }}
              required
            />

            <button
              type="submit"
              disabled={loggingIn}
            >
              {loggingIn ? "Signing In..." : "Sign In"}
            </button>
          </form>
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

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      {/* DASHBOARD CARDS */}
      <section className="admin-stats">
        <button
          type="button"
          className={
            "admin-stat-card " +
            (adminFilter === "all" ? "active" : "")
          }
          onClick={showAll}
        >
          <span>Total Registrations</span>
          <strong>{total}</strong>
        </button>

        <button
          type="button"
          className={
            "admin-stat-card " +
            (adminFilter === "pending" ? "active" : "")
          }
          onClick={showPending}
        >
          <span>Pending Payments</span>
          <strong>{pending}</strong>
        </button>

        <button
          type="button"
          className={
            "admin-stat-card " +
            (adminFilter === "confirmed" ? "active" : "")
          }
          onClick={showConfirmed}
        >
          <span>People Paid</span>
          <strong>{confirmed}</strong>
        </button>

        <button
          type="button"
          className={
            "admin-stat-card " +
            (adminFilter === "rejected" ? "active" : "")
          }
          onClick={showRejected}
        >
          <span>Rejected</span>
          <strong>{rejected}</strong>
        </button>

        <button
          type="button"
          className={
            "admin-stat-card admin-money-card " +
            (adminFilter === "paid" ? "active" : "")
          }
          onClick={showPaid}
        >
          <span>Total Amount Paid</span>
          <strong>{formatMoney(totalAmountPaid)}</strong>
        </button>
      </section>

      {/* GROUPS */}
      <section className="admin-groups">
        <div className="admin-panel-header">
          <div>
            <h2>Groups</h2>
            <span>
              Participants are assigned in registration order
            </span>
          </div>
        </div>

        <div className="admin-group-grid">
          {groupCounts.map(function (group) {
            const active =
              adminFilter === "group" &&
              selectedGroup === group.number;

            return (
              <button
                type="button"
                key={group.number}
                className={
                  "admin-group-card " +
                  (active ? "active" : "")
                }
                onClick={function () {
                  showGroup(group.number);
                }}
              >
                <span>Group {group.number}</span>
                <strong>{group.count}</strong>
                <small>
                  {group.count === 1
                    ? "Person"
                    : "People"}
                </small>
              </button>
            );
          })}
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="admin-content">
        <div className="admin-list-panel">
          <div className="admin-panel-header">
            <div>
              <h2>
                {adminFilter === "group"
                  ? "Group " + selectedGroup
                  : adminFilter === "pending"
                  ? "Pending Payments"
                  : adminFilter === "confirmed"
                  ? "Paid Participants"
                  : adminFilter === "rejected"
                  ? "Rejected"
                  : "Registrations"}
              </h2>

              <span>
                {filteredRegistrations.length} records
              </span>
            </div>

            {adminFilter !== "all" && (
              <button
                type="button"
                onClick={showAll}
                className="admin-refresh"
              >
                Show All
              </button>
            )}
          </div>

          {/* SEARCH */}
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
              {filteredRegistrations.map(function (
                registration
              ) {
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

                      <small>
                        Group {registration.group_number}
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

        {/* DETAILS */}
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

                  <h2>
                    {selected.full_name ||
                      "Unnamed Participant"}
                  </h2>

                  {selected.registration_number ? (
                    <strong className="admin-registration-number">
                      {selected.registration_number}
                    </strong>
                  ) : (
                    <span className="admin-pending-number">
                      Registration number pending
                    </span>
                  )}

                  <strong>
                    Group{" "}
                    {
                      registrationsWithGroups.find(
                        function (item) {
                          return item.id === selected.id;
                        }
                      )?.group_number
                    }
                  </strong>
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

                <div className="admin-detail-section">
                  <h3>Payment</h3>

                  <p>
                    <b>Amount:</b> ₦5,000
                  </p>

                  <p>
                    <b>Status:</b>{" "}
                    {selected.payment_status || "—"}
                  </p>

                  <p>
                    <b>Registration Status:</b>{" "}
                    {selected.registration_status || "—"}
                  </p>

                  <p>
                    <b>Registered:</b>{" "}
                    {selected.created_at
                      ? new Date(
                          selected.created_at
                        ).toLocaleString()
                      : "—"}
                  </p>
                </div>
              </div>

              {/* FILES */}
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

              {/* ACTIONS */}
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

                    <span>
                      Amount paid: ₦5,000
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