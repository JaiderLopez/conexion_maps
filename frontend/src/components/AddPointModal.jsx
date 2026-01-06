import { useState } from 'react'

export const AddPointModal = ({ onClose, onSubmit, coords }) => {
    const [formData, setFormData] = useState({
        name: '',
        ip: '',
        interval: 5
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="modal-overlay" onClick={(e) => { if (e.target.className === 'modal-overlay') onClose() }}>
            <div className="modal">
                <h2>Add New Monitor</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Deploying sensor at: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Target Name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="e.g. Frankfurt Server"
                            required
                            autoFocus
                            value={formData.name}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>IP Address / Hostname</label>
                        <input
                            type="text"
                            name="ip"
                            placeholder="e.g. 8.8.8.8"
                            required
                            value={formData.ip}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Ping Interval (seconds)</label>
                        <input
                            type="number"
                            name="interval"
                            min="1"
                            max="60"
                            value={formData.interval}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Deploy Sensor</button>
                    </div>
                </form>
            </div>
        </div>
    )
}
