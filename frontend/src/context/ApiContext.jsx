import { createContext } from "react";

export const ApiContext = createContext();

const ApiProvider = ({ children }) => {

  const backendUrl = "http://localhost:3000";
  const authUrl = "http://localhost:3000/api/auth";

  return (
    <ApiContext.Provider value={{ backendUrl, authUrl }}>
      {children}
    </ApiContext.Provider>
  );
};

export default ApiProvider;