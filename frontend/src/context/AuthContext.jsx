import { useState, useEffect, createContext, useContext } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));

    useEffect(() => {
        if (!localStorage.getItem("token")) return;

        const fetchMe = async () => {
            try {
                const response = await api.get("/auth/me");
                if (response.data?.user) {
                    setUser(response.data.user);
                }
            } catch (err) {
                console.error("Failed to fetch user session:", err);
                // Only drop the session if the server rejected it. If the server was
                // simply unreachable, keep the token so a refresh can restore it.
                if (err.response) {
                    localStorage.removeItem("token");
                    setToken(null);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchMe();
    }, []);

    // Tabs share one saved login. If it changes in another tab, reload so this one
    // doesn't keep showing the old account while acting as the new one.
    useEffect(() => {
        const onStorage = (event) => {
            if (event.key === "token" && event.newValue !== event.oldValue) window.location.reload();
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const login = (userData, jwt) => {
        localStorage.setItem("token", jwt);
        setUser(userData);
        setToken(jwt);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
        setToken(null);
    };

    const updateUser = (updatedUserData) => {
        setUser((prev) => ({ ...prev, ...updatedUserData }));
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
