import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createDoubt } from '../../services/api';
import './Doubts.css';

const DoubtForm = ({ user }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    course: '',
    tags: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Convert comma-separated tags to array
      const tagsArray = formData.tags 
        ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
        : [];

      const doubtData = {
        title: formData.title,
        body: formData.description, // Backend expects 'body' not 'description'
        course: formData.course,
        tags: tagsArray,
        createdById: user?.id,
        status: 'OPEN',
        upvotes: 0
      };

      await createDoubt(doubtData, user.id);
      navigate('/doubts');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create doubt. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="doubt-form-container">
      <div className="doubt-form-card">
        <div className="form-header">
          <h1>Post a New Doubt</h1>
          <p>Share your question with the community</p>
        </div>

        <form onSubmit={handleSubmit} className="doubt-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Brief summary of your doubt"
              maxLength="200"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Provide detailed information about your doubt..."
              rows="6"
            />
          </div>

          <div className="form-group">
            <label htmlFor="course">Course *</label>
            <input
              type="text"
              id="course"
              name="course"
              value={formData.course}
              onChange={handleChange}
              required
              placeholder="e.g., Computer Science, Mathematics"
            />
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags (comma-separated)</label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="e.g., java, algorithms, data-structures"
            />
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => navigate('/doubts')}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Posting...' : 'Post Doubt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoubtForm;
