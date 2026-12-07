import { createContext } from "react";

export const ApiContext = createContext();

const ApiProvider = ({ children }) => {
  const backendUrl =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
  const authUrl =
    import.meta.env.VITE_AUTH_URL || `${backendUrl}/api/auth`;

  return (
    <ApiContext.Provider value={{ backendUrl, authUrl }}>
      {children}
    </ApiContext.Provider>
  );
};

export default ApiProvider;
