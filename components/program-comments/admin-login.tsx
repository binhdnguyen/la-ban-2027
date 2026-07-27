"use client";

import { LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AdminClientError, loginAdmin } from "@/components/program-comments/admin-client";

const GENERIC_LOGIN_ERROR = "Không thể xác thực. Vui lòng kiểm tra mật khẩu và thử lại.";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await loginAdmin(password);
      router.refresh();
    } catch (caughtError) {
      if (caughtError instanceof AdminClientError && caughtError.code === "RATE_LIMITED") {
        const retry = caughtError.retryAfterSeconds;
        setError(retry === undefined ? "Vui lòng chờ rồi thử lại." : `Vui lòng thử lại sau ${retry} giây.`);
      } else {
        setError(GENERIC_LOGIN_ERROR);
      }
    } finally {
      // Credentials are transient component state only and are cleared after every response.
      setPassword("");
      setSubmitting(false);
    }
  }

  return (
    <section className="admin-login" aria-labelledby="admin-login-title">
      <div>
        <p className="eyebrow">Phiên quản trị bảo vệ</p>
        <h2 id="admin-login-title">Đăng nhập để kiểm duyệt</h2>
        <p>Chỉ dùng mật khẩu quản trị để xem và xử lý bình luận chương trình.</p>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="admin-password">Mật khẩu</label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={submitting}
          aria-describedby={error ? "admin-login-error" : undefined}
          aria-invalid={Boolean(error)}
          required
        />
        {error ? (
          <p id="admin-login-error" className="admin-feedback admin-feedback--error" role="alert">
            {error}
          </p>
        ) : null}
        <button className="button button--primary" type="submit" disabled={submitting}>
          <LogIn aria-hidden="true" />
          {submitting ? "Đang xác thực…" : "Đăng nhập"}
        </button>
      </form>
    </section>
  );
}
