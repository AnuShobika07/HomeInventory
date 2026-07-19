import { createContext, useState, useEffect } from "react";
import { loginUser, registerUser as apiRegisterUser } from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in on application startup
    const savedToken = localStorage.getItem("token");
    const savedName = localStorage.getItem("userName");

    if (savedToken && savedName) {
      setToken(savedToken);
      setUser({ name: savedName });
    }
    setLoading(false);
  }, []);

  const login = async (loginData) => {
    setLoading(true);
    try {
      const response = await loginUser(loginData);
      localStorage.setItem("token", response.token);
      localStorage.setItem("userName", response.name);
      setToken(response.token);
      setUser({ name: response.name, email: response.email });
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (registerData) => {
    setLoading(true);
    try {
      const response = await apiRegisterUser(registerData);
      localStorage.setItem("token", response.token);
      localStorage.setItem("userName", response.name);
      setToken(response.token);
      setUser({ name: response.name, email: response.email });
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
