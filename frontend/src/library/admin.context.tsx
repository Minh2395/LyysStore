"use client";

import { createContext, useContext, useEffect, useState } from "react";

type AdminTheme = "light" | "dark";

interface IAdminContext {
  collapseMenu: boolean;
  setCollapseMenu: (v: boolean) => void;
  theme: AdminTheme;
  setTheme: (theme: AdminTheme) => void;
}

const AdminContext = createContext<IAdminContext | undefined>(undefined);

export const AdminContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [collapseMenu, setCollapseMenu] = useState(false);
  const [theme, setTheme] = useState<AdminTheme>("light");

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("lyys-admin-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      const timer = window.setTimeout(() => setTheme(savedTheme), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  const updateTheme = (nextTheme: AdminTheme) => {
    setTheme(nextTheme);
    window.localStorage.setItem("lyys-admin-theme", nextTheme);
  };

  return (
    <AdminContext.Provider
      value={{ collapseMenu, setCollapseMenu, theme, setTheme: updateTheme }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdminContext = (): IAdminContext => {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error("useAdminContext must be used within AdminContextProvider");
  }

  return context;
};
