import React, { useState, useEffect } from 'react';
import { assignmentsAPI } from '../api/api';
import './AssignmentReport.css';

export default function AssignmentReport() {
  const [assignedCitizens, setAssignedCitizens] = useState([]);
  const [unassignedCitizens, setUnassignedCitizens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [activeTab, setActiveTab] = useState('assigned');

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = () => {
    setLoading(true);
    console.log('Fetching assignment report...');
    
    assignmentsAPI.getAssigned()
      .then(res => {
        console.log('Assigned citizens:', res.data);
        setAssignedCitizens(res.data.data || []);
      })
      .catch(error => {
        console.error('Error loading assigned:', error);
        setMessage({ type: 'error', text: 'Error loading assigned citizens: ' + error.message });
      });

    assignmentsAPI.getUnassigned()
      .then(res => {
        console.log('Unassigned citizens:', res.data);
        setUnassignedCitizens(res.data.data || []);
      })
      .catch(error => {
        console.error('Error loading unassigned:', error);
        setMessage({ type: 'error', text: 'Error loading unassigned citizens: ' + error.message });
      })
      .finally(() => {
        console.log('Report fetch complete');
        setLoading(false);
      });
  };

  const getCitizenTypeBadge = (type) => {
    const colors = {
      'general': 'primary',
      'risk_group': 'warning',
      'VIP': 'success'
    };
    return <span className={`badge badge-${colors[type]}`}>{type.replace('_', ' ').toUpperCase()}</span>;
  };

  const getHealthStatusBadge = (status) => {
    return <span className={`badge badge-${status === 'risk' ? 'danger' : 'success'}`}>
      {status === 'risk' ? 'Risk' : 'Healthy'}
    </span>;
  };

  const getAgePriority = (age) => {
    if (age < 13) return 'Child';
    if (age >= 65) return 'Elderly';
    return 'Adult';
  };

  return (
    <div className="assignment-report">
      <div className="header">
        <h1>Assignment Report</h1>
        <div className="summary">
          <div className="summary-card assigned">
            <div className="summary-number">{assignedCitizens.length}</div>
            <div className="summary-label">Citizens Assigned</div>
          </div>
          <div className="summary-card unassigned">
            <div className="summary-number">{unassignedCitizens.length}</div>
            <div className="summary-label">Citizens Unassigned</div>
          </div>
          <div className="summary-card total">
            <div className="summary-number">{assignedCitizens.length + unassignedCitizens.length}</div>
            <div className="summary-label">Total Citizens</div>
          </div>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)}>×</button>
        </div>
      )}

      <div className="tabs">
        <button 
          className={`tab-button ${activeTab === 'assigned' ? 'active' : ''}`}
          onClick={() => setActiveTab('assigned')}
        >
          Assigned ({assignedCitizens.length})
        </button>
        <button 
          className={`tab-button ${activeTab === 'unassigned' ? 'active' : ''}`}
          onClick={() => setActiveTab('unassigned')}
        >
          Unassigned ({unassignedCitizens.length})
        </button>
      </div>

      {loading && <div className="spinner"></div>}

      {!loading && activeTab === 'assigned' && (
        <div className="tab-content">
          <h2>Citizens with Shelter Assignment</h2>
          {assignedCitizens.length === 0 ? (
            <div className="no-data">No citizens assigned yet</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Priority</th>
                  <th>Type</th>
                  <th>Health Status</th>
                  <th>Assigned Shelter</th>
                  <th>Entry Date</th>
                </tr>
              </thead>
              <tbody>
                {assignedCitizens.map(citizen => (
                  <tr key={citizen.citizen_id}>
                    <td>{citizen.citizen_id}</td>
                    <td>{citizen.name}</td>
                    <td>{citizen.age}</td>
                    <td>
                      <span className={`priority-badge priority-${getAgePriority(citizen.age).toLowerCase()}`}>
                        {getAgePriority(citizen.age)}
                      </span>
                    </td>
                    <td>{getCitizenTypeBadge(citizen.citizen_type)}</td>
                    <td>{getHealthStatusBadge(citizen.health_status)}</td>
                    <td className="shelter-name">{citizen.shelter_name}</td>
                    <td>{new Date(citizen.entry_date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {!loading && activeTab === 'unassigned' && (
        <div className="tab-content">
          <h2>Citizens Without Shelter Assignment</h2>
          {unassignedCitizens.length === 0 ? (
            <div className="no-data success">All citizens have been assigned!</div>
          ) : (
            <div>
              <div className="unassigned-warning">
                <span className="warning-icon">⚠</span>
                <span>{unassignedCitizens.length} citizens still need shelter assignment</span>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Priority</th>
                    <th>Type</th>
                    <th>Health Status</th>
                    <th>Family Size</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {unassignedCitizens.map(citizen => (
                    <tr key={citizen.citizen_id} className="unassigned-row">
                      <td>{citizen.citizen_id}</td>
                      <td>{citizen.name}</td>
                      <td>{citizen.age}</td>
                      <td>
                        <span className={`priority-badge priority-${getAgePriority(citizen.age).toLowerCase()}`}>
                          {getAgePriority(citizen.age)}
                        </span>
                      </td>
                      <td>{getCitizenTypeBadge(citizen.citizen_type)}</td>
                      <td>{getHealthStatusBadge(citizen.health_status)}</td>
                      <td>{citizen.family_size}</td>
                      <td>{citizen.phone || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
