import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function PublicLayout() {
  return (
    <div className="public-site-shell site-shell" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#fff' }}>
      <Navbar />
      <main style={{ flex: 1, paddingTop: 68 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
