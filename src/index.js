import React from "react";
import ReactDOM from "react-dom/client";
import { IconContext } from "@phosphor-icons/react";

import App from "./app/App";
import "./index.css";

import { ToastProvider } from "./shared/context/ToastContext";
import { ThemeProvider } from "./shared/context/ThemeContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* bold: garisnya seimbang dengan huruf di ukuran 16–20px */}
    <IconContext.Provider value={{ weight: "bold" }}>
      <ThemeProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ThemeProvider>
    </IconContext.Provider>
  </React.StrictMode>
);
