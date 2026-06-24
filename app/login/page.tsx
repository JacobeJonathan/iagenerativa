import { loginAction, resetPasswordAction } from "@/app/actions/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="brand">
          <span className="brand-mark">AL</span>
          <span>Asistente Legal DPNNA</span>
        </div>
        <h1 style={{ marginTop: 30 }}>Iniciar sesión</h1>
        <p className="muted">Acceso al sistema de consulta y redacción jurídica.</p>
        {params.error && <div className="alert">{params.error === "inactive" ? "Su usuario está inactivo." : params.error}</div>}
        {params.message && <div className="alert">{params.message}</div>}
        <form action={loginAction} className="form" style={{ marginTop: 24 }}>
          <label>Correo institucional<input name="email" type="email" required /></label>
          <label>Contraseña<input name="password" type="password" required minLength={6} /></label>
          <button className="btn" type="submit">Ingresar</button>
        </form>
        <form action={resetPasswordAction} style={{ marginTop: 12 }}>
          <input name="email" type="email" required placeholder="Correo para recuperar contraseña" />
          <button className="btn btn-secondary" style={{ width: "100%", marginTop: 8 }}>Restablecer contraseña</button>
        </form>
      </section>
    </main>
  );
}
