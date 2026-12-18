import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/authService";

// CREATE CONTEXT
const AuthContext = createContext(null);

// AUTH PROVIDER
export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [loading, setLoading] = useState(true);

  // CHECK EXISTING LOGIN
  useEffect(() => {

    const checkAuth = async () => {

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();

        setUser(response.user);

      } catch (error) {

        localStorage.removeItem("token");
        setToken(null);
        setUser(null);

      } finally {
        setLoading(false);
      }
    };

    checkAuth();

  }, [token]);

  // REGISTER
  const register = async (userData) => {

    const response = await registerUser(userData);

    if (response.token) {
      localStorage.setItem("token", response.token);
      setToken(response.token);
      setUser(response.user || null);
    }

    return response;
  };

  // LOGIN
  const login = async (credentials) => {

    const response = await loginUser(credentials);

    const newToken = response.token;

    if (!newToken) {
      throw new Error("Authentication token not received");
    }

    localStorage.setItem("token", newToken);

    setToken(newToken);

    if (response.user) {
      setUser(response.user);
    } else {
      const userResponse = await getCurrentUser();
      setUser(userResponse.user);
    }

    return response;
  };

  // LOGOUT
  const logout = () => {

    localStorage.removeItem("token");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// CUSTOM HOOK
export const useAuth = () => {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};