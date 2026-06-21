import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const name  = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    if (token && name) setUser({ token, name, email });
    setLoading(false);
  }, []);

  const login = (data) => {
    localStorage.setItem("token",     data.token);
    localStorage.setItem("userName",  data.name);
    localStorage.setItem("userEmail", data.email);
    setUser(data);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
