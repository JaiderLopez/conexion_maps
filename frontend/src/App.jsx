import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import { MapContainer } from './components/MapContainer'
import { AddPointModal } from './components/AddPointModal'

// Connect to backend
const socket = io('http://localhost:3001');

function App() {
  const [targets, setTargets] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCoords, setModalCoords] = useState(null);

  useEffect(() => {
    socket.on('initial-targets', (data) => setTargets(data));

    socket.on('target-added', (newTarget) => {
      setTargets(prev => [...prev.filter(t => t.id !== newTarget.id), newTarget]);
    });

    socket.on('target-removed', (targetId) => {
      setTargets(prev => prev.filter(t => t.id !== targetId));
    });

    socket.on('ping-result', (result) => {
      setTargets(prev => prev.map(t =>
        t.id === result.id ? { ...t, lastStatus: result.status, latency: result.latency } : t
      ));
    });

    return () => {
      socket.off('initial-targets');
      socket.off('target-added');
      socket.off('target-removed');
      socket.off('ping-result');
    };
  }, []);

  const handleMapClick = (latlng) => {
    setModalCoords(latlng);
    setIsModalOpen(true);
  };

  const handleAddPoint = (data) => {
    const newTarget = {
      id: Date.now().toString(),
      ...data,
      lat: modalCoords.lat,
      lng: modalCoords.lng
    };
    socket.emit('add-target', newTarget);
    setIsModalOpen(false);
  };

  const onlineCount = targets.filter(t => t.lastStatus === 'online').length;
  const offlineCount = targets.filter(t => t.lastStatus === 'offline').length;

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h1 className="sidebar-title">NetMonitor</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Live Latency Map</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value" style={{ color: 'var(--accent-success)' }}>{onlineCount}</span>
            <span className="stat-label">Online</span>
          </div>
          <div className="stat-card">
            <span className="stat-value" style={{ color: 'var(--accent-danger)' }}>{offlineCount}</span>
            <span className="stat-label">Offline</span>
          </div>
        </div>

        <div className="target-list">
          {targets.map(target => (
            <div key={target.id} className="target-item">
              <div className="target-info">
                <h4>{target.name}</h4>
                <div className="target-meta">
                  <span>{target.ip}</span>
                  {target.latency && <span>• {target.latency}ms</span>}
                </div>
              </div>
              <div className={`status-dot ${target.lastStatus || ''}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Map Area */}
      <div className="map-area">
        <MapContainer
          targets={targets}
          onMapClick={handleMapClick}
        />
      </div>

      {/* Modal */}
      {isModalOpen && (
        <AddPointModal
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddPoint}
          coords={modalCoords}
        />
      )}
    </div>
  )
}

export default App
