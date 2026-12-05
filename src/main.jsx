import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/styles.css";
import "./styles/dashboard.css";
// responsive.css must stay last so its screen-size rules win
import "./styles/responsive.css";
import { startTableLabels } from "./lib/tableLabels";

startTableLabels(); // lets tables turn into labelled cards on phones

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
