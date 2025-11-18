import './globals.css';
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="app-header">
          <div className="container">
            <h1>Shop Analyse Dashboard</h1>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="footer">
          <div className="container">
            <span>? {new Date().getFullYear()} Shop Analyse</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
