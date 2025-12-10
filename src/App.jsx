import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SupervisorDashboard from "./pages/Dashboards/SupervisorDashboard";
import OperatorDashboard from "./pages/Dashboards/Operator/OperatorDashboard";
import ScientistDashboard from "./pages/Dashboards/ScientistDashboard/ScientistDashboard";
import DataEntryDashboard from "./pages/Dashboards/DataEntryDashboard";
import PPMSupervisorDashboard from "./pages/Dashboards/PPMSupervisor/PPMSupervisorDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard/supervisor" element={<SupervisorDashboard />} />
        <Route path="/dashboard/operator" element={<OperatorDashboard />} />
        {/* Remove the AutocollimatorDigital route - it's now handled internally */}
        <Route path="/dashboard/scientist" element={<ScientistDashboard />} />
        <Route path="/dashboard/data-entry" element={<DataEntryDashboard />} />
        <Route path="/dashboard/ppm-supervisor" element={<PPMSupervisorDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;