import api from "../api";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";
import "../styles/Form.css";

function Form({ route, method }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isLogin = method === "login";
  const title = isLogin ? "Login" : "Register";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await api.post(route, { username, password });

      if (isLogin) {
        // store tokens and go home
        if (res.data?.access) {
          localStorage.setItem(ACCESS_TOKEN, res.data.access);
          api.defaults.headers.common.Authorization = `Bearer ${res.data.access}`;
        }
        if (res.data?.refresh) {
          localStorage.setItem(REFRESH_TOKEN, res.data.refresh);
        }
        navigate("/");
      } else {
        // after successful registration, go to login
        navigate("/login");
      }
    } catch (error) {
      const data = error?.response?.data;
      const msg =
        typeof data === "string"
          ? data
          : data?.detail ||
            Object.entries(data || {})
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
              .join("\n") ||
            "Something went wrong. Please try again.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper d-flex align-items-center justify-content-center">
      <div className="card shadow auth-card">
        <div className="card-body p-4 p-md-5">
          <h1 className="h3 mb-4 text-center">{title}</h1>

          {errorMsg && (
            <div className="alert alert-danger" role="alert">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="needs-validation" noValidate>
            <div className="mb-3">
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                id="username"
                className="form-control"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="8 characters minimum"
                autoComplete="username"
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                className="form-control"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8 characters minimum"
                autoComplete={isLogin ? "current-password" : "new-password"}
                required
              />
            </div>

            <button
              className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
              type="submit"
              disabled={loading}
            >
              {loading && (
                <span
                  className="spinner-border spinner-border-sm"
                  aria-hidden="true"
                />
              )}
              <span>{title}</span>
            </button>
          </form>

          {isLogin ? (
            <button
              type="button"
              className="btn btn-outline-secondary w-100 mt-3"
              onClick={() => navigate("/register")}
            >
              Create an account
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-outline-secondary w-100 mt-3"
              onClick={() => navigate("/login")}
            >
              Already have an account? Log in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Form;
