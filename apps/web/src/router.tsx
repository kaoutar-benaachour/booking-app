import { createBrowserRouter } from "react-router";
import { RootLayout } from "@/components/layout/root-layout";
import { RequireAuth } from "@/features/auth/require-auth";
import { AppointmentsPage } from "@/pages/appointments-page";
import { DoctorsPage } from "@/pages/doctors-page";
import { HomePage } from "@/pages/home-page";
import { LoginPage } from "@/pages/login-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { RegisterPage } from "@/pages/register-page";

export const routes = [
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/doctors", element: <DoctorsPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      {
        element: <RequireAuth roles={["CLIENT"]} />,
        children: [{ path: "/appointments", element: <AppointmentsPage /> }],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
