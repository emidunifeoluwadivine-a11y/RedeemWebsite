import React, { useState } from "react";
import "./App.css";

function App() {
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    fullName: "",
    address: "",
    phone: "",
    ageGroup: "",
    churchName: "",
    parish: "",
    coordinatorName: "",
    coordinatorPhone: "",
    guardianName: "",
    relationship: "",
    guardianPhone: "",
    emergencyContact: "",
    photo: null,
    receipt: null,
  });

  function updateField(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function nextStep() {
    if (step < 5) setStep(step + 1);
  }

  function previousStep() {
    if (step > 1) setStep(step - 1);
  }

  function submitForm(e) {
    e.preventDefault();

    alert(
      "Registration submitted successfully. Your registration number will NOT be issued until payment is confirmed by the admin.",
    );
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-overlay">
          <div className="container">
            <div className="brand">RCCG</div>

            <h1>Province 25 Junior Church</h1>

            <p className="subtitle">December Camp-Out 2026 Registration</p>

            <div className="price">₦5,000</div>

            <p className="notice">
              Complete your registration and payment. Your registration number
              will only be issued after your payment has been confirmed by the
              admin.
            </p>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <div className="progress">
          {[1, 2, 3, 4, 5].map((number) => (
            <div
              key={number}
              className={`progress-item ${step >= number ? "active" : ""}`}
            >
              <div className="progress-circle">{number}</div>
              <span>
                {number === 1 && "Participant"}
                {number === 2 && "Church"}
                {number === 3 && "Guardian"}
                {number === 4 && "Photo"}
                {number === 5 && "Payment"}
              </span>
            </div>
          ))}
        </div>

        <form className="card" onSubmit={submitForm}>
          {step === 1 && (
            <section>
              <h2>Participant Information</h2>
              <p className="section-description">
                Enter the participant's personal information.
              </p>

              <div className="form-grid">
                <div className="field full">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={form.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    required
                  />
                </div>

                <div className="field full">
                  <label>Address</label>
                  <textarea
                    placeholder="Enter residential address"
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    placeholder="08012345678"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Age Group</label>
                  <select
                    value={form.ageGroup}
                    onChange={(e) => updateField("ageGroup", e.target.value)}
                    required
                  >
                    <option value="">Select age group</option>
                    <option value="5-8">5 - 8 years</option>
                    <option value="9-12">9 - 12 years</option>
                    <option value="13-15">13 - 15 years</option>
                    <option value="16-18">16 - 18 years</option>
                  </select>
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <h2>Church Information</h2>
              <p className="section-description">
                Enter the participant's church details.
              </p>

              <div className="form-grid">
                <div className="field full">
                  <label>Church Name</label>
                  <input
                    type="text"
                    placeholder="Enter church name"
                    value={form.churchName}
                    onChange={(e) => updateField("churchName", e.target.value)}
                    required
                  />
                </div>

                <div className="field full">
                  <label>Parish / Assembly</label>
                  <input
                    type="text"
                    placeholder="Enter parish or assembly"
                    value={form.parish}
                    onChange={(e) => updateField("parish", e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>Coordinator Name</label>
                  <input
                    type="text"
                    placeholder="Coordinator name"
                    value={form.coordinatorName}
                    onChange={(e) =>
                      updateField("coordinatorName", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="field">
                  <label>Coordinator Phone</label>
                  <input
                    type="tel"
                    placeholder="Coordinator phone"
                    value={form.coordinatorPhone}
                    onChange={(e) =>
                      updateField("coordinatorPhone", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            </section>
          )}

          {step === 3 && (
            <section>
              <h2>Guardian Information</h2>
              <p className="section-description">
                Provide the guardian and emergency contact details.
              </p>

              <div className="form-grid">
                <div className="field">
                  <label>Guardian Name</label>
                  <input
                    type="text"
                    placeholder="Guardian name"
                    value={form.guardianName}
                    onChange={(e) =>
                      updateField("guardianName", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="field">
                  <label>Relationship</label>
                  <input
                    type="text"
                    placeholder="Parent, guardian, etc."
                    value={form.relationship}
                    onChange={(e) =>
                      updateField("relationship", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="field">
                  <label>Guardian Phone</label>
                  <input
                    type="tel"
                    placeholder="Guardian phone"
                    value={form.guardianPhone}
                    onChange={(e) =>
                      updateField("guardianPhone", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="field">
                  <label>Emergency Contact</label>
                  <input
                    type="tel"
                    placeholder="Emergency contact"
                    value={form.emergencyContact}
                    onChange={(e) =>
                      updateField("emergencyContact", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            </section>
          )}

          {step === 4 && (
            <section>
              <h2>Passport Photograph</h2>
              <p className="section-description">
                Upload a clear passport photograph of the participant.
              </p>

              <div className="upload-box">
                <div className="upload-icon">📷</div>
                <h3>Upload Passport Photo</h3>
                <p>JPG, JPEG or PNG</p>

                <label className="upload-button">
                  Choose Photo
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={(e) => updateField("photo", e.target.files[0])}
                  />
                </label>

                {form.photo && (
                  <div className="selected-file">✓ {form.photo.name}</div>
                )}
              </div>
            </section>
          )}

          {step === 5 && (
            <section>
              <h2>Payment</h2>

              <div className="payment-card">
                <div className="payment-title">Registration Fee</div>

                <div className="payment-amount">₦5,000</div>

                <div className="bank-details">
                  <div>
                    <span>Account Name</span>
                    <strong>Province 25 Junior Church</strong>
                  </div>

                  <div>
                    <span>Account Number</span>
                    <strong>2010106647</strong>
                  </div>

                  <div>
                    <span>Bank</span>
                    <strong>FCMB</strong>
                  </div>

                  <div>
                    <span>Bank Name</span>
                    <strong>First City Monument Bank</strong>
                  </div>
                </div>
              </div>

              <div className="warning">
                <strong>Important:</strong>
                <br />
                Only bank transfer or OPAY transfer should be made to this
                account. Microfinance banks such as Moniepoint, Kuda and PalmPay
                cannot be used.
              </div>

              <div className="transfer-note">
                Use the participant's full name and area as the transfer
                description where possible.
              </div>

              <div className="upload-box receipt-box">
                <div className="upload-icon">🧾</div>
                <h3>Upload Payment Receipt</h3>
                <p>Upload proof of your ₦5,000 payment.</p>

                <label className="upload-button">
                  Choose Receipt
                  <input
                    type="file"
                    accept="image/png,image/jpeg,application/pdf"
                    onChange={(e) => updateField("receipt", e.target.files[0])}
                    required
                  />
                </label>

                {form.receipt && (
                  <div className="selected-file">✓ {form.receipt.name}</div>
                )}
              </div>

              <div className="final-warning">
                <span>🔒</span>
                <div>
                  <strong>No registration number yet</strong>
                  <p>
                    Your registration number will only be generated after the
                    admin confirms your payment.
                  </p>
                </div>
              </div>
            </section>
          )}

          <div className="buttons">
            {step > 1 && (
              <button
                type="button"
                className="secondary-button"
                onClick={previousStep}
              >
                ← Back
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                className="primary-button"
                onClick={nextStep}
              >
                Continue →
              </button>
            ) : (
              <button type="submit" className="primary-button">
                Submit Registration
              </button>
            )}
          </div>
        </form>

        <footer>
          <strong>RCCG Rivers Province 25 Junior Church</strong>
          <span>December Camp-Out 2026</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
