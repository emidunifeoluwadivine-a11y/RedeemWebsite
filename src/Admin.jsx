import React, { useState } from "react";
import Admin from "./admin/Admin";
import AdminRegister from "./admin/AdminRegister";
import "./App.css";
import { supabase } from "./supabase";

function App() {
  const [step, setStep] = useState(1);

  // ADMIN REGISTER PAGE
  if (window.location.pathname === "/admin/register") {
    return <AdminRegister />;
  }

  // ADMIN DASHBOARD
  if (window.location.pathname === "/admin") {
    return <Admin />;
  }

  // Keep your existing public website below this point.
  // Your existing registration/public page code should remain here.

  return (
    <div>
      {/* YOUR EXISTING PUBLIC WEBSITE */}
      <h1>Province 25 Junior Church</h1>

      {/* Keep the rest of your existing App.jsx public registration code here */}
    </div>
  );
}

export default App;