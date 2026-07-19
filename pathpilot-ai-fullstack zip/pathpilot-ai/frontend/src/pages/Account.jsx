import { useState, useRef } from "react";
import { Camera, X } from "lucide-react";
import apiClient, { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";

export default function Account() {
  const { user, refreshUser } = useAuth();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.full_name || "");
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  const [avatarError, setAvatarError] = useState("");
  const [avatarLoading, setAvatarLoading] = useState(false);

  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "", confirm_password: "" });
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarError("Please choose an image file.");
      return;
    }
    setAvatarError("");
    setAvatarLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      await apiClient.post("/auth/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshUser();
    } catch (err) {
      setAvatarError(extractErrorMessage(err));
    } finally {
      setAvatarLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarLoading(true);
    setAvatarError("");
    try {
      await apiClient.delete("/auth/me/avatar");
      await refreshUser();
    } catch (err) {
      setAvatarError(extractErrorMessage(err));
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    if (name.trim().length < 2) {
      setProfileError("Please enter your full name.");
      return;
    }
    setProfileLoading(true);
    try {
      await apiClient.patch("/auth/me", { full_name: name.trim() });
      await refreshUser();
      setProfileSuccess("Profile updated.");
    } catch (err) {
      setProfileError(extractErrorMessage(err));
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwError("New passwords don't match.");
      return;
    }
    setPwLoading(true);
    try {
      await apiClient.post("/auth/change-password", {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      setPwSuccess("Password updated.");
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      setPwError(extractErrorMessage(err));
    } finally {
      setPwLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-navy/15 dark:border-cream/15 px-4 py-2.5 text-sm outline-none focus:border-gold bg-white dark:bg-surface-dark text-navy dark:text-cream";

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-6 py-14">
      <h1 className="text-3xl font-display font-semibold text-navy dark:text-cream mb-1">Account details</h1>
      <p className="text-navy/60 dark:text-cream/60 mb-10">Manage your profile, photo, and password.</p>

      {/* Profile photo */}
      <div className="bg-white dark:bg-surface-dark rounded-2xl p-7 card-shadow border border-navy/5 dark:border-cream/10 mb-6">
        <h3 className="font-display font-semibold text-navy dark:text-cream mb-4">Profile photo</h3>
        <div className="flex items-center gap-6 flex-wrap">
          <Avatar name={user.full_name} avatarUrl={user.avatar_url} size="lg" />
          <div className="flex gap-3 flex-wrap">
            <button
              type="button"
              disabled={avatarLoading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 border border-navy/15 dark:border-cream/20 text-navy dark:text-cream font-semibold px-5 py-2.5 rounded-full hover:border-gold transition-colors disabled:opacity-60"
            >
              <Camera className="w-4 h-4" /> {avatarLoading ? "Uploading..." : "Upload photo"}
            </button>
            {user.avatar_url && (
              <button
                type="button"
                disabled={avatarLoading}
                onClick={handleRemoveAvatar}
                className="inline-flex items-center gap-2 border border-navy/15 dark:border-cream/20 text-navy dark:text-cream font-semibold px-5 py-2.5 rounded-full hover:border-red-400 hover:text-red-500 transition-colors disabled:opacity-60"
              >
                <X className="w-4 h-4" /> Remove photo
              </button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </div>
        </div>
        {avatarError && <p className="text-xs text-red-600 mt-3">{avatarError}</p>}
        <p className="text-xs text-navy/50 dark:text-cream/50 mt-3">Resized automatically on upload — stored on the server, not shared with anyone else.</p>
      </div>

      {/* Profile info */}
      <form onSubmit={handleUpdateProfile} className="bg-white dark:bg-surface-dark rounded-2xl p-7 card-shadow border border-navy/5 dark:border-cream/10 mb-6">
        <h3 className="font-display font-semibold text-navy dark:text-cream mb-4">Profile info</h3>
        {profileError && <div className="text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-4">{profileError}</div>}
        {profileSuccess && <div className="text-sm bg-mint/10 text-mint border border-mint/25 rounded-lg px-4 py-3 mb-4">{profileSuccess}</div>}
        <div className="mb-4">
          <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5">Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div className="mb-5">
          <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5">Email</label>
          <input value={user.email} disabled className={`${inputClass} opacity-60 cursor-not-allowed`} />
        </div>
        <button
          type="submit"
          disabled={profileLoading}
          className="bg-navy text-cream font-semibold px-6 py-2.5 rounded-full hover:bg-navy-light transition-colors disabled:opacity-60"
        >
          {profileLoading ? "Saving..." : "Save changes"}
        </button>
      </form>

      {/* Change password */}
      <form onSubmit={handleChangePassword} className="bg-white dark:bg-surface-dark rounded-2xl p-7 card-shadow border border-navy/5 dark:border-cream/10">
        <h3 className="font-display font-semibold text-navy dark:text-cream mb-4">Change password</h3>
        {pwError && <div className="text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-4">{pwError}</div>}
        {pwSuccess && <div className="text-sm bg-mint/10 text-mint border border-mint/25 rounded-lg px-4 py-3 mb-4">{pwSuccess}</div>}
        <div className="mb-4">
          <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5">Current password</label>
          <input
            type="password"
            value={pwForm.current_password}
            onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
            className={inputClass}
            placeholder="••••••••"
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5">New password</label>
          <input
            type="password"
            value={pwForm.new_password}
            onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
            className={inputClass}
            placeholder="At least 8 characters, with a letter and a number"
          />
        </div>
        <div className="mb-5">
          <label className="block text-sm font-medium text-navy dark:text-cream mb-1.5">Confirm new password</label>
          <input
            type="password"
            value={pwForm.confirm_password}
            onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
            className={inputClass}
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={pwLoading}
          className="bg-navy text-cream font-semibold px-6 py-2.5 rounded-full hover:bg-navy-light transition-colors disabled:opacity-60"
        >
          {pwLoading ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}
