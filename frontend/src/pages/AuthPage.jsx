import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, Palette, ShoppingBag, User, Mail, Lock } from "lucide-react";
import Logo from "../components/Logo";
import { SlipRise } from "../components/Slip";
import { Field, PasswordField } from "../components/Field";
import { Alert, Loader, Spinner } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { getErrorMessage } from "../lib/format";
import api from "../api/axios";
import artisanArt from "../assets/artisan-cutout.webp";
import buyerArt from "../assets/buyer-cutout.webp";

const ROLES = [
    { id: "buyer", label: "Buyer", icon: ShoppingBag },
    { id: "artisan", label: "Artisan", icon: Palette },
];

const homeFor = (user) => (user.role === "artisan" ? "/artisan/dashboard" : "/marketplace");

const AuthPage = () => {
    const { state } = useLocation();
    const { user, loading: checkingSession, login } = useAuth();
    const showToast = useToast();

    const [role, setRole] = useState(state?.preferredRole || "buyer");
    const [isLogin, setIsLogin] = useState(state?.mode === "login");
    const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    usePageTitle(isLogin ? "Login" : "Create Account");

    if (checkingSession) {
        return <div className="min-h-screen bg-ink-soft"><Loader tone="dark" /></div>;
    }

    // Covers both a fresh login and visiting this page while signed in
    if (user) {
        return <Navigate to={state?.from || homeFor(user)} replace />;
    }

    const artisanSide = role === "artisan";

    const switchMode = (toLogin) => {
        setIsLogin(toLogin);
        setError("");
    };

    const bind = (name) => ({
        name,
        value: formData[name],
        onChange: (e) => {
            setFormData((prev) => ({ ...prev, [name]: e.target.value }));
            setError("");
        },
        required: true,
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!isLogin && formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            const credentials = { email: formData.email.trim(), password: formData.password };
            const { data } = isLogin
                ? await api.post("/auth/login", credentials)
                : await api.post("/auth/signup", { ...credentials, name: formData.name.trim(), role });

            // The API returns only a token, so fetch the account it belongs to
            const me = await api.get("/auth/me", {
                headers: { Authorization: `Bearer ${data.token}` },
            });

            login(me.data.user, data.token);
            // Name the account type, so landing in the shop instead of the studio makes sense
            const { name, role: accountRole } = me.data.user;
            const greeting = isLogin ? "Welcome back" : "Welcome to KalaSetu";
            showToast(`${greeting}, ${name}! You're signed in as ${accountRole === "artisan" ? "an artisan" : "a buyer"}.`);
        } catch (err) {
            console.error("Authentication error:", err);
            setError(getErrorMessage(err, "Something went wrong. Please try again."));
            setSubmitting(false);
        }
    };

    return (
        <div className="grid min-h-screen bg-ink text-cream lg:grid-cols-2">
            {/* POSTER: follows the chosen role */}
            <aside className="relative hidden overflow-hidden bg-gold text-ink lg:block">
                <div className="sticky top-0 flex h-screen flex-col justify-between gap-4 px-12 pt-12">
                    <p className="font-display text-[clamp(4rem,min(7.4vw,14vh),8rem)] leading-[1.04]">
                        {artisanSide ? "Show your" : "Find your"}
                        <br />
                        {artisanSide ? "craft" : "piece"}
                        <span className="ml-[0.25em] inline-block -rotate-6 font-brush text-[0.62em] text-clay-dark">
                            {artisanSide ? "to the world" : "of India"}
                        </span>
                    </p>
                    <img
                        key={role}
                        src={artisanSide ? artisanArt : buyerArt}
                        alt=""
                        className="mx-auto min-h-0 w-full flex-1 animate-page-in object-contain object-bottom pb-[4vh]"
                    />
                </div>
                <SlipRise className="h-[90px]! text-ink" />
            </aside>

            <div className="flex min-w-0 flex-col">
            {/* HEADER */}
            <header className="flex h-[76px] items-center justify-between px-5 md:px-12">
                <Link
                    to="/"
                    className="group flex w-20 items-center gap-2 font-mono text-[13px] uppercase text-dust transition hover:text-gold"
                >
                    <ArrowLeft size={17} className="transition group-hover:-translate-x-1" />
                    Home
                </Link>
                <Link to="/" >
                    <Logo className="text-4xl" accent="text-gold" />
                </Link>
                <div className="w-20" />
            </header>

            <main className="flex flex-1 items-center justify-center px-5 py-10">
                <div className="w-full max-w-[460px] animate-page-in">
                    <div className="mb-8">
                        <h1 className="font-display text-6xl md:text-7xl">
                            {isLogin ? "Welcome back." : "Begin your journey."}
                        </h1>
                        <p className="mt-3 text-sm text-dust">
                            {isLogin
                                ? "Sign in to continue your KalaSetu journey."
                                : "Become part of India's growing artisan community."}
                        </p>
                    </div>

                    <div>
                        {/* MODE */}
                        <div className="mb-7 flex border-b border-white/[0.08]">
                            {[
                                { label: "Create Account", login: false },
                                { label: "Login", login: true },
                            ].map((tab) => (
                                <button
                                    key={tab.label}
                                    type="button"
                                    aria-pressed={isLogin === tab.login}
                                    onClick={() => switchMode(tab.login)}
                                    className={`-mb-px flex-1 border-b-2 pb-3 font-mono text-[13px] uppercase transition ${
                                        isLogin === tab.login
                                            ? "border-gold text-gold-light"
                                            : "border-transparent text-ash hover:text-cream"
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* ROLE: only matters for new accounts */}
                            {!isLogin && (
                                <fieldset>
                                    <legend className="mb-3 font-mono text-xs uppercase text-dust">
                                        Join as
                                    </legend>
                                    <div className="grid grid-cols-2 gap-3">
                                        {ROLES.map(({ id, label, icon: Icon }) => (
                                            <button
                                                key={id}
                                                type="button"
                                                aria-pressed={role === id}
                                                onClick={() => setRole(id)}
                                                className={`flex items-center justify-center gap-2 rounded-full border-[1.5px] px-4 py-3.5 font-mono text-[13px] uppercase transition ${
                                                    role === id
                                                        ? "border-gold bg-gold text-ink"
                                                        : "border-white/25 text-dust hover:border-white/50"
                                                }`}
                                            >
                                                <Icon size={17} /> {label}
                                            </button>
                                        ))}
                                    </div>
                                </fieldset>
                            )}

                            {!isLogin && (
                                <Field
                                    {...bind("name")}
                                    label="Full Name"
                                    icon={User}
                                    autoComplete="name"
                                    placeholder="Enter your name"
                                />
                            )}
                            <Field
                                {...bind("email")}
                                label="Email Address"
                                type="email"
                                icon={Mail}
                                autoComplete="email"
                                placeholder="you@example.com"
                            />
                            <PasswordField
                                {...bind("password")}
                                label="Password"
                                icon={Lock}
                                minLength={isLogin ? undefined : 6}
                                hint={isLogin ? undefined : "At least 6 characters."}
                                autoComplete={isLogin ? "current-password" : "new-password"}
                                placeholder="Enter your password"
                            />
                            {!isLogin && (
                                <PasswordField
                                    {...bind("confirmPassword")}
                                    label="Confirm Password"
                                    icon={Lock}
                                    autoComplete="new-password"
                                    placeholder="Confirm your password"
                                />
                            )}

                            <Alert>{error}</Alert>

                            <button type="submit" disabled={submitting} className="btn btn-gold w-full">
                                {submitting && <Spinner />}
                                {submitting
                                    ? "Please wait..."
                                    : isLogin
                                      ? "Login"
                                      : `Create ${role === "artisan" ? "Artisan" : "Buyer"} Account`}
                                {!submitting && <ArrowRight size={16} />}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
            </div>
        </div>
    );
};

export default AuthPage;
