import { Routes, Route, Navigate } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Dashboard from "./pages/Dashboard";

// ─────────────────────────────────────────────────────
// SmartGovernance · App root
// ─────────────────────────────────────────────────────
// Todas as telas adotam a identidade dark institucional
// (midnight + ciano + violeta). A paleta está formalizada
// no documento de arquitetura (Anexo A).
// ─────────────────────────────────────────────────────
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/welcome" replace />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/dashboard" element={<Dashboard />} />
      {/* Placeholders futuros:
          <Route path="/login" element={<Login />} />
          <Route path="/instrumentos" element={<Instruments />} />
          <Route path="/instrumentos/:id" element={<InstrumentTimeline />} />
          <Route path="/alertas" element={<Alerts />} />
          <Route path="/diagnostico" element={<Diagnostic />} />
      */}
    </Routes>
  );
}
