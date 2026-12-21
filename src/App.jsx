import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import NowServingBanner from './components/NowServingBanner';
import Dashboard from './pages/Dashboard';
import GenerateToken from './pages/GenerateToken';
import MyToken from './pages/MyToken';
import QueueStatus from './pages/QueueStatus';
import AdminDashboard from './pages/AdminDashboard';
import About from './pages/About';
import Display from './pages/Display';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-container">
        <NowServingBanner />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/generate" element={<GenerateToken />} />
          <Route path="/my-token" element={<MyToken />} />
          <Route path="/queue" element={<QueueStatus />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/about" element={<About />} />
          <Route path="/display" element={<Display />} />
          <Route path="*" element={<div className="empty-state"><h1>Page not found</h1><a href="/">Return to dashboard</a></div>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
