// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import App from './App'
// import './index.css'

// createRoot(document.getElementById('root')!).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import AdditionalInputsDemo from "./pages/AdditionalInputsDemo"; // test import

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AdditionalInputsDemo /> {/* was: <App /> */}
  </StrictMode>,
);