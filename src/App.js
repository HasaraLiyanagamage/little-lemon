import React, { useEffect } from "react";
import BookingForm from "./BookingForm";

// Import Google Fonts
const loadFonts = () => {
  const link1 = document.createElement('link');
  link1.href = 'https://fonts.googleapis.com/css2?family=Karla:wght@400;500;600;700&display=swap';
  link1.rel = 'stylesheet';
  
  const link2 = document.createElement('link');
  link2.href = 'https://fonts.googleapis.com/css2?family=Markazi+Text:wght@400;500;600;700&display=swap';
  link2.rel = 'stylesheet';
  
  document.head.appendChild(link1);
  document.head.appendChild(link2);
  
  return () => {
    document.head.removeChild(link1);
    document.head.removeChild(link2);
  };
};

export default function App() {
  useEffect(() => {
    const cleanup = loadFonts();
    return cleanup;
  }, []);

  return (
    <div className="app">
      <header className="site-header">
        <div className="container">
          <div className="header-content">
            <h1 className="site-title">Little Lemon</h1>
            <p className="lead">Table Reservation</p>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="container">
          <article aria-labelledby="form-heading" className="card animate-fade-in">
            <div className="card-header">
              <h2 id="form-heading">Book Your Table</h2>
              <p className="subtitle">Reserve your table at Little Lemon for an unforgettable dining experience.</p>
            </div>
            <div className="card-body">
              <p className="form-note">
                <span className="required-indicator">*</span> indicates a required field
              </p>
              <BookingForm />
            </div>
          </article>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <span className="footer-logo">🍋</span>
              <h3>Little Lemon</h3>
              <p>Mediterranean Cuisine</p>
            </div>
            <div className="footer-info">
              <p>123 Lemon Street, Chicago, IL 60601</p>
              <p>☎️ (555) 123-4567</p>
              <p>📧 info@littlelemon.com</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} Little Lemon. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
