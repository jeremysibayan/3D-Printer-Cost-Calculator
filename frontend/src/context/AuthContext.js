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
  refreshAccessToken as refreshAccessTokenApi,
} from "../api/userApi";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const saveTokens = (tokenData) => {
    window.localStorage.setItem("token", tokenData.access_token);
    window.localStorage.setItem("refresh_token", tokenData.refresh_token);
    setToken(tokenData.access_token);
    setRefreshToken(tokenData.refresh_token);
  };

  const clearSession = () => {
    window.localStorage.removeItem("token");
    window.localStorage.removeItem("refresh_token");
    setToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  const refreshAccessToken = async () => {
    const storedRefreshToken = window.localStorage.getItem("refresh_token");

    if (!storedRefreshToken) {
      clearSession();
      return;
    }

    try {
      const tokenData = await refreshAccessTokenApi(storedRefreshToken);
      saveTokens(tokenData);
      return tokenData.access_token;
    } catch (error) {
      clearSession();
      return null;
    }
  };

  useEffect(() => {
    const restoreSession = async () => {
      let storedToken =
        window.localStorage.getItem("token");

      const storedRefreshToken =
        window.localStorage.getItem("refresh_token");

      if (!storedToken && !storedRefreshToken) {
        setLoading(false);
        return;
      }

      try {
        if (!storedToken && storedRefreshToken) {
          storedToken = await refreshAccessToken();
        }

        if (!storedToken) {
          setLoading(false);
          return;
        }

        setToken(storedToken);

        const userData = await getCurrentUserInfo();
        setUser(userData);
      } catch (error) {
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (loginData) => {
    const responseData = await loginUser(loginData);

    saveTokens(responseData);

    try {
      const userData = await getCurrentUserInfo();
      setUser(userData);
    } catch (error) {
      setUser(null);
    }

    return responseData;
  };

  const register = async (userData) => {
    return await createNewUser(userData);
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        refreshToken,
        user,
        loading,
        isAuthenticated: Boolean(token),
        login,
        register,
        logout,
        refreshAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}