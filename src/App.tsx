import { Routes, Route } from "react-router-dom";
import Splash from "./pages/Splash";
import Welcome from "./pages/Welcome";
import Dashboard from "./pages/Dashboard";

// ─────────────────────────────────────────────────────
// SmartGovernance · App root
// ─────────────────────────────────────────────────────
// Todas as telas adotam a identidade dark institucional
// (midnight + ciano + violeta). A paleta está formalizada
// no documento de arquitetura (Anexo A).
//
// Rotas:
//   /            → Splash (landing + login)
//   /login       → Splash (mesma tela)
//   /welcome     → Welcome (pós-login)
//   /dashboard   → Dashboard (operacional)
//
// A partir da Etapa 3 do PLANO.md:
//   - <AuthGuard> redirecionará rotas privadas para /login se sem sessão
//   - Splash plugará com supabase.auth.signInWithPassword
//   - <ModuleGuard> bloqueará rotas de módulo não contratado
// ─────────────────────────────────────────────────────
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Splash />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/dashboard" element={<Dashboard />} />
      {/* Placeholders futuros (Etapas 5–10):
          <Route path="/painel/instrumentos" element={<Instruments />} />
          <Route path="/painel/instrumentos/:id" element={<InstrumentTimeline />} />
          <Route path="/painel/alertas" element={<Alerts />} />
          <Route path="/painel/diagnostico" element={<Diagnostic />} />
          <Route path="/upgrade" element={<Upgrade />} />
      */}
    </Routes>
  );
}
