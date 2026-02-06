import React from "react";
import "../../../assets/css/login.css";

export default function AuthLayout({ children }) {
  return (
    <div className="align-items-center vh-100 ">
      <div className="login-wrapper">{children}</div>
    </div>
  );
}
