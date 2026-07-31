import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllDoubts, upvoteDoubt, deleteDoubt } from '../../services/api';
import './Doubts.css';

const DoubtList = ({ user }) => {
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState({
    status: '',
    course: ''
  });

  useEffect(() => {
    fetchDoubts();
  }, [filter]);

  const fetchDoubts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllDoubts(filter.status, filter.course);
      setDoubts(data);
    } catch (err) {
      setError('Failed to load doubts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (doubtId) => {
    try {
      const updatedDoubt = await upvoteDoubt(doubtId);
      setDoubts(doubts.map(d => d.id === doubtId ? updatedDoubt : d));
    } catch (err) {
      setError('Failed to upvote. Please try again.');
    }
  };

  const handleDelete = async (doubtId) => {
    if (window.confirm('Are you sure you want to delete this doubt?')) {
      try {
        await deleteDoubt(doubtId);
        setDoubts(doubts.filter(d => d.id !== doubtId));
      } catch (err) {
        setError('Failed to delete. Please try again.');
      }
    }
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'open': return 'status-open';
      case 'in_progress': return 'status-progress';
      case 'resolved': return 'status-resolved';
      default: return 'status-default';
    }
  };

  return (
    <div className="doubt-list-container">
      <div className="doubt-list-header">
        <h1>Community Doubts</h1>
        <Link to="/doubts/new" className="btn btn-primary">
          + Post a Doubt
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filters">
        <div className="filter-group">
          <label>Status:</label>
          <select 
            value={filter.status} 
            onChange={(e) => setFilter({...filter, status: e.target.value})}
          >
            <option value="">All</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Course:</label>
          <input
            type="text"
            placeholder="Filter by course..."
            value={filter.course}
            onChange={(e) => setFilter({...filter, course: e.target.value})}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading doubts...</div>
      ) : doubts.length === 0 ? (
        <div className="empty-state">
          <p>No doubts found. Be the first to post!</p>
          <Link to="/doubts/new" className="btn btn-secondary">
            Post a Doubt
          </Link>
        </div>
      ) : (
        <div className="doubts-grid">
          {doubts.map(doubt => (
            <div key={doubt.id} className="doubt-card">
              <div className="doubt-header">
                <h3>
                  <Link to={`/doubts/${doubt.id}`}>{doubt.title}</Link>
                </h3>
                <span className={`status-badge ${getStatusClass(doubt.status)}`}>
                  {doubt.status}
                </span>
              </div>

              <p className="doubt-description">{doubt.body}</p>

              <div className="doubt-meta">
                <span className="course-tag">{doubt.course}</span>
                {doubt.tags && doubt.tags.length > 0 && (
                  <div className="tags">
                    {(Array.isArray(doubt.tags) ? doubt.tags : doubt.tags.split(',')).map((tag, idx) => (
                      <span key={idx} className="tag">{typeof tag === 'string' ? tag.trim() : tag}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="doubt-footer">
                <div className="doubt-info">
                  <span className="author">By: {doubt.createdByName || 'Anonymous'}</span>
                  <span className="date">
                    {doubt.createdAt ? new Date(doubt.createdAt).toLocaleDateString() : 'Recently'}
                  </span>
                </div>

                <div className="doubt-actions">
                  <Link className="btn btn-secondary" to={`/doubts/${doubt.id}`} style={{ marginRight: '8px' }}>
                    View & Reply
                  </Link>
                  <button 
                    className="btn-icon upvote"
                    onClick={() => handleUpvote(doubt.id)}
                    title="Upvote"
                  >
                    ▲ {doubt.upvotes || 0}
                  </button>

                  {user && doubt.createdById === user.id && (
                    <button 
                      className="btn-icon delete"
                      onClick={() => handleDelete(doubt.id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoubtList;
