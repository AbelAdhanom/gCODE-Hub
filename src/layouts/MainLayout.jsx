import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export default function MainLayout() {
  return (
    <div className="app-shell">
      <Header />
      <main className="app-shell__main container">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
