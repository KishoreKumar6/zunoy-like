import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./layout/Layout";
import Login from "./pages/Login";
import Apps from "./pages/Apps";
import Account from "./pages/Account";
import Billing from "./pages/Billing";
import Security from "./pages/Security";
import Support from "./pages/Support";
import Collaborations from "./pages/Collaborations";
import NotificationsPage from "./pages/NotificationsPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />

        {/* Protected Layout */}
        <Route element={<Layout />}>
          <Route path="/apps" element={<Apps />} />
          <Route path="/account" element={<Account />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/security" element={<Security />} />
          <Route path="/support" element={<Support />} />
          <Route path="/collaborations" element={<Collaborations />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

// npx @tailwindcss/cli -i ./src/input.css -o ./src/output.css --watch
