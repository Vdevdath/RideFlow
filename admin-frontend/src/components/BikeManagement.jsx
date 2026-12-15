import { useState, useEffect } from 'react'
import './BikeManagement.css'

function BikeManagement() {
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingBike, setEditingBike] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    engine: '',
    transmission: '',
    dailyRate: '',
    imageUrl: '',
    description: '',
    available: true,
  })

  useEffect(() => {
    fetchBikes()
  }, [])

  const fetchBikes = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/bikes')
      const data = await response.json()
      setBikes(data)
    } catch (error) {
      console.error('Failed to fetch bikes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('adminToken')

    try {
      const url = editingBike
        ? `http://localhost:8080/api/bikes/${editingBike.id}`
        : 'http://localhost:8080/api/bikes'

      const method = editingBike ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          dailyRate: parseFloat(formData.dailyRate),
        }),
      })

      if (response.ok) {
        setShowForm(false)
        setEditingBike(null)
        setFormData({
          name: '',
          category: '',
          engine: '',
          transmission: '',
          dailyRate: '',
          imageUrl: '',
          description: '',
          available: true,
        })
        fetchBikes()
      }
    } catch (error) {
      console.error('Failed to save bike:', error)
    }
  }

  const handleEdit = (bike) => {
    setEditingBike(bike)
    setFormData({
      name: bike.name,
      category: bike.category,
      engine: bike.engine,
      transmission: bike.transmission,
      dailyRate: bike.dailyRate,
      imageUrl: bike.imageUrl || '',
      description: bike.description || '',
      available: bike.available,
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this bike?')) return

    const token = localStorage.getItem('adminToken')
    try {
      const response = await fetch(`http://localhost:8080/api/bikes/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        fetchBikes()
      }
    } catch (error) {
      console.error('Failed to delete bike:', error)
    }
  }

  if (loading) return <div className="loading">Loading bikes...</div>

  return (
    <div className="bike-management">
      <div className="section-header">
        <h2>Bike Management</h2>
        <button
          className="add-button"
          onClick={() => {
            setEditingBike(null)
            setFormData({
              name: '',
              category: '',
              engine: '',
              transmission: '',
              dailyRate: '',
              imageUrl: '',
              description: '',
              available: true,
            })
            setShowForm(true)
          }}
        >
          Add New Bike
        </button>
      </div>

      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <h3>{editingBike ? 'Edit Bike' : 'Add New Bike'}</h3>
            <form onSubmit={handleSubmit} className="bike-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Cruiser">Cruiser</option>
                    <option value="Sport">Sport</option>
                    <option value="Adventure">Adventure</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Engine</label>
                  <input
                    type="text"
                    value={formData.engine}
                    onChange={(e) => setFormData({ ...formData, engine: e.target.value })}
                    required
                    placeholder="e.g., 250cc"
                  />
                </div>
                <div className="form-group">
                  <label>Transmission</label>
                  <select
                    value={formData.transmission}
                    onChange={(e) => setFormData({ ...formData, transmission: e.target.value })}
                    required
                  >
                    <option value="">Select transmission</option>
                    <option value="Manual">Manual</option>
                    <option value="Automatic">Automatic</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Daily Rate (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.dailyRate}
                    onChange={(e) => setFormData({ ...formData, dailyRate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Available</label>
                  <select
                    value={formData.available.toString()}
                    onChange={(e) => setFormData({ ...formData, available: e.target.value === 'true' })}
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)} className="cancel-button">
                  Cancel
                </button>
                <button type="submit" className="submit-button">
                  {editingBike ? 'Update' : 'Add'} Bike
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bike-table-container">
        <table className="bike-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Engine</th>
              <th>Daily Rate</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bikes.map((bike) => (
              <tr key={bike.id}>
                <td>{bike.name}</td>
                <td>{bike.category}</td>
                <td>{bike.engine}</td>
                <td>₹{Number(bike.dailyRate).toLocaleString('en-IN')}</td>
                <td>{bike.available ? 'Yes' : 'No'}</td>
                <td>
                  <button onClick={() => handleEdit(bike)} className="edit-button">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(bike.id)} className="delete-button">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default BikeManagement
