"use client";

import React, { 
  useEffect, 
  useState,
} from "react";

import { 
  getCurrentUserInfo, 
  updateCurrentUserInfo,
  uploadProfilePicture, 
} from "../../api/userApi";

import "./Profile.css";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { toast } from "sonner";

const EMPTY_ADDRESS = {
  street: "",
  city: "",
  state: "",
  zip_code: "",
  country: "US",
};

function Profile() {
  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
  });

  const [addressData, setAddressData] = useState(EMPTY_ADDRESS);
  const { logout } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const syncFormState = (userData) => {
    setFormData({
      username: userData.username || "",
      email: userData.email || "",
    });

    setAddressData({
      street: userData.address?.street || "",
      city: userData.address?.city || "",
      state: userData.address?.state || "",
      zip_code: userData.address?.zip_code || "",
      country: userData.address?.country || "US",
    });
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const userData = await getCurrentUserInfo();

        setProfile(userData);
        syncFormState(userData);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load profile information."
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

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setAddressData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const handleProfilePictureChange = async (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setUploadingPicture(true);
    setError("");

    try {
      const updatedUser =
        await uploadProfilePicture(selectedFile);

      setProfile(updatedUser);
      toast.success("Profile picture updated");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to upload profile picture."
      );
    } finally {
      setUploadingPicture(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const trimmedAddress = {
      street: addressData.street.trim(),
      city: addressData.city.trim(),
      state: addressData.state.trim(),
      zip_code: addressData.zip_code.trim(),
      country: (addressData.country || "US").trim() || "US",
    };

    const hasAnyAddressInput = Boolean(
      trimmedAddress.street ||
        trimmedAddress.city ||
        trimmedAddress.state ||
        trimmedAddress.zip_code
    );

    const payload = {
      ...formData,
      ...(hasAnyAddressInput || profile?.address
        ? { address: trimmedAddress }
        : {}),
    };

    try {
      const updatedUser = await updateCurrentUserInfo(
        profile.id,
        payload
      );

      setProfile(updatedUser);
      syncFormState(updatedUser);
      toast.success("Profile updated successfully");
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

          <label className="profile-avatar-upload">
            {profile.profile_image_url ? (
              <img
                src={profile.profile_image_url}
                alt={`${profile.username}'s profile`}
                className="profile-avatar-image"
              />
            ) : (
              <span>
                {profile.username?.charAt(0).toUpperCase()}
              </span>
            )}

            <span className="profile-avatar-overlay">
              {uploadingPicture ? "Uploading..." : "Change"}
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleProfilePictureChange}
              disabled={uploadingPicture}
            />
          </label>

          <div>
            <h1>My Profile</h1>
            <p>Manage your account information.</p>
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

        <form className="profile-form" onSubmit={handleSubmit}>
          <fieldset className="profile-address-section profile-account-section">
            <legend>Account Information</legend>

            <div className="profile-role-box">
              <span>Account Type | {profile.role}</span>
            </div>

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
          </fieldset>

          <fieldset className="profile-address-section">
            <legend>Address</legend>

            <div>
              <Label htmlFor="street">Street Address</Label>
              <Input
                id="street"
                name="street"
                type="text"
                placeholder="123 Main St"
                value={addressData.street}
                onChange={handleAddressChange}
              />
            </div>

            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                name="city"
                type="text"
                placeholder="San Diego"
                value={addressData.city}
                onChange={handleAddressChange}
              />
            </div>

            <div>
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                name="state"
                type="text"
                placeholder="CA"
                value={addressData.state}
                onChange={handleAddressChange}
              />
            </div>

            <div>
              <Label htmlFor="zip_code">ZIP Code</Label>
              <Input
                id="zip_code"
                name="zip_code"
                type="text"
                placeholder="92182"
                value={addressData.zip_code}
                onChange={handleAddressChange}
              />
            </div>

            <div>
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                name="country"
                type="text"
                placeholder="US"
                value={addressData.country}
                onChange={handleAddressChange}
              />
            </div>

            {(profile.address?.latitude != null ||
              profile.address?.longitude != null) && (
              <p className="profile-coords-note">
                Coordinates: {profile.address.latitude},{" "}
                {profile.address.longitude}
              </p>
            )}
          </fieldset>

          <div className="profile-actions">
            <Button
              variant="default"
              type="submit"
              disabled={saving}
            >
              <span className="button-icon" aria-hidden="true">
                ✓
              </span>
              {saving ? "Saving..." : "Save Changes"}
            </Button>

            <Button
              type="button"
              variant="delete_button"
              onClick={handleLogout}
            >
              <span className="button-icon" aria-hidden="true">
                ⎋
              </span>
              Log Out
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Profile;