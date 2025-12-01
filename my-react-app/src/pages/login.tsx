// src/pages/Login.tsx
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";

type FormValues = {
  email: string;
  password: string;
};

export default function Login() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>();
  const [loading, setLoading] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  // If already authenticated, redirect away from login
  useEffect(() => {
    try {
      const user = (authService as any).getCurrentUser?.();
      if (user) {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    setFirebaseError(null);

    try {
      // authService is plain JS; cast to any to avoid TS type errors
      const res = await (authService as any).login(data.email, data.password);

      // Optionally you can fetch ID token or user:
      // const token = await (authService as any).getIdToken?.();
      // console.log("token", token);

      // navigate to dashboard (or whatever route you prefer)
      navigate("/dashboard");
    } catch (err: any) {
      console.error("Login failed:", err);
      // Map common firebase auth error codes to friendly messages
      if (err && err.code) {
        switch (err.code) {
          case "auth/invalid-email":
            setFirebaseError("Invalid email format.");
            break;
          case "auth/user-not-found":
            setFirebaseError("No account found with this email.");
            break;
          case "auth/wrong-password":
            setFirebaseError("Incorrect password.");
            break;
          case "auth/too-many-requests":
            setFirebaseError("Too many attempts. Try again later.");
            break;
          case "auth/network-request-failed":
            setFirebaseError("Network error. Check your connection.");
            break;
          default:
            // If firebase gives a message field, show it
            setFirebaseError(err.message || "Login failed. Please try again.");
        }
      } else {
        setFirebaseError(err?.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: 440,
      margin: "64px auto",
      padding: 20,
      background: "#fff",
      borderRadius: 10,
      boxShadow: "0 6px 18px rgba(0,0,0,0.06)"
    }}>
      <h2 style={{ marginBottom: 16 }}>Sign in</h2>

      {firebaseError && (
        <div style={{
          background: "#fff0f0",
          color: "#9b2c2c",
          padding: 10,
          borderRadius: 6,
          marginBottom: 12
        }}>
          {firebaseError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", marginBottom: 6 }}>Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            {...register("email", { required: "Email is required" })}
            style={{ width: "100%", padding: 10, borderRadius: 6 }}
          />
          {errors.email && (
            <div style={{ color: "red", marginTop: 6 }}>{errors.email.message}</div>
          )}
        </div>

        <div style={{ marginBottom: 18 }}>
          <label style={{ display: "block", marginBottom: 6 }}>Password</label>
          <input
            type="password"
            placeholder="Your password"
            {...register("password", { required: "Password is required" })}
            style={{ width: "100%", padding: 10, borderRadius: 6 }}
          />
          {errors.password && (
            <div style={{ color: "red", marginTop: 6 }}>{errors.password.message}</div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: "none",
            background: "#2563eb",
            color: "#fff",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
