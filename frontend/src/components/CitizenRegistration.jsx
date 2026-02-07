import React, { useState, useEffect } from 'react';
import { citizensAPI } from '../api/api';
import './CitizenRegistration.css';

export default function CitizenRegistration() {
  const [citizens, setCitizens] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    health_status: 'healthy',
    citizen_type: 'general',
    family_size: '1',
    phone: '',
    address: ''
  });

  useEffect(() => {
    fetchCitizens();
  }, []);

  const fetchCitizens = () => {
    setLoading(true);
    citizensAPI.getAll()
      .then(response => {
        setCitizens(response.data.data || []);
      })
      .catch(error => {
        setMessage({ type: 'error', text: 'Error loading citizens: ' + error.message });
      })
      .finally(() => setLoading(false));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setLoading(true);
    
    citizensAPI.register({
      ...formData,
      age: parseInt(formData.age),
      family_size: parseInt(formData.family_size)
    })
      .then(response => {
        setMessage({ type: 'success', text: 'Citizen registered successfully!' });
        setFormData({
          name: '',
          age: '',
          health_status: 'healthy',
          citizen_type: 'general',
          family_size: '1',
          phone: '',
          address: ''
        });
        setShowForm(false);
        fetchCitizens();
      })
      .catch(error => {
        setMessage({ type: 'error', text: error.response?.data?.error || error.message });
      })
      .finally(() => setLoading(false));
  };

  const filteredCitizens = filterType === 'all' 
    ? citizens 
    : citizens.filter(citizen => citizen.citizen_type === filterType);

  const getHealthStatusBadge = (status) => {
    return <span className={`badge badge-${status === 'risk' ? 'danger' : 'success'}`}>
      {status === 'risk' ? 'Health Risk' : 'Healthy'}
    </span>;
  };

  const getCitizenTypeBadge = (type) => {
    const colors = {
      'general': 'primary',
      'risk_group': 'warning',
      'VIP': 'success'
    };
    return <span className={`badge badge-${colors[type]}`}>{type.replace('_', ' ').toUpperCase()}</span>;
  };

  return (
    <div className="citizen-registration">
      <div className="header">
        <h1>Citizen Registration</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'Register New Citizen'}
        </button>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)}>×</button>
        </div>
      )}

      {showForm && (
        <form className="registration-form" onSubmit={handleRegister}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Age *</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleInputChange}
                required
                min="0"
                max="150"
              />
            </div>

            <div className="form-group">
              <label>Health Status *</label>
              <select
                name="health_status"
                value={formData.health_status}
                onChange={handleInputChange}
              >
                <option value="healthy">Healthy</option>
                <option value="risk">Health Risk</option>
              </select>
            </div>

            <div className="form-group">
              <label>Citizen Type *</label>
              <select
                name="citizen_type"
                value={formData.citizen_type}
                onChange={handleInputChange}
              >
                <option value="general">General</option>
                <option value="risk_group">Risk Group</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Family Size</label>
              <input
                type="number"
                name="family_size"
                value={formData.family_size}
                onChange={handleInputChange}
                min="1"
              />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <button type="submit" className="btn btn-success" disabled={loading}>
            {loading ? 'Registering...' : 'Register Citizen'}
          </button>
        </form>
      )}

      <div className="filter-section">
        <label>Filter by Type:</label>
        <select 
          value={filterType} 
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">All Citizens ({citizens.length})</option>
          <option value="general">General ({citizens.filter(c => c.citizen_type === 'general').length})</option>
          <option value="risk_group">Risk Group ({citizens.filter(c => c.citizen_type === 'risk_group').length})</option>
          <option value="VIP">VIP ({citizens.filter(c => c.citizen_type === 'VIP').length})</option>
        </select>
      </div>

      {loading && <div className="spinner"></div>}

      {!loading && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Age</th>
              <th>Health Status</th>
              <th>Citizen Type</th>
              <th>Family Size</th>
              <th>Phone</th>
              <th>Registration Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredCitizens.map(citizen => (
              <tr key={citizen.citizen_id}>
                <td>{citizen.citizen_id}</td>
                <td>{citizen.name}</td>
                <td>{citizen.age}</td>
                <td>{getHealthStatusBadge(citizen.health_status)}</td>
                <td>{getCitizenTypeBadge(citizen.citizen_type)}</td>
                <td>{citizen.family_size}</td>
                <td>{citizen.phone || '-'}</td>
                <td>{new Date(citizen.registration_date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && filteredCitizens.length === 0 && (
        <div className="no-data">No citizens found</div>
      )}
    </div>
  );
}
