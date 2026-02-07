import React, { useState, useEffect } from 'react';
import { sheltersAPI, assignmentsAPI, citizensAPI } from '../api/api';
import './Dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCitizens: 0,
    assignedCount: 0,
    unassignedCount: 0,
    occupancyRate: 0,
    fullShelters: 0,
    criticalAlerts: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('Dashboard mounting...');
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      console.log('Starting dashboard data fetch...');
      setLoading(true);
      setError(null);
      
      // Fetch shelters
      const sheltersRes = await sheltersAPI.getAll();
      console.log('Shelters response:', sheltersRes);
      
      const shelters = sheltersRes.data.data || [];
      const totalCitizens = shelters.reduce((sum, s) => sum + (s.current_occupancy || 0), 0);
      const occupancyRate = shelters.reduce((sum, s) => sum + ((s.current_occupancy || 0) / s.max_capacity * 100), 0) / (shelters.length || 1);
      const fullShelters = shelters.filter(s => s.current_occupancy >= s.max_capacity).length;
      
      setStats({
        totalCitizens: totalCitizens,
        assignedCount: totalCitizens,
        unassignedCount: 0,
        occupancyRate: occupancyRate.toFixed(1),
        fullShelters: fullShelters,
        criticalAlerts: fullShelters > 0 ? [{ type: 'danger', message: `🚨 ${fullShelters} shelters at full capacity` }] : []
      });
      
      setLoading(false);
    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div className="dashboard">
        <div style={{ padding: '40px', textAlign: 'center', color: '#e74c3c' }}>
          <h2>⚠️ Error Loading Dashboard</h2>
          <p>{error}</p>
          <button onClick={fetchDashboardData} style={{ marginTop: '20px', padding: '10px 20px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard">
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <h2>Loading Dashboard...</h2>
        </div>
      </div>
    );
  }

  const getShelterStatusColor = (occupancy) => {
    if (occupancy >= 100) return '#e74c3c';
    if (occupancy >= 75) return '#f39c12';
    if (occupancy >= 50) return '#f1c40f';
    return '#27ae60';
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 System Dashboard</h1>
        <button className="refresh-btn" onClick={fetchDashboardData} disabled={loading}>
          {loading ? '⟳ Refreshing...' : '⟳ Refresh'}
        </button>
      </div>

      {stats.criticalAlerts.length > 0 && (
        <div className="alerts-section">
          {stats.criticalAlerts.map((alert, idx) => (
            <div key={idx} className={`alert alert-${alert.type}`}>
              {alert.message}
            </div>
          ))}
        </div>
      )}

      <div className="statistics-grid">
        <div className="stat-card primary">
          <div className="stat-number">{stats.totalCitizens}</div>
          <div className="stat-label">Total Citizens</div>
          <div className="stat-subtext">In shelters</div>
        </div>

        <div className="stat-card success">
          <div className="stat-number">{stats.assignedCount}</div>
          <div className="stat-label">Assigned</div>
          <div className="stat-subtext">{stats.occupancyRate}% occupancy</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-number">{stats.fullShelters}</div>
          <div className="stat-label">Full Shelters</div>
          <div className="stat-subtext">At capacity</div>
        </div>
      </div>

      <div className="occupancy-card">
        <h2>System Occupancy Rate</h2>
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ 
                width: `${stats.occupancyRate}%`,
                backgroundColor: getShelterStatusColor(stats.occupancyRate)
              }}
            />
          </div>
          <div className="progress-text">{stats.occupancyRate}%</div>
        </div>
      </div>

      <div className="system-health">
        <h2>System Health</h2>
        <div className="health-items">
          <div className={`health-item ${stats.fullShelters < 2 ? 'good' : 'warning'}`}>
            <span>Shelter Capacity</span>
            <span>{stats.fullShelters < 2 ? '✅ Normal' : '⚠️ Critical'}</span>
          </div>
          <div className={`health-item ${stats.occupancyRate < 90 ? 'good' : 'warning'}`}>
            <span>Overall Occupancy</span>
            <span>{stats.occupancyRate < 90 ? '✅ Normal' : '⚠️ High'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
