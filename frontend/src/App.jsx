import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import CitizenRegistration from './components/CitizenRegistration';
import ShelterAllocation from './components/ShelterAllocation';
import AssignmentReport from './components/AssignmentReport';
import './App.css';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'registration':
        return <CitizenRegistration />;
      case 'allocation':
        return <ShelterAllocation />;
      case 'report':
        return <AssignmentReport />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>🏚️ Emergency Shelter Allocation System</h1>
        </div>
        <ul className="navbar-menu">
          <li>
            <button 
              className={`nav-link ${currentPage === 'dashboard' ? 'active' : ''}`}
              onClick={() => setCurrentPage('dashboard')}
            >
              📊 Dashboard
            </button>
          </li>
          <li>
            <button 
              className={`nav-link ${currentPage === 'registration' ? 'active' : ''}`}
              onClick={() => setCurrentPage('registration')}
            >
              👥 Citizens Registration
            </button>
          </li>
          <li>
            <button 
              className={`nav-link ${currentPage === 'allocation' ? 'active' : ''}`}
              onClick={() => setCurrentPage('allocation')}
            >
              🏢 Shelter Allocation
            </button>
          </li>
          <li>
            <button 
              className={`nav-link ${currentPage === 'report' ? 'active' : ''}`}
              onClick={() => setCurrentPage('report')}
            >
              📋 Assignment Report
            </button>
          </li>
        </ul>
      </nav>

      <div className="container">
        {renderPage()}
      </div>

      <footer className="footer">
        <p>&copy; 2025 Emergency Shelter Allocation System. All rights reserved.</p>
      </footer>
    </div>
  );
}
