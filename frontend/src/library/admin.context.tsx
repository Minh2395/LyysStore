"use client";

import { createContext, useContext, useEffect, useState } from "react";

type AdminTheme = "light" | "dark";

interface IAdminContext {
  collapseMenu: boolean;
  setCollapseMenu: (v: boolean) => void;
  isMobile: boolean;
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
  const [isMobile, setIsMobile] = useState(false);
  const [theme, setTheme] = useState<AdminTheme>("light");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    let previousMobile = false;
    const updateViewport = () => {
      const mobile = mediaQuery.matches;
      setIsMobile(mobile);
      if (mobile !== previousMobile) setCollapseMenu(false);
      previousMobile = mobile;
    };
    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);

    const savedTheme = window.localStorage.getItem("lyys-admin-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      const timer = window.setTimeout(() => setTheme(savedTheme), 0);
      return () => {
        window.clearTimeout(timer);
        mediaQuery.removeEventListener("change", updateViewport);
      };
    }
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  const updateTheme = (nextTheme: AdminTheme) => {
    setTheme(nextTheme);
    window.localStorage.setItem("lyys-admin-theme", nextTheme);
  };

  return (
    <AdminContext.Provider
      value={{
        collapseMenu,
        setCollapseMenu,
        isMobile,
        theme,
        setTheme: updateTheme,
      }}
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
