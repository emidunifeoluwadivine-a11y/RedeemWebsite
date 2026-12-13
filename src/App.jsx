import Check from "./Check";
import React, { useState } from "react";
import Admin from "./admin/Admin";
import "./App.css";
import { supabase } from "./supabase";

const steps = [
  "Participant",
  "Church",
  "Guardian",
  "Medical",
  "Photo",
  "Payment",
];

const AGE_GROUPS = [
  "0–3",
  "4–5",
  "6–8",
  "9–12",
  "13–15",
  "16–19",
  "20+",
];

function App() {
  if (window.location.pathname === "/admin") {
    return <Admin />;
    if (window.location.pathname === "/check") return <Check />;
  }

  const [step, setStep] = useState(1);
  const [age, setAge] = useState("");

  const [photo, setPhoto] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [trackingId, setTrackingId] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    address: "",
    phone: "",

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
  });

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const nextStep = () => {
    if (step === 1) {
      if (!form.fullName.trim()) {
        alert("Please enter the participant's full name.");
        return;
      }

      if (!form.phone.trim()) {
        alert("Please enter the participant's phone number.");
        return;
      }

      if (!age) {
        alert("Please select the participant's age.");
        return;
      }
    }

    if (step < 6) {
      setStep((current) => current + 1);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const previousStep = () => {
    if (step > 1) {
      setStep((current) => current - 1);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setPhotoFile(file);
    setPhoto(URL.createObjectURL(file));
  };

  const handleReceipt = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setReceipt(file);
  };

  const uploadFile = async (file, folder) => {
    if (!file) {
      throw new Error(`Missing file for ${folder} upload.`);
    }

    const extension = file.name.includes(".")
      ? file.name.split(".").pop().toLowerCase()
      : "jpg";

    const fileName = `${folder}/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("camp-files")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      throw error;
    }

    const { data } = supabase.storage
      .from("camp-files")
      .getPublicUrl(fileName);

    if (!data?.publicUrl) {
      throw new Error(`Could not create public URL for ${folder}.`);
    }

    return data.publicUrl;
  };

  const createTrackingId = () => {
    const timestamp = Date.now().toString(36).toUpperCase();

    const randomPart = Math.random()
      .toString(36)
      .substring(2, 7)
      .toUpperCase();

    return `BG-${timestamp}-${randomPart}`;
  };

  const submitRegistration = async () => {
    if (submitting) {
      return;
    }

    if (!form.fullName.trim()) {
      alert("Please enter the participant's full name.");
      setStep(1);
      return;
    }

    if (!form.phone.trim()) {
      alert("Please enter the participant's phone number.");
      setStep(1);
      return;
    }

    if (!age) {
      alert("Please select the participant's age.");
      setStep(1);
      return;
    }

    if (!photoFile) {
      alert("Please upload the participant's photo.");
      setStep(5);
      return;
    }

    if (!receipt) {
      alert("Please upload your ₦5,000 payment receipt.");
      setStep(6);
      return;
    }

    setSubmitting(true);

    try {
      const newTrackingId = createTrackingId();

      // Upload participant photo
      const photoUrl = await uploadFile(
        photoFile,
        "photos"
      );

      // Upload payment receipt
      const receiptUrl = await uploadFile(
        receipt,
        "receipts"
      );

      // Save registration
      const { error } = await supabase
        .from("registrations")
        .insert({
          tracking_id: newTrackingId,
          registration_number: null,

          full_name: form.fullName.trim(),
          address: form.address.trim(),
          phone: form.phone.trim(),
          age_group: age,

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

          photo_url: photoUrl,
          receipt_url: receiptUrl,

          payment_status: "pending",
          registration_status: "pending",
          confirmed_at: null,
        });

      if (error) {
        console.error("REGISTRATION ERROR:", error);

        throw new Error(
          `${error.message || "Registration failed."}${
            error.code
              ? `\n\nCode: ${error.code}`
              : ""
          }${
            error.details
              ? `\n\nDetails: ${error.details}`
              : ""
          }${
            error.hint
              ? `\n\nHint: ${error.hint}`
              : ""
          }`
        );
      }

          const { data: info } = await supabase.rpc("check_registration", {
        p_tracking: newTrackingId,
      });

      setTrackingId(newTrackingId);
      setRegistrationNumber(
        info && info[0] ? info[0].registration_number || "" : ""
      );
      setSubmitted(true);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      console.error(
        "Registration submission error:",
        error
      );

      alert(
        `REGISTRATION COULD NOT BE SUBMITTED\n\n${
          error?.message || "Please try again."
        }`
      );
    } finally {
      setSubmitting(false);
    }
  };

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
              <p>
                Junior Church · December CampOut 2026
              </p>
            </div>
          </header>

          <section className="pending-card">
            <div className="pending-icon">✓</div>

            <span className="pending-label">
              REGISTRATION RECEIVED
            </span>

            <h1>PAYMENT UNDER REVIEW</h1>

            <p>
              Your registration has been successfully
              submitted. Your ₦5,000 payment receipt is now
              waiting for verification.
            </p>

            <div className="pending-box">
              <strong>TRACKING ID</strong>

              <span>{trackingId}</span>

              <small>
                Save this Tracking ID. You can use it to
                check your registration status.
              </small>
            </div>

            <div className="pending-box">
              <strong>
                CAMP REGISTRATION NUMBER
              </strong>

              <span>
                {registrationNumber ||
                  "PENDING CONFIRMATION"}
              </span>

                         <small>
                Please save this number. Your payment receipt
                will still be verified by the administrator,
                and a number may be cancelled if the payment
                cannot be verified.
              </small>
            </div>

            <div className="pending-info">
              <div>
                <b>✓</b>
                Registration submitted
              </div>

              <div>
                <b>✓</b>
                Payment receipt received
              </div>

              <div>
                <b>◯</b>
                Payment verification pending
              </div>

              <div>
                <b>◯</b>
                Registration confirmation pending
              </div>
            </div>

            <p className="small-note">
              Please save your Tracking ID. The administrator
              will review your payment and registration.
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
        <header className="topbar">
          <div className="r-logo">R</div>

          <div>
            <h3>RCCG RIVERS PROVINCE 25</h3>
            <p>
              Junior Church · December CampOut 2026
            </p>
          </div>
        </header>

        <section className="registration-title">
          <span className="camp-label">
            DECEMBER CAMPOUT 2026
          </span>

          <h1>REGISTRATION FORM</h1>

          <p>
            Step {step} of {steps.length}
          </p>

          <div className="progress">
            {steps.map((_, index) => (
              <span
                key={index}
                className={
                  index + 1 <= step
                    ? "active"
                    : ""
                }
              />
            ))}
          </div>
        </section>

        <section className="form-card">
          {step === 1 && (
            <>
              <div className="section-heading">
                <div className="number">1</div>

                <div>
                  <h2>
                    PARTICIPANT INFORMATION
                  </h2>

                  <p>
                    Tell us about the person attending
                    camp.
                  </p>
                </div>
              </div>

              <div className="field">
                <label>
                  FULL NAME <b>*</b>
                </label>

                <input
                  type="text"
                  placeholder="Enter full name"
                  value={form.fullName}
                  onChange={(event) =>
                    updateField(
                      "fullName",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>ADDRESS</label>

                <textarea
                  placeholder="Enter your address"
                  value={form.address}
                  onChange={(event) =>
                    updateField(
                      "address",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>
                  PHONE NUMBER <b>*</b>
                </label>

                <input
                  type="tel"
                  placeholder="0803 000 0000"
                  value={form.phone}
                  onChange={(event) =>
                    updateField(
                      "phone",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>
                  AGE <b>*</b>
                </label>

                <div className="age-list">
                  {AGE_GROUPS.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={
                        age === item
                          ? "age selected"
                          : "age"
                      }
                      onClick={() =>
                        setAge(item)
                      }
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="section-heading">
                <div className="number">2</div>

                <div>
                  <h2>
                    CHURCH INFORMATION
                  </h2>

                  <p>
                    Tell us about your church.
                  </p>
                </div>
              </div>

              <div className="field">
                <label>ZONE</label>

                <input
                  type="text"
                  placeholder="Enter Zone Name"
                  value={form.churchName}
                  onChange={(event) =>
                    updateField(
                      "churchName",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>PARISH</label>

                <input
                  type="text"
                  placeholder="Enter parish name"
                  value={form.parish}
                  onChange={(event) =>
                    updateField(
                      "parish",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>
                  COORDINATOR NAME
                </label>

                <input
                  type="text"
                  placeholder="Coordinator name"
                  value={form.coordinatorName}
                  onChange={(event) =>
                    updateField(
                      "coordinatorName",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>
                  COORDINATOR PHONE
                </label>

                <input
                  type="tel"
                  placeholder="0803 000 0000"
                  value={form.coordinatorPhone}
                  onChange={(event) =>
                    updateField(
                      "coordinatorPhone",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>DEPARTMENT</label>

                <input
                  type="text"
                  placeholder="Department"
                  value={form.department}
                  onChange={(event) =>
                    updateField(
                      "department",
                      event.target.value
                    )
                  }
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="section-heading">
                <div className="number">3</div>

                <div>
                  <h2>
                    GUARDIAN INFORMATION
                  </h2>

                  <p>
                    Parent or guardian contact details.
                  </p>
                </div>
              </div>

              <div className="field">
                <label>GUARDIAN NAME</label>

                <input
                  type="text"
                  placeholder="Guardian name"
                  value={form.guardianName}
                  onChange={(event) =>
                    updateField(
                      "guardianName",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>RELATIONSHIP</label>

                <input
                  type="text"
                  placeholder="Mother, Father, Guardian..."
                  value={form.relationship}
                  onChange={(event) =>
                    updateField(
                      "relationship",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>GUARDIAN CONTACT</label>

                <input
                  type="tel"
                  placeholder="0803 000 0000"
                  value={form.guardianPhone}
                  onChange={(event) =>
                    updateField(
                      "guardianPhone",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>EMERGENCY CONTACT</label>

                <input
                  type="tel"
                  placeholder="Emergency phone number"
                  value={form.emergencyContact}
                  onChange={(event) =>
                    updateField(
                      "emergencyContact",
                      event.target.value
                    )
                  }
                />
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="section-heading">
                <div className="number">4</div>

                <div>
                  <h2>
                    MEDICAL INFORMATION
                  </h2>

                  <p>
                    Provide relevant medical
                    information.
                  </p>
                </div>
              </div>

              <div className="field">
                <label>DISABILITY</label>

                <input
                  type="text"
                  placeholder="Disability"
                  value={form.disability}
                  onChange={(event) =>
                    updateField(
                      "disability",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>MEDICATIONS</label>

                <input
                  type="text"
                  placeholder="Medications"
                  value={form.medications}
                  onChange={(event) =>
                    updateField(
                      "medications",
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="field">
                <label>
                  SPECIAL NEEDS / DIETARY RESTRICTIONS
                </label>

                <input
                  type="text"
                  placeholder="Special needs / dietary restrictions"
                  value={
                    form.specialNeedsDietaryRestrictions
                  }
                  onChange={(event) =>
                    updateField(
                      "specialNeedsDietaryRestrictions",
                      event.target.value
                    )
                  }
                />
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className="section-heading">
                <div className="number">5</div>

                <div>
                  <h2>YOUR PHOTO</h2>

                  <p>
                    Upload a clear photo from your
                    gallery.
                  </p>
                </div>
              </div>

              <label className="upload-area">
                {photo ? (
                  <img
                    src={photo}
                    alt="Participant"
                  />
                ) : (
                  <>
                    <div className="upload-icon">
                      ↑
                    </div>

                    <strong>
                      Upload Your Photo
                    </strong>

                    <span>
                      Choose a photo from your
                      gallery
                    </span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhoto}
                />
              </label>
            </>
          )}

          {step === 6 && (
            <>
              <div className="section-heading">
                <div className="number">6</div>

                <div>
                  <h2>
                    PAYMENT VERIFICATION
                  </h2>

                  <p>
                    Pay ₦5,000 and upload your
                    payment receipt.
                  </p>
                </div>
              </div>

              <div className="payment-card">
                <span>
                  CAMPOUT REGISTRATION FEE
                </span>

                <strong>₦5,000</strong>

                <small>PER PERSON</small>
              </div>

              <div className="account-card">
                <div className="account-header">
                  <span className="account-icon">
                    ₦
                  </span>

                  <div>
                    <strong>
                      PAYMENT ACCOUNT
                    </strong>

                    <p>
                      Make your payment using the
                      details below.
                    </p>
                  </div>
                </div>

                <div className="account-details">
                  <div className="account-row">
                    <span>ACCOUNT NAME</span>

                    <strong>
                      Province 25 Junior Church
                    </strong>
                  </div>

                  <div className="account-row">
                    <span>
                      ACCOUNT NUMBER
                    </span>

                    <strong className="account-number">
                      2010106647
                    </strong>
                  </div>

                  <div className="account-row">
                    <span>BANK</span>

                    <strong>FCMB</strong>
                  </div>

                  <div className="account-row">
                    <span>BANK NAME</span>

                    <strong>
                      FIRST CITY MONUMENT BANK
                    </strong>
                  </div>
                </div>

                <div className="transfer-warning">
                  <strong>
                    ⚠ PAYMENT INSTRUCTION
                  </strong>

                  <p>
                    REGULAR BANKS AND OPAY ARE
                    ALLOWED. OTHER MICROFINANCE
                    BANKS CANNOT TRANSFER TO THIS
                    ACCOUNT - E.G. MONIEPOINT, KUDA,
                    PALMPAY ETC. ADD YOUR FULL NAME
                    AND AREA WHEN TRANSFERRING. THANK
                    YOU.
                  </p>

                  <small>
                    Please make sure your payment is
                    made to the account details shown
                    above before uploading your
                    receipt.
                  </small>
                </div>
              </div>

              <div className="field">
                <label>
                  PAYMENT RECEIPT <b>*</b>
                </label>

                <label className="receipt-upload">
                  <div className="upload-icon">
                    ↑
                  </div>

                  <strong>
                    {receipt
                      ? receipt.name
                      : "Upload Payment Receipt"}
                  </strong>

                  <span>
                    Select the receipt from your
                    gallery
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceipt}
                  />
                </label>
              </div>

              <div className="important-notice">
                <strong>IMPORTANT</strong>

                <p>
                  Your registration number will NOT
                  be generated until payment is
                  verified.
                </p>

                <p>
                  An administrator must first confirm
                  that your ₦5,000 payment is valid.
                </p>
              </div>
            </>
          )}

          <div className="buttons">
            {step > 1 && (
              <button
                type="button"
                className="back"
                onClick={previousStep}
                disabled={submitting}
              >
                ← Back
              </button>
            )}

            {step < 6 && (
              <button
                type="button"
                className="next"
                onClick={nextStep}
                disabled={submitting}
              >
                Continue →
              </button>
            )}

            {step === 6 && (
              <button
                type="button"
                className="submit"
                onClick={submitRegistration}
                disabled={submitting}
              >
                {submitting
                  ? "SUBMITTING..."
                  : "SUBMIT REGISTRATION"}
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;