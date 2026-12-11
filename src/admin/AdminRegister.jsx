import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
import "./AdminRegister.css";

const EMPTY_FORM = {
  fullName: "",
  address: "",
  phone: "",
  ageGroup: "",
  churchName: "",
  parish: "",
  coordinatorName: "",
  coordinatorPhone: "",
  department: "",
  guardianName: "",
  relationship: "",
  guardianPhone: "",
  emergencyContact: "",
  disability: "",
  medications: "",
  specialNeedsDietaryRestrictions: "",
  paymentStatus: "pending",
};

const AGE_GROUPS = [
  "0–3",
  "4–5",
  "6–8",
  "9–12",
  "13–15",
  "16–19",
  "20+",
];

function AdminRegister() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [form, setForm] = useState(EMPTY_FORM);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data } = await supabase.auth.getSession();

      if (mounted) {
        setSession(data.session);
        setCheckingAuth(false);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(function (_event, currentSession) {
      if (mounted) {
        setSession(currentSession);
        setCheckingAuth(false);
      }
    });

    return function () {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function updateField(field, value) {
    setForm(function (current) {
      return {
        ...current,
        [field]: value,
      };
    });
  }

  function goBack() {
    window.location.href = "/admin";
  }

  async function registerCamper(event) {
    event.preventDefault();

    setError("");

    if (!form.fullName.trim()) {
      setError("Please enter the camper's full name.");
      return;
    }

    if (!form.phone.trim()) {
      setError("Please enter the camper's phone number.");
      return;
    }

    if (!form.ageGroup) {
      setError("Please select an age category.");
      return;
    }

    if (!form.churchName.trim()) {
      setError("Please enter the church name.");
      return;
    }

    setRegistering(true);

    try {
      const payload = {
        registration_number: null,

        full_name: form.fullName.trim(),
        address: form.address.trim(),
        phone: form.phone.trim(),
        age_group: form.ageGroup,

        church_name: form.churchName.trim(),
        parish: form.parish.trim(),
        coordinator_name: form.coordinatorName.trim(),
        coordinator_phone: form.coordinatorPhone.trim(),
        department: form.department.trim(),

        guardian_name: form.guardianName.trim(),
        relationship: form.relationship.trim(),
        guardian_phone: form.guardianPhone.trim(),
        emergency_contact: form.emergencyContact.trim(),

        disability: form.disability.trim(),
        medications: form.medications.trim(),
        special_needs_dietary_restrictions:
          form.specialNeedsDietaryRestrictions.trim(),

        photo_url: null,
        receipt_url: null,

        payment_status: form.paymentStatus,
        registration_status:
          form.paymentStatus === "confirmed"
            ? "confirmed"
            : "pending",

        confirmed_at: null,
      };

      const { data, error: insertError } = await supabase
        .from("registrations")
        .insert(payload)
        .select("id, registration_number")
        .single();

      if (insertError) {
        throw insertError;
      }

      if (form.paymentStatus === "confirmed") {
        const { error: confirmError } = await supabase.rpc(
          "confirm_registration",
          {
            registration_id: data.id,
          }
        );

        if (confirmError) {
          throw confirmError;
        }
      }

      alert(
        form.paymentStatus === "confirmed"
          ? "Camper registered and payment confirmed."
          : "Camper registered successfully."
      );

      window.location.href = "/admin";
    } catch (err) {
      console.error(err);
      setError(
        err?.message ||
          "Something went wrong while registering the camper."
      );
    } finally {
      setRegistering(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="register-screen">
        <div className="register-loading">
          Loading secure registration...
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="register-screen">
        <div className="register-unauthorized">
          <div className="register-mark">R</div>

          <p className="register-kicker">REDEEM CAMP CONTROL</p>

          <h1>Access required.</h1>

          <p>
            You need to sign in to the administrator portal
            before registering a camper.
          </p>

          <button
            type="button"
            onClick={function () {
              window.location.href = "/admin";
            }}
          >
            Return to Admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="register-screen">
      <div className="register-shell">

        <header className="register-topbar">
          <button
            type="button"
            className="register-back"
            onClick={goBack}
          >
            ← Dashboard
          </button>

          <div className="register-brand">
            <span className="register-mark">R</span>

            <div>
              <strong>REDEEM</strong>
              <span>CAMP CONTROL</span>
            </div>
          </div>

          <div className="register-secure">
            <span className="secure-dot"></span>
            ADMIN MODE
          </div>
        </header>

        <main className="register-main">

          <section className="register-intro">
            <div>
              <p className="register-kicker">
                CAMPER REGISTRATION
              </p>

              <h1>
                Register a
                <em> camper.</em>
              </h1>

              <p className="register-description">
                Add a camper directly to the camp registration
                system. Complete the information below and save
                the record securely.
              </p>
            </div>

            <div className="register-number">
              <span>REGISTRATION</span>
              <strong>AUTO</strong>
              <small>
                Number generated after payment confirmation
              </small>
            </div>
          </section>

          {error && (
            <div className="register-error">
              <strong>Registration error</strong>
              <span>{error}</span>
            </div>
          )}

          <form
            className="register-form"
            onSubmit={registerCamper}
          >

            <section className="register-card">
              <div className="register-card-heading">
                <span>01</span>
                <div>
                  <p>PERSONAL</p>
                  <h2>Participant information</h2>
                </div>
              </div>

              <div className="register-grid">

                <label className="field field-wide">
                  <span>Full Name *</span>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={function (event) {
                      updateField(
                        "fullName",
                        event.target.value
                      );
                    }}
                    placeholder="Enter full name"
                  />
                </label>

                <label className="field">
                  <span>Phone Number *</span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={function (event) {
                      updateField(
                        "phone",
                        event.target.value
                      );
                    }}
                    placeholder="080..."
                  />
                </label>

                <label className="field field-wide">
                  <span>Residential Address</span>
                  <input
                    type="text"
                    value={form.address}
                    onChange={function (event) {
                      updateField(
                        "address",
                        event.target.value
                      );
                    }}
                    placeholder="Residential address"
                  />
                </label>

                <label className="field">
                  <span>Age Category *</span>
                  <select
                    value={form.ageGroup}
                    onChange={function (event) {
                      updateField(
                        "ageGroup",
                        event.target.value
                      );
                    }}
                  >
                    <option value="">
                      Select category
                    </option>

                    {AGE_GROUPS.map(function (group) {
                      return (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      );
                    })}
                  </select>
                </label>

              </div>
            </section>

            <section className="register-card">
              <div className="register-card-heading">
                <span>02</span>
                <div>
                  <p>CHURCH</p>
                  <h2>Church information</h2>
                </div>
              </div>

              <div className="register-grid">

                <label className="field field-wide">
                  <span>Church Name *</span>
                  <input
                    type="text"
                    value={form.churchName}
                    onChange={function (event) {
                      updateField(
                        "churchName",
                        event.target.value
                      );
                    }}
                    placeholder="Church name"
                  />
                </label>

                <label className="field">
                  <span>Parish</span>
                  <input
                    type="text"
                    value={form.parish}
                    onChange={function (event) {
                      updateField(
                        "parish",
                        event.target.value
                      );
                    }}
                    placeholder="Parish"
                  />
                </label>

                <label className="field">
                  <span>Department</span>
                  <input
                    type="text"
                    value={form.department}
                    onChange={function (event) {
                      updateField(
                        "department",
                        event.target.value
                      );
                    }}
                    placeholder="Department"
                  />
                </label>

                <label className="field">
                  <span>Coordinator Name</span>
                  <input
                    type="text"
                    value={form.coordinatorName}
                    onChange={function (event) {
                      updateField(
                        "coordinatorName",
                        event.target.value
                      );
                    }}
                    placeholder="Coordinator"
                  />
                </label>

                <label className="field">
                  <span>Coordinator Phone</span>
                  <input
                    type="tel"
                    value={form.coordinatorPhone}
                    onChange={function (event) {
                      updateField(
                        "coordinatorPhone",
                        event.target.value
                      );
                    }}
                    placeholder="080..."
                  />
                </label>

              </div>
            </section>

            <section className="register-card">
              <div className="register-card-heading">
                <span>03</span>
                <div>
                  <p>GUARDIAN</p>
                  <h2>Guardian information</h2>
                </div>
              </div>

              <div className="register-grid">

                <label className="field field-wide">
                  <span>Guardian Name</span>
                  <input
                    type="text"
                    value={form.guardianName}
                    onChange={function (event) {
                      updateField(
                        "guardianName",
                        event.target.value
                      );
                    }}
                    placeholder="Guardian full name"
                  />
                </label>

                <label className="field">
                  <span>Relationship</span>
                  <input
                    type="text"
                    value={form.relationship}
                    onChange={function (event) {
                      updateField(
                        "relationship",
                        event.target.value
                      );
                    }}
                    placeholder="Parent, guardian..."
                  />
                </label>

                <label className="field">
                  <span>Guardian Phone</span>
                  <input
                    type="tel"
                    value={form.guardianPhone}
                    onChange={function (event) {
                      updateField(
                        "guardianPhone",
                        event.target.value
                      );
                    }}
                    placeholder="080..."
                  />
                </label>

                <label className="field field-wide">
                  <span>Emergency Contact</span>
                  <input
                    type="text"
                    value={form.emergencyContact}
                    onChange={function (event) {
                      updateField(
                        "emergencyContact",
                        event.target.value
                      );
                    }}
                    placeholder="Emergency contact"
                  />
                </label>

              </div>
            </section>

            <section className="register-card">
              <div className="register-card-heading">
                <span>04</span>
                <div>
                  <p>WELLBEING</p>
                  <h2>Medical & special information</h2>
                </div>
              </div>

              <div className="register-grid">

                <label className="field">
                  <span>Disability</span>
                  <input
                    type="text"
                    value={form.disability}
                    onChange={function (event) {
                      updateField(
                        "disability",
                        event.target.value
                      );
                    }}
                    placeholder="None / details"
                  />
                </label>

                <label className="field">
                  <span>Medications</span>
                  <input
                    type="text"
                    value={form.medications}
                    onChange={function (event) {
                      updateField(
                        "medications",
                        event.target.value
                      );
                    }}
                    placeholder="None / details"
                  />
                </label>

                <label className="field field-full">
                  <span>Special Needs / Dietary Restrictions</span>
                  <textarea
                    value={
                      form.specialNeedsDietaryRestrictions
                    }
                    onChange={function (event) {
                      updateField(
                        "specialNeedsDietaryRestrictions",
                        event.target.value
                      );
                    }}
                    placeholder="Enter any important information..."
                    rows="4"
                  />
                </label>

              </div>
            </section>

            <section className="register-payment-card">

              <div>
                <p className="register-kicker">
                  PAYMENT STATUS
                </p>

                <h2>Has payment already been received?</h2>

                <p>
                  Choose the current payment state for this
                  camper.
                </p>
              </div>

              <div className="payment-options">

                <label
                  className={
                    "payment-option " +
                    (form.paymentStatus === "pending"
                      ? "selected"
                      : "")
                  }
                >
                  <input
                    type="radio"
                    name="paymentStatus"
                    value="pending"
                    checked={
                      form.paymentStatus === "pending"
                    }
                    onChange={function (event) {
                      updateField(
                        "paymentStatus",
                        event.target.value
                      );
                    }}
                  />

                  <span>
                    <strong>Payment pending</strong>
                    <small>
                      Register now and verify payment later.
                    </small>
                  </span>
                </label>

                <label
                  className={
                    "payment-option " +
                    (form.paymentStatus === "confirmed"
                      ? "selected"
                      : "")
                  }
                >
                  <input
                    type="radio"
                    name="paymentStatus"
                    value="confirmed"
                    checked={
                      form.paymentStatus === "confirmed"
                    }
                    onChange={function (event) {
                      updateField(
                        "paymentStatus",
                        event.target.value
                      );
                    }}
                  />

                  <span>
                    <strong>Payment received</strong>
                    <small>
                      Confirm ₦5,000 and generate the registration
                      number.
                    </small>
                  </span>
                </label>

              </div>

            </section>

            <div className="register-footer">

              <button
                type="button"
                className="register-cancel"
                onClick={goBack}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="register-submit"
                disabled={registering}
              >
                {registering
                  ? "Registering..."
                  : "Register Camper →"}
              </button>

            </div>

          </form>
        </main>
      </div>
    </div>
  );
}

export default AdminRegister;