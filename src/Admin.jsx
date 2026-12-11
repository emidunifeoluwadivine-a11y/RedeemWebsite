import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import "./Admin.css";

function Admin() {
  const [registrations, setRegistrations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");

  const loadRegistrations = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    setRegistrations(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadRegistrations();
  }, []);

  const filteredRegistrations = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return registrations;

    return registrations.filter((registration) =>
      [
        registration.full_name,
        registration.registration_number,
        registration.church_name,
        registration.parish,
        registration.phone,
      ]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(value)),
    );
  }, [registrations, search]);

  const pendingCount = registrations.filter(
    (registration) => registration.payment_status === "pending",
  ).length;

  const confirmedCount = registrations.filter(
    (registration) => registration.payment_status === "confirmed",
  ).length;

  const confirmPayment = async (registration) => {
    if (!registration?.id) return;

    const approved = window.confirm(
      `Confirm the ₦5,000 payment for ${registration.full_name}?`,
    );

    if (!approved) return;

    setConfirming(true);
    setMessage("");

    const { data, error } = await supabase.rpc("confirm_registration", {
      registration_id: registration.id,
    });

    if (error) {
      setMessage(error.message);
      setConfirming(false);
      return;
    }

    setMessage(`Payment confirmed. Registration number: ${data}`);

    await loadRegistrations();

    const updated = {
      ...registration,
      payment_status: "confirmed",
      registration_status: "confirmed",
      registration_number: data,
    };

    setSelected(updated);
    setConfirming(false);
  };

  const rejectPayment = async (registration) => {
    if (!registration?.id) return;

    const rejected = window.confirm(
      `Reject the payment for ${registration.full_name}?`,
    );

    if (!rejected) return;

    setMessage("");

    const { error } = await supabase
      .from("registrations")
      .update({
        payment_status: "rejected",
        registration_status: "rejected",
      })
      .eq("id", registration.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Payment rejected.");

    await loadRegistrations();

    setSelected({
      ...registration,
      payment_status: "rejected",
      registration_status: "rejected",
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <div className="admin-logo">R</div>
        </div>

        <div className="admin-heading">
          <h1>Admin Portal</h1>
          <p>RCCG Rivers Province 25 · Junior Church</p>
        </div>

        <div className="admin-header-actions">
          <button onClick={loadRegistrations} className="refresh-button">
            Refresh
          </button>

          <button onClick={signOut} className="logout-button">
            Sign out
          </button>
        </div>
      </header>

      <main className="admin-main">
        <section className="admin-stats">
          <div className="admin-stat">
            <span>Total Registrations</span>
            <strong>{registrations.length}</strong>
          </div>

          <div className="admin-stat pending-stat">
            <span>Payment Pending</span>
            <strong>{pendingCount}</strong>
          </div>

          <div className="admin-stat confirmed-stat">
            <span>Confirmed</span>
            <strong>{confirmedCount}</strong>
          </div>
        </section>

        {message && <div className="admin-message">{message}</div>}

        <section className="admin-content">
          <div className="registration-list">
            <div className="list-header">
              <div>
                <h2>Registrations</h2>
                <p>Review submitted camp registrations.</p>
              </div>

              <input
                type="text"
                placeholder="Search name, phone, church..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {loading ? (
              <div className="empty-state">Loading registrations...</div>
            ) : filteredRegistrations.length === 0 ? (
              <div className="empty-state">No registrations found.</div>
            ) : (
              <div className="registration-items">
                {filteredRegistrations.map((registration) => (
                  <button
                    key={registration.id}
                    className={`registration-item ${
                      selected?.id === registration.id ? "selected" : ""
                    }`}
                    onClick={() => setSelected(registration)}
                  >
                    <div className="registration-item-main">
                      <strong>{registration.full_name}</strong>

                      <span>
                        {registration.church_name || "Church not provided"}
                      </span>
                    </div>

                    <div className="registration-item-status">
                      <span
                        className={`status-badge ${
                          registration.payment_status
                        }`}
                      >
                        {registration.payment_status}
                      </span>

                      <small>
                        {registration.registration_number ||
                          "No registration number"}
                      </small>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <aside className="registration-details">
            {!selected ? (
              <div className="details-empty">
                <div className="details-icon">R</div>
                <h2>Select a registration</h2>
                <p>
                  Choose a registration from the list to view the participant's
                  information and payment receipt.
                </p>
              </div>
            ) : (
              <>
                <div className="details-header">
                  <div>
                    <span className="details-label">REGISTRATION</span>

                    <h2>{selected.full_name}</h2>

                    <p>
                      {selected.registration_number ||
                        "Registration number pending"}
                    </p>
                  </div>

                  <span className={`large-status ${selected.payment_status}`}>
                    {selected.payment_status}
                  </span>
                </div>

                <div className="details-section">
                  <h3>Participant</h3>

                  <div className="details-grid">
                    <div>
                      <span>Full Name</span>
                      <strong>{selected.full_name || "—"}</strong>
                    </div>

                    <div>
                      <span>Phone</span>
                      <strong>{selected.phone || "—"}</strong>
                    </div>

                    <div>
                      <span>Address</span>
                      <strong>{selected.address || "—"}</strong>
                    </div>

                    <div>
                      <span>Age Group</span>
                      <strong>{selected.age_group || "—"}</strong>
                    </div>
                  </div>
                </div>

                <div className="details-section">
                  <h3>Church</h3>

                  <div className="details-grid">
                    <div>
                      <span>Church</span>
                      <strong>{selected.church_name || "—"}</strong>
                    </div>

                    <div>
                      <span>Parish</span>
                      <strong>{selected.parish || "—"}</strong>
                    </div>

                    <div>
                      <span>Coordinator</span>
                      <strong>{selected.coordinator_name || "—"}</strong>
                    </div>

                    <div>
                      <span>Coordinator Phone</span>
                      <strong>{selected.coordinator_phone || "—"}</strong>
                    </div>
                  </div>
                </div>

                <div className="details-section">
                  <h3>Guardian</h3>

                  <div className="details-grid">
                    <div>
                      <span>Name</span>
                      <strong>{selected.guardian_name || "—"}</strong>
                    </div>

                    <div>
                      <span>Relationship</span>
                      <strong>{selected.relationship || "—"}</strong>
                    </div>

                    <div>
                      <span>Phone</span>
                      <strong>{selected.guardian_phone || "—"}</strong>
                    </div>

                    <div>
                      <span>Emergency Contact</span>
                      <strong>{selected.emergency_contact || "—"}</strong>
                    </div>
                  </div>
                </div>

                <div className="details-section">
                  <h3>Passport Photo</h3>

                  {selected.photo_url ? (
                    <a
                      href={selected.photo_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={selected.photo_url}
                        alt={selected.full_name}
                        className="participant-photo"
                      />
                    </a>
                  ) : (
                    <div className="missing-file">
                      No passport photo uploaded.
                    </div>
                  )}
                </div>

                <div className="details-section">
                  <h3>Payment Receipt</h3>

                  {selected.receipt_url ? (
                    <a
                      href={selected.receipt_url}
                      target="_blank"
                      rel="noreferrer"
                      className="receipt-link"
                    >
                      Open payment receipt
                    </a>
                  ) : (
                    <div className="missing-file">
                      No payment receipt uploaded.
                    </div>
                  )}
                </div>

                {selected.payment_status === "pending" && (
                  <div className="admin-actions">
                    <button
                      className="confirm-button"
                      onClick={() => confirmPayment(selected)}
                      disabled={confirming}
                    >
                      {confirming
                        ? "Confirming..."
                        : "Confirm Payment & Generate Number"}
                    </button>

                    <button
                      className="reject-button"
                      onClick={() => rejectPayment(selected)}
                      disabled={confirming}
                    >
                      Reject Payment
                    </button>
                  </div>
                )}

                {selected.payment_status === "confirmed" && (
                  <div className="confirmed-box">
                    <span>Registration Number</span>
                    <strong>{selected.registration_number}</strong>
                    <p>Payment confirmed and registration number generated.</p>
                  </div>
                )}
              </>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}

export default Admin;
