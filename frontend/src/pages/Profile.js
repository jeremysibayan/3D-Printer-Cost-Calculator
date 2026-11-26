import React, { useEffect, useState } from "react";
import { getCurrentUserInfo, updateCurrentUserInfo, } from "../api/userApi";
import "./Profile.css";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
  });
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const userData = await getCurrentUserInfo();

        setProfile(userData);
        setFormData({
          username: userData.username || "",
          email: userData.email || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load profile information."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updatedUser = await updateCurrentUserInfo(
        profile.id,
        formData
      );

      setProfile(updatedUser);
      setFormData({
        username: updatedUser.username || "",
        email: updatedUser.email || "",
      });
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading profile...</p>;
  }

  if (!profile) {
    return <p>Profile information could not be loaded.</p>;
  }

  return (
  <section className="profile-page">
    <div className="profile-card">
      <div className="profile-header">
        <div className="profile-avatar">
          {profile.username?.charAt(0).toUpperCase()}
        </div>

        <div>
          <p className="profile-eyebrow">Account Settings</p>
          <h1>My Profile</h1>
          <p>Manage your PrintCost account information.</p>
        </div>
      </div>

      {error && (
        <p className="profile-message profile-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="profile-message profile-success" role="status">
          {message}
        </p>
      )}

      <div className="profile-account-type">
        <span>Account Type</span>
        <strong>{profile.role}</strong>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <Button className="profile-button" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </form>
      <Button
        type="button"
        className="profile-logout-button"
        onClick={handleLogout}
      >
        Log Out
      </Button>
    </div>
  </section>
  );
}

export default Profile;