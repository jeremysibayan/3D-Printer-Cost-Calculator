"use client";

import React, { useState } from "react";
// import { Link, useNavigate } from "";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "./LoginPage.css";
import logo from "../../assets/loginLogo.png";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

import { useAuth } from "../../context/AuthContext";

function Login() {
  const { login } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    username_or_email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(formData);
      router.push("/build-cost");
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <img src={logo.src} alt="Login logo" />
        
      <h1>Log In</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="username_or_email">
            Username or Email
          </Label>

          <Input
            id="username_or_email"
            name="username_or_email"
            type="text"
            value={formData.username_or_email}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>

          <Input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Log In"}
        </Button>
      </form>

      <p>
        Do not have an account?{" "}
        <Link href="/register">Register here</Link>
      </p>
    </main>
  );
}

export default Login;