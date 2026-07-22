import { createContext } from "react";

export const ApiContext = createContext();

const ApiProvider = ({ children }) => {

  const backendUrl = "http://localhost:3000";

  return (
    <ApiContext.Provider value={{ backendUrl }}>
      {children}
    </ApiContext.Provider>
  );
};

export default ApiProvider;