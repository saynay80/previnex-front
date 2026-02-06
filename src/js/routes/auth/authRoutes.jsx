import React from "react";
import Login from "@/modules/auth/Login";
import { useAuth } from "@/contexts/AuthContext";

const NotFount = React.lazy(() => import("@/modules/not_fount/NotFount"));
const ForgotPasswordPage = React.lazy(() => import("@/modules/auth/ForgotPassword"));
const VerifyCodePage = React.lazy(() => import("@/modules/auth/VerifyCode"));
const ResetPasswordPage = React.lazy(() => import("@/modules/auth/ResetPassword"));
const PreregistrationPage = React.lazy(() => import("@/modules/preregistration/PreregistrationPage"));

const Logout = () => {
  const { logout } = useAuth();
  logout();
  return null;
};

export const order = 10;

export const buildRoutes = (t) => ([
  { path: "/", component: Login, validatePermission: false },
  {
    path: "/login",
    component: Login,
    menuName: t("login"),
    menuIcon: "bi bi-box-arrow-in-right",
    validatePermission: false
  },
  {
    path: "/forgot-password",
    component: ForgotPasswordPage,
    menuName: t("forgot_password"),
    validatePermission: false
  },
  {
    path: "/verify-code",
    component: VerifyCodePage,
    menuName: t("verify_code"),
    validatePermission: false
  },
  {
    path: "/reset-password",
    component: ResetPasswordPage,
    menuName: t("reset_password"),
    validatePermission: false
  },
  { path: "/404", component: NotFount, validatePermission: false },
  {
    path: "/logout",
    component: Logout,
    menuName: t("logout"),
    menuIcon: "bi bi-box-arrow-right",
    validatePermission: false
  },
  {
    path: "/preregistration",
    component: PreregistrationPage,
    validatePermission: false
  }
]);

export default buildRoutes;
