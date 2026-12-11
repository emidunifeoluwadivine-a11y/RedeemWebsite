import { useState } from "react";
import "./App.css";

const steps = ["Participant", "Church", "Guardian", "Photo", "Payment"];

function App() {
  const [step, setStep] = useState(1);
  const [age, setAge] = useState("");
  const [photo, setPhoto] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const nextStep = () => {
    if (step < 5) {
      setStep(step + 1);
    }
  };

  const previousStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      setPhoto(URL.createObjectURL(file));
    }
  };

  const handleReceipt = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      setReceipt(file);
    }
  };

  const submitRegistration = () => {
    if (!receipt) {
      alert("Please upload your â‚¦5,000 payment receipt first.");
      return;
    }

    setSubmitted(true);
  };

  /* =========================================
     PAYMENT SUBMITTED
     NO REGISTRATION NUMBER YET
  ========================================= */

  if (submitted) {
    return (
      <main className="app payment-pending">
        <div className="background-glow pink"></div>
        <div className="background-glow blue"></div>

        <div className="register-wrapper">
          <header className="topbar">
            <div className="r-logo">R</div>

            <div>
              <h3>RCCG RIVERS PROVINCE 25</h3>

              <p>Junior Church Â· December CampOut 2026</p>
            </div>
          </header>

          <section className="pending-card">
            <div className="pending-icon">â³</div>

            <span className="pending-label">REGISTRATION RECEIVED</span>

            <h1>PAYMENT UNDER REVIEW</h1>

            <p>
              Your registration has been successfully submitted. Your â‚¦5,000
              payment receipt is now waiting for verification.
            </p>

            <div className="pending-box">
              <strong>REGISTRATION NUMBER</strong>

              <span>WILL BE ISSUED AFTER PAYMENT CONFIRMATION</span>
            </div>

            <div className="pending-info">
              <div>
                <b>âœ“</b>
                Registration submitted
              </div>

              <div>
                <b>âœ“</b>
                Payment receipt received
              </div>

              <div>
                <b>â—‹</b>
                Payment verification pending
              </div>

              <div>
                <b>â—‹</b>
                Registration number pending
              </div>
            </div>

            <p className="small-note">
              Your Camp Registration Number will only be generated after an
              administrator confirms your â‚¦5,000 payment.
            </p>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className={`app step-${step}`}>
      <div className="background-glow pink"></div>
      <div className="background-glow blue"></div>

      <div className="register-wrapper">
        {/* =====================================
            TOP BRAND
        ===================================== */}

        <header className="topbar">
          <div className="r-logo">R</div>

          <div>
            <h3>RCCG RIVERS PROVINCE 25</h3>

            <p>Junior Church Â· December CampOut 2026</p>
          </div>
        </header>

        {/* =====================================
            REGISTRATION TITLE
        ===================================== */}

        <section className="registration-title">
          <span className="camp-label">DECEMBER CAMPOUT 2026</span>

          <h1>REGISTRATION FORM</h1>

          <p>Step {step} of 5</p>

          <div className="progress">
            {steps.map((_, index) => (
              <span key={index} className={index + 1 <= step ? "active" : ""} />
            ))}
          </div>
        </section>

        {/* =====================================
            FORM CARD
        ===================================== */}

        <section className="form-card">
          {/* =================================
              STEP 1
          ================================= */}

          {step === 1 && (
            <>
              <div className="section-heading">
                <div className="number">1</div>

                <div>
                  <h2>PARTICIPANT INFORMATION</h2>

                  <p>Tell us about the person attending camp.</p>
                </div>
              </div>

              <div className="field">
                <label>
                  FULL NAME <b>*</b>
                </label>

                <input type="text" placeholder="Enter full name" />
              </div>

              <div className="field">
                <label>ADDRESS</label>

                <textarea placeholder="Enter your address" />
              </div>

              <div className="field">
                <label>
                  PHONE NUMBER <b>*</b>
                </label>

                <input type="tel" placeholder="0803 000 0000" />
              </div>

              <div className="field">
                <label>
                  AGE <b>*</b>
                </label>

                <div className="age-list">
                  {["0â€“3", "4â€“5", "6â€“8", "9â€“12", "13â€“15", "16â€“19", "20+"].map(
                    (item) => (
                      <button
                        type="button"
                        key={item}
                        className={age === item ? "age selected" : "age"}
                        onClick={() => setAge(item)}
                      >
                        {item}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </>
          )}

          {/* =================================
              STEP 2
          ================================= */}

          {step === 2 && (
            <>
              <div className="section-heading">
                <div className="number">2</div>

                <div>
                  <h2>CHURCH INFORMATION</h2>

                  <p>Tell us about your church.</p>
                </div>
              </div>

              <div className="field">
                <label>CHURCH NAME</label>

                <input type="text" placeholder="Enter church name" />
              </div>

              <div className="field">
                <label>PARISH / ASSEMBLY</label>

                <input type="text" placeholder="Enter parish or assembly" />
              </div>

              <div className="field">
                <label>COORDINATOR NAME</label>

                <input type="text" placeholder="Coordinator full name" />
              </div>

              <div className="field">
                <label>COORDINATOR PHONE</label>

                <input type="tel" placeholder="0803 000 0000" />
              </div>
            </>
          )}

          {/* =================================
              STEP 3
          ================================= */}

          {step === 3 && (
            <>
              <div className="section-heading">
                <div className="number">3</div>

                <div>
                  <h2>GUARDIAN INFORMATION</h2>

                  <p>Parent or guardian contact details.</p>
                </div>
              </div>

              <div className="field">
                <label>GUARDIAN FULL NAME</label>

                <input type="text" placeholder="Guardian name" />
              </div>

              <div className="field">
                <label>RELATIONSHIP</label>

                <input type="text" placeholder="Mother, Father, Guardian..." />
              </div>

              <div className="field">
                <label>GUARDIAN PHONE</label>

                <input type="tel" placeholder="0803 000 0000" />
              </div>

              <div className="field">
                <label>EMERGENCY CONTACT</label>

                <input type="tel" placeholder="Emergency phone number" />
              </div>
            </>
          )}

          {/* =================================
              STEP 4
          ================================= */}

          {step === 4 && (
            <>
              <div className="section-heading">
                <div className="number">4</div>

                <div>
                  <h2>YOUR PHOTO</h2>

                  <p>Upload a clear photo from your gallery.</p>
                </div>
              </div>

              <label className="upload-area">
                {photo ? (
                  <img src={photo} alt="Participant" />
                ) : (
                  <>
                    <div className="upload-icon">â†‘</div>

                    <strong>Upload Your Photo</strong>

                    <span>Choose a photo from your gallery</span>
                  </>
                )}

                <input type="file" accept="image/*" onChange={handlePhoto} />
              </label>
            </>
          )}

          {/* =================================
              STEP 5
          ================================= */}

          {step === 5 && (
            <>
              <div className="section-heading">
                <div className="number">5</div>

                <div>
                  <h2>PAYMENT VERIFICATION</h2>

                  <p>Pay â‚¦5,000 and upload your payment receipt.</p>
                </div>
              </div>

              {/* PAYMENT AMOUNT */}

              <div className="payment-card">
                <span>CAMPOUT REGISTRATION FEE</span>

                <strong>â‚¦5,000</strong>

                <small>PER PERSON</small>
              </div>

              {/* =================================
                  ACCOUNT DETAILS
              ================================= */}

              <div className="account-card">
                <div className="account-header">
                  <span className="account-icon">â‚¦</span>

                  <div>
                    <strong>PAYMENT ACCOUNT</strong>

                    <p>Make your payment using the details below.</p>
                  </div>
                </div>

                <div className="account-details">
                  <div className="account-row">
                    <span>ACCOUNT NAME</span>

                    <strong>Province 25 Junior Church</strong>
                  </div>

                  <div className="account-row">
                    <span>ACCOUNT NUMBER</span>

                    <strong className="account-number">2010106647</strong>
                  </div>

                  <div className="account-row">
                    <span>BANK</span>

                    <strong>FCMB</strong>
                  </div>

                  <div className="account-row">
                    <span>BANK NAME</span>

                    <strong>FIRST CITY MONUMENT BANK</strong>
                  </div>
                </div>

                {/* OPAY WARNING */}

                <div className="transfer-warning">
                  <strong>âš  PAYMENT INSTRUCTION</strong>

                  <p>
                    REGULAR BANKS AND OPAY ARE ALLOWED OTHER MICROFINANCE BANK
                    CANT TRANSFER TO THIS ACCOUNT - EG MONIE POINT, KUDA,
                    PALMPAY ETC. ADD YOUR FULL NAME AND AREA WHEN TRANSFERING.
                    SAVE YOUR "CAMP-REG-NUM" A FTER REGISTRING.THANK YOU
                  </p>

                  <small>
                    Please make sure your payment is made to the account details
                    shown above before uploading your receipt.
                  </small>
                </div>
              </div>

              {/* =================================
                  RECEIPT UPLOAD
              ================================= */}

              <div className="field">
                <label>
                  PAYMENT RECEIPT <b>*</b>
                </label>

                <label className="receipt-upload">
                  <div className="upload-icon">â†‘</div>

                  <strong>
                    {receipt ? receipt.name : "Upload Payment Receipt"}
                  </strong>

                  <span>Select the receipt from your gallery</span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceipt}
                  />
                </label>
              </div>

              {/* =================================
                  IMPORTANT NOTICE
              ================================= */}

              <div className="important-notice">
                <strong>IMPORTANT</strong>

                <p>Your registration number will NOT be generated yet.</p>

                <p>
                  An administrator must first confirm that your â‚¦5,000 payment
                  is valid.
                </p>
              </div>
            </>
          )}

          {/* =====================================
              BUTTONS
          ===================================== */}

          <div className="buttons">
            {step > 1 && (
              <button type="button" className="back" onClick={previousStep}>
                â† Back
              </button>
            )}

            {step < 5 ? (
              <button type="button" className="proceed" onClick={nextStep}>
                Proceed â†’
              </button>
            ) : (
              <button
                type="button"
                className="proceed submit"
                onClick={submitRegistration}
              >
                Submit Registration â†’
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;

