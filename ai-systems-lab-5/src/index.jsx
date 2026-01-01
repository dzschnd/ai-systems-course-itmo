import React from 'react';
import { StrictMode } from 'react'
import './index.css'
import App from './App.jsx'
import {createRoot} from "react-dom/client";

createRoot(
    document.getElementById("app"),
).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
