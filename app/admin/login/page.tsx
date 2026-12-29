import { AdminLoginForm } from "@/src/features/dashboard/components/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <span>Amora Galeri</span>
        <h1>Photographer workspace</h1>
        <p>Masuk untuk mengelola booking, inquiry, dan cash flow.</p>
        <AdminLoginForm />
      </section>
    </main>
  );
}
