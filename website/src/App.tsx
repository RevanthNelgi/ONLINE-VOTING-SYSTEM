import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Login from "./pages/Login";
import Vote from "./pages/Vote";
import OtpVerify from "./pages/OtpVerify";
import Success from "./pages/Success";
import NotFound from "./pages/NotFound";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

const queryClient = new QueryClient();

// Route Guards
const StudentRoute = ({ children }: { children: JSX.Element }) => {
  const voter = sessionStorage.getItem("voter");
  return voter ? children : <Navigate to="/" />;
};

const AdminRoute = ({ children }: { children: JSX.Element }) => {
  const admin = sessionStorage.getItem("admin");
  return admin ? children : <Navigate to="/admin-login" />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public / Student Login */}
          <Route path="/" element={<Login />} />
          
          {/* Student Routes */}
          <Route path="/vote" element={<StudentRoute><Vote /></StudentRoute>} />
          <Route path="/otp" element={<StudentRoute><OtpVerify /></StudentRoute>} />
          <Route path="/success" element={<StudentRoute><Success /></StudentRoute>} />
          
          {/* Admin Routes */}
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
