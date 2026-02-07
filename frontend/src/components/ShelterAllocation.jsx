import React, { useState, useEffect } from 'react';
import { sheltersAPI, assignmentsAPI } from '../api/api';
import './ShelterAllocation.css';

export default function ShelterAllocation() {
  const [shelters, setShelters] = useState([]);
  const [unassignedCitizens, setUnassignedCitizens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [selectedCitizen, setSelectedCitizen] = useState(null);
  const [selectedShelter, setSelectedShelter] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      sheltersAPI.getAll(),
      assignmentsAPI.getUnassigned()
    ])
      .then(([sheltersRes, citizensRes]) => {
        setShelters(sheltersRes.data.data || []);
        setUnassignedCitizens(citizensRes.data.data || []);
      })
      .catch(error => {
        setMessage({ type: 'error', text: 'Error loading data: ' + error.message });
      })
      .finally(() => setLoading(false));
  };

  const handleAssign = () => {
    if (!selectedCitizen || !selectedShelter) {
      setMessage({ type: 'error', text: 'Please select both a citizen and a shelter' });
      return;
    }

    setLoading(true);
    assignmentsAPI.assign({
      citizen_id: selectedCitizen,
      shelter_id: selectedShelter
    })
      .then(response => {
        setMessage({ type: 'success', text: 'Citizen assigned successfully!' });
        setSelectedCitizen(null);
        setSelectedShelter(null);
        fetchData();
      })
      .catch(error => {
        setMessage({ type: 'error', text: error.response?.data?.error || error.message });
      })
      .finally(() => setLoading(false));
  };

  const getRiskLevelBadge = (level) => {
    const colors = {
      'low': 'success',
      'medium': 'warning',
      'high': 'danger'
    };
    return <span className={`badge badge-${colors[level]}`}>{level.toUpperCase()}</span>;
  };

  const getCapacityStatus = (current, max) => {
    const percentage = (current / max) * 100;
    const status = percentage >= 100 ? 'full' : percentage >= 75 ? 'high' : 'normal';
    return { percentage: Math.min(percentage, 100), status };
  };

  const getCitizenInfo = (id) => {
    return unassignedCitizens.find(c => c.citizen_id === parseInt(id));
  };

  const getShelterInfo = (id) => {
    return shelters.find(s => s.shelter_id === parseInt(id));
  };

  return (
    <div className="shelter-allocation">
      <div className="header">
        <h1>Shelter Allocation</h1>
        <div className="stats">
          <div className="stat">
            <span className="stat-label">Total Shelters</span>
            <span className="stat-value">{shelters.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Unassigned Citizens</span>
            <span className="stat-value">{unassignedCitizens.length}</span>
          </div>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)}>×</button>
        </div>
      )}

      <div className="allocation-section">
        <h2>Assign Citizen to Shelter</h2>
        <div className="allocation-form">
          <div className="form-group">
            <label>Select Citizen</label>
            <select 
              value={selectedCitizen || ''} 
              onChange={(e) => setSelectedCitizen(e.target.value)}
            >
              <option value="">-- Select a citizen --</option>
              {unassignedCitizens.map(citizen => (
                <option key={citizen.citizen_id} value={citizen.citizen_id}>
                  {citizen.name} (Age: {citizen.age}, Type: {citizen.citizen_type.replace('_', ' ')})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Select Shelter</label>
            <select 
              value={selectedShelter || ''} 
              onChange={(e) => setSelectedShelter(e.target.value)}
            >
              <option value="">-- Select a shelter --</option>
              {shelters.map(shelter => {
                const status = getCapacityStatus(shelter.current_occupancy || 0, shelter.max_capacity);
                const available = shelter.max_capacity - (shelter.current_occupancy || 0) > 0;
                return (
                  <option 
                    key={shelter.shelter_id} 
                    value={shelter.shelter_id}
                    disabled={!available}
                  >
                    {shelter.name} ({(shelter.current_occupancy || 0)}/{shelter.max_capacity}) 
                    {!available ? ' - FULL' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedCitizen && getCitizenInfo(selectedCitizen) && (
            <div className="citizen-preview">
              <h3>Citizen Details</h3>
              <p><strong>Name:</strong> {getCitizenInfo(selectedCitizen).name}</p>
              <p><strong>Age:</strong> {getCitizenInfo(selectedCitizen).age}</p>
              <p><strong>Health Status:</strong> <span className={`badge badge-${getCitizenInfo(selectedCitizen).health_status === 'risk' ? 'danger' : 'success'}`}>
                {getCitizenInfo(selectedCitizen).health_status}
              </span></p>
              <p><strong>Citizen Type:</strong> {getCitizenInfo(selectedCitizen).citizen_type.replace('_', ' ')}</p>
            </div>
          )}

          {selectedShelter && getShelterInfo(selectedShelter) && (
            <div className="shelter-preview">
              <h3>Shelter Details</h3>
              <p><strong>Name:</strong> {getShelterInfo(selectedShelter).name}</p>
              <p><strong>Location:</strong> {getShelterInfo(selectedShelter).location}</p>
              <p><strong>Risk Level:</strong> {getRiskLevelBadge(getShelterInfo(selectedShelter).risk_level)}</p>
              <p><strong>Capacity:</strong> {getShelterInfo(selectedShelter).current_occupancy || 0}/{getShelterInfo(selectedShelter).max_capacity}</p>
            </div>
          )}

          <button 
            className="btn btn-success"
            onClick={handleAssign}
            disabled={loading || !selectedCitizen || !selectedShelter}
          >
            {loading ? 'Assigning...' : 'Assign Citizen'}
          </button>
        </div>
      </div>

      <div className="shelters-section">
        <h2>Shelter Details & Occupancy</h2>
        {loading && <div className="spinner"></div>}
        {!loading && (
          <div className="shelters-grid">
            {shelters.map(shelter => {
              const { percentage, status } = getCapacityStatus(shelter.current_occupancy || 0, shelter.max_capacity);
              return (
                <div key={shelter.shelter_id} className={`shelter-card shelter-${status}`}>
                  <div className="shelter-header">
                    <h3>{shelter.name}</h3>
                    {getRiskLevelBadge(shelter.risk_level)}
                  </div>
                  <div className="shelter-info">
                    <p><strong>Location:</strong> {shelter.location}</p>
                    <p><strong>Contact:</strong> {shelter.contact_person || 'N/A'}</p>
                    <p><strong>Phone:</strong> {shelter.phone || 'N/A'}</p>
                  </div>
                  <div className="occupancy-section">
                    <div className="occupancy-label">
                      <span>Occupancy: <strong>{shelter.current_occupancy || 0}/{shelter.max_capacity}</strong></span>
                      <span className={`capacity-text ${status}`}>{percentage.toFixed(0)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress" style={{ width: `${percentage}%` }}></div>
                    </div>
                    {percentage >= 100 && (
                      <div className="full-warning">Shelter is at full capacity</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
