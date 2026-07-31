export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer" id="contact">
      <div className="footer__inner container">
        <p>&copy; {year} gCODE-HUB. All rights reserved.</p>
        <div className="footer__links">
          <a href="#services">Services</a>
          <a href="#courses">Courses</a>
          <a href="#testimonials">Testimonials</a>
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
        </div>
      </div>
    </footer>
  );
}
