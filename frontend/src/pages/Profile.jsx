import { useState } from "react";
import { User, Lock, Save, LogOut } from "lucide-react";
import Page from "../components/Page";
import SafeImage from "../components/SafeImage";
import { Field, PasswordField } from "../components/Field";
import { Alert, Spinner } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLogout } from "../hooks/useLogout";
import { getErrorMessage } from "../lib/format";
import api from "../api/axios";

const EMPTY_PASSWORDS = { currentPassword: "", newPassword: "", confirmPassword: "" };

/** Form state plus the submit / saving / error handling both tabs need. */
const useSettingsForm = (initialValues, save, errorMessage) => {
  const [values, setValues] = useState(initialValues);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const bind = (name) => ({
    name,
    value: values[name],
    onChange: (e) => {
      setValues((prev) => ({ ...prev, [name]: e.target.value }));
      setError("");
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await save(values, () => setValues(initialValues));
    } catch (err) {
      console.error(errorMessage, err);
      setError(getErrorMessage(err, errorMessage));
    } finally {
      setSaving(false);
    }
  };

  return { values, bind, handleSubmit, saving, error, setError };
};

const ProfileForm = () => {
  const { user, updateUser } = useAuth();
  const showToast = useToast();
  const isArtisan = user.role === "artisan";

  const { bind, handleSubmit, saving, error } = useSettingsForm(
    {
      name: user.name || "",
      profileImage: user.profileImage || "",
      location: user.location || "",
      craft: user.craft || "",
      artForm: user.artForm || "",
      bio: user.bio || "",
      story: user.story || "",
      experience: user.experience || "",
      phone: user.phone || "",
      street: user.address?.street || "",
      city: user.address?.city || "",
      state: user.address?.state || "",
      pincode: user.address?.pincode || "",
    },
    async ({ street, city, state, pincode, ...profile }) => {
      const response = await api.patch("/auth/profile", { ...profile, address: { street, city, state, pincode } });
      if (response.data?.user) updateUser(response.data.user);
      showToast("Profile updated successfully!");
    },
    "Failed to update profile."
  );

  return (
    <form onSubmit={handleSubmit} className="panel-dark space-y-6 p-6 md:p-10">
      <h2 className="border-b border-white/[0.06] pb-4 font-display text-4xl">
        {isArtisan ? "Artisan Story & Details" : "Account Information"}
      </h2>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Field {...bind("name")} label="Full Name" required autoComplete="name" />
        <Field
          {...bind("profileImage")}
          label="Profile Image URL"
          type="url"
          placeholder="https://images.unsplash.com/..."
        />
      </div>

      {isArtisan && (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Field {...bind("location")} label="Location / Region" placeholder="e.g. Jaipur, Rajasthan" />
            <Field {...bind("experience")} label="Years of Experience" inputMode="numeric" placeholder="e.g. 24" />
            <Field {...bind("craft")} label="Craft Specialization" placeholder="e.g. Blue Pottery, Pashmina" />
            <Field {...bind("artForm")} label="Art Form" placeholder="e.g. Terracotta, Madhubani Painting" />
          </div>
          <Field
            {...bind("bio")}
            label="Short Bio / Tagline Quote"
            hint="Shown as a quote on your story card."
            placeholder="e.g. Every piece I make carries the timeless soul of my village."
          />
          <Field
            {...bind("story")}
            label="Full Artisan Heritage Story"
            as="textarea"
            rows={6}
            placeholder="Tell buyers about your heritage, your family tradition, the techniques you use, and what makes your craft unique..."
          />
        </>
      )}

      <div className="border-t border-white/[0.06] pt-6">
        <h3 className="eyebrow mb-5 text-gold">Contact & Default Address</h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field
            {...bind("phone")}
            label="Phone Number"
            type="tel"
            autoComplete="tel"
            pattern="[0-9+\s\-]{10,16}"
            title="Enter a phone number with at least 10 digits"
            placeholder="+91 98765 43210"
          />
          <Field {...bind("street")} label="Street Address" autoComplete="street-address" placeholder="Flat, Road / Area" />
          <Field {...bind("city")} label="City" autoComplete="address-level2" />
          <div className="grid grid-cols-2 gap-4">
            <Field {...bind("state")} label="State" autoComplete="address-level1" />
            <Field
              {...bind("pincode")}
              label="Pincode"
              inputMode="numeric"
              autoComplete="postal-code"
              pattern="[1-9][0-9]{5}"
              title="Enter a 6-digit pincode"
            />
          </div>
        </div>
      </div>

      <Alert>{error}</Alert>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn btn-gold w-full px-8 sm:w-auto">
          {saving ? <Spinner /> : <Save size={16} />}
          {saving ? "Saving Changes..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
};

const PasswordForm = () => {
  const showToast = useToast();
  const { values, bind, handleSubmit, saving, error, setError } = useSettingsForm(
    EMPTY_PASSWORDS,
    async (passwords, reset) => {
      await api.patch("/auth/change-password", passwords);
      reset();
      showToast("Password changed successfully!");
    },
    "Failed to change password."
  );

  const validateAndSubmit = (e) => {
    if (values.newPassword !== values.confirmPassword) {
      e.preventDefault();
      setError("New passwords do not match.");
      return;
    }
    handleSubmit(e);
  };

  return (
    <form onSubmit={validateAndSubmit} className="panel-dark max-w-xl space-y-5 p-6 md:p-10">
      <h2 className="border-b border-white/[0.06] pb-4 font-display text-4xl">Change Password</h2>
      <PasswordField {...bind("currentPassword")} label="Current Password" required autoComplete="current-password" />
      <PasswordField
        {...bind("newPassword")}
        label="New Password"
        hint="At least 6 characters."
        required
        minLength={6}
        autoComplete="new-password"
      />
      <PasswordField {...bind("confirmPassword")} label="Confirm New Password" required autoComplete="new-password" />
      <Alert>{error}</Alert>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={saving} className="btn btn-gold w-full px-8 sm:w-auto">
          {saving ? <Spinner /> : <Lock size={16} />}
          {saving ? "Updating Password..." : "Change Password"}
        </button>
      </div>
    </form>
  );
};

const Profile = () => {
  const { user } = useAuth();
  const logout = useLogout();
  const [activeTab, setActiveTab] = useState("profile");

  const tabs = [
    { id: "profile", label: user.role === "artisan" ? "Personal & Workshop" : "Personal Info", icon: User },
    { id: "security", label: "Security", icon: Lock },
  ];

  return (
    <Page title="Profile" tone="dark" width="max-w-[1100px]">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-gold/40 bg-panel-deep">
            <SafeImage
              src={user.profileImage}
              alt={user.name}
              fallback={<User size={30} />}
              fallbackClassName="text-gold"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="font-display text-4xl md:text-5xl">{user.name}</h1>
              <span className="rounded-full border border-gold/30 bg-gold/15 px-3 py-0.5 font-mono text-xs uppercase text-gold-light">
                {user.role}
              </span>
            </div>
            <p className="mt-0.5 truncate text-sm text-ash">{user.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="btn self-start border border-white/[0.08] bg-white/[0.02] px-4 py-2.5 text-xs text-red-400 hover:border-red-500/30 hover:bg-red-500/10"
        >
          <LogOut size={15} /> Logout
        </button>
      </div>

      <div role="tablist" className="mb-8 flex border-b border-white/[0.08]">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`-mb-px flex items-center gap-2 border-b-2 px-4 pb-3 text-sm font-medium transition sm:px-6 ${
              activeTab === id
                ? "border-gold text-gold-light"
                : "border-transparent text-ash hover:text-cream"
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {activeTab === "profile" ? <ProfileForm /> : <PasswordForm />}
    </Page>
  );
};

export default Profile;
