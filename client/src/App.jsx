import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Coaches from './pages/Coaches';
import Pricing from './pages/Pricing';
import ReviewWall from './pages/ReviewWall';
import AdminLogin from './admin/Login';
import AdminDashboard from './admin/Dashboard';
import LeadManage from './admin/LeadManage';
import Commission from './admin/Commission';
import ContentHub from './admin/ContentHub';
import AutoReplyRules from './admin/AutoReplyRules';
import Settings from './admin/Settings';
import AdminLayout from './admin/AdminLayout';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/coaches" element={<Coaches />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/reviews" element={<ReviewWall />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
        <Route path="/admin/leads" element={<AdminLayout><LeadManage /></AdminLayout>} />
        <Route path="/admin/commissions" element={<AdminLayout><Commission /></AdminLayout>} />
        <Route path="/admin/content-hub" element={<AdminLayout><ContentHub /></AdminLayout>} />
        <Route path="/admin/auto-reply" element={<AdminLayout><AutoReplyRules /></AdminLayout>} />
        <Route path="/admin/settings" element={<AdminLayout><Settings /></AdminLayout>} />
      </Routes>
    </BrowserRouter>
  );
}
