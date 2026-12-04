"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  createNewUser,
  getCurrentUserInfo,
  loginUser,
} from "../api/userApi";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const storedToken = window.localStorage.getItem("token");
  setToken(storedToken);
  if (!storedToken) setLoading(false);
}, []);

  // Restore the user's session when the application starts
  useEffect(() => {
    const loadCurrentUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userData = await getCurrentUserInfo();
        setUser(userData);
      } catch (error) {
        window.localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadCurrentUser();
  }, [token]);

  // Log in and save the returned JWT
  const login = async (loginData) => {
    const responseData = await loginUser(loginData);

    window.localStorage.setItem(
      "token",
      responseData.access_token
    );

    setToken(responseData.access_token);

    return responseData;
  };

  // Create a new account
  const register = async (userData) => {
    return await createNewUser(userData);
  };

  // Remove the saved token and current user
  const logout = () => {
    window.localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}