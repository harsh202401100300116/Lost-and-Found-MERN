import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';
import '../styles/dashboard.css';

const emptyForm = { itemName: '', description: '', type: 'Lost', location: '', date: '', contactInfo: '' };

const Dashboard = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user'));

  const fetchItems = async () => {
    try {
      const { data } = await API.get('/items');
      setItems(data);
    } catch (err) {
      setError('Failed to load items');
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      if (editId) {
        await API.put(`/items/${editId}`, form);
        setSuccess('Item updated successfully!');
        setEditId(null);
      } else {
        await API.post('/items', form);
        setSuccess('Item added successfully!');
      }
      setForm(emptyForm);
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await API.delete(`/items/${id}`);
      setSuccess('Item deleted.');
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleEdit = (item) => {
    setEditId(item._id);
    setForm({
      itemName: item.itemName,
      description: item.description,
      type: item.type,
      location: item.location,
      date: item.date?.substring(0, 10),
      contactInfo: item.contactInfo,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.get(`/items/search?name=${search}`);
      setItems(data);
    } catch (err) {
      setError('Search failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dash-header">
        <h1>🔍 Lost & Found Portal</h1>
        <div className="header-right">
          <span>👤 {user?.name}</span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="dash-content">
        {/* Add / Edit Form */}
        <section className="form-section">
          <h2>{editId ? '✏️ Edit Item' : '➕ Report Item'}</h2>
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
          <form onSubmit={handleSubmit} className="item-form">
            <input name="itemName" placeholder="Item Name" value={form.itemName} onChange={handleChange} required />
            <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} required />
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="Lost">Lost</option>
              <option value="Found">Found</option>
            </select>
            <input name="location" placeholder="Location" value={form.location} onChange={handleChange} required />
            <input name="date" type="date" value={form.date} onChange={handleChange} required />
            <input name="contactInfo" placeholder="Contact Info (email/phone)" value={form.contactInfo} onChange={handleChange} required />
            <div className="form-btns">
              <button type="submit">{editId ? 'Update Item' : 'Add Item'}</button>
              {editId && <button type="button" className="cancel-btn" onClick={() => { setEditId(null); setForm(emptyForm); }}>Cancel</button>}
            </div>
          </form>
        </section>

        {/* Search */}
        <section className="search-section">
          <form onSubmit={handleSearch} className="search-form">
            <input placeholder="Search by item name..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <button type="submit">Search</button>
            <button type="button" onClick={() => { setSearch(''); fetchItems(); }}>Reset</button>
          </form>
        </section>

        {/* Items List */}
        <section className="items-section">
          <h2>📋 All Items ({items.length})</h2>
          {items.length === 0 ? (
            <p className="no-items">No items found.</p>
          ) : (
            <div className="items-grid">
              {items.map((item) => (
                <div key={item._id} className={`item-card ${item.type === 'Lost' ? 'lost' : 'found'}`}>
                  <div className="item-badge">{item.type}</div>
                  <h3>{item.itemName}</h3>
                  <p>{item.description}</p>
                  <p>📍 {item.location}</p>
                  <p>📅 {new Date(item.date).toLocaleDateString()}</p>
                  <p>📞 {item.contactInfo}</p>
                  <p className="posted-by">Posted by: {item.postedBy?.name || 'Unknown'}</p>
                  {item.postedBy?._id === user?.id && (
                    <div className="card-actions">
                      <button onClick={() => handleEdit(item)} className="edit-btn">Edit</button>
                      <button onClick={() => handleDelete(item._id)} className="delete-btn">Delete</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
