import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDoubtById, updateDoubtStatus, upvoteDoubt, getAnswers, createAnswer, upvoteAnswer, uploadAnswerVideo } from '../../services/api';
import './Doubts.css';

const DoubtDetail = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doubt, setDoubt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [answers, setAnswers] = useState([]);
  const [answerBody, setAnswerBody] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState(null);

  useEffect(() => {
    fetchDoubt();
  }, [id]);

  const fetchDoubt = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDoubtById(id);
      setDoubt(data);
      const ans = await getAnswers(id);
      setAnswers(ans);
      setNewStatus(data.status);
    } catch (err) {
      setError('Failed to load doubt details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (newStatus === doubt.status) return;
    
    try {
      const updatedDoubt = await updateDoubtStatus(id, newStatus);
      setDoubt(updatedDoubt);
    } catch (err) {
      setError('Failed to update status. Please try again.');
    }
  };

  const handleUpvote = async () => {
    try {
      const updatedDoubt = await upvoteDoubt(id);
      setDoubt(updatedDoubt);
    } catch (err) {
      setError('Failed to upvote. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading">Loading doubt details...</div>;
  }

  if (error && !doubt) {
    return (
      <div className="error-container">
        <div className="error-message">{error}</div>
        <button className="btn btn-secondary" onClick={() => navigate('/doubts')}>
          Back to Doubts
        </button>
      </div>
    );
  }

  if (!doubt) {
    return <div className="empty-state">Doubt not found.</div>;
  }

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'open': return 'status-open';
      case 'in_progress': return 'status-progress';
      case 'resolved': return 'status-resolved';
      default: return 'status-default';
    }
  };

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    if (!answerBody.trim() && !videoUrl.trim()) return;
    try {
      const currentUser = JSON.parse(localStorage.getItem('user'));
      const created = await createAnswer({ doubtId: Number(id), body: answerBody.trim(), videoUrl: videoUrl.trim() || null }, currentUser?.id || 1);
      setAnswers([created, ...answers]);
      setAnswerBody('');
      setVideoUrl('');
    } catch (err) {
      setError('Failed to post answer.');
    }
  };

  const handleVideoUpload = async (e) => {
    e.preventDefault();
    if (!videoFile) return;
    try {
      const currentUser = JSON.parse(localStorage.getItem('user'));
      const created = await uploadAnswerVideo({ doubtId: Number(id), userId: currentUser?.id || 1, body: answerBody.trim() || '', file: videoFile });
      setAnswers([created, ...answers]);
      setAnswerBody('');
      setVideoFile(null);
      setVideoUrl('');
    } catch (err) {
      setError('Failed to upload video.');
    }
  };

  const handleAnswerUpvote = async (answerId) => {
    try {
      const updated = await upvoteAnswer(answerId);
      setAnswers(answers.map(a => a.id === answerId ? updated : a));
    } catch {
      setError('Failed to upvote answer.');
    }
  };

  return (
    <div className="doubt-detail-container">
      <button className="btn btn-back" onClick={() => navigate('/doubts')}>
        ← Back to Doubts
      </button>

      {error && <div className="error-message">{error}</div>}

      <div className="doubt-detail-card">
        <div className="doubt-detail-header">
          <div>
            <h1>{doubt.title}</h1>
            <div className="doubt-meta-info">
              <span className="author">Posted by: {doubt.createdByName || 'Anonymous'}</span>
              <span className="date">
                {doubt.createdAt ? new Date(doubt.createdAt).toLocaleDateString() : 'Recently'}
              </span>
            </div>
          </div>
          <span className={`status-badge ${getStatusClass(doubt.status)}`}>
            {doubt.status}
          </span>
        </div>

        <div className="doubt-content">
          <h3>Description</h3>
          <p>{doubt.body}</p>
        </div>

        <div className="doubt-metadata">
          <div className="meta-item">
            <strong>Course:</strong>
            <span className="course-tag">{doubt.course}</span>
          </div>

          {doubt.tags && Array.isArray(doubt.tags) && doubt.tags.length > 0 && (
            <div className="meta-item">
              <strong>Tags:</strong>
              <div className="tags">
                {doubt.tags.map((tag, idx) => (
                  <span key={idx} className="tag">{tag}</span>
                ))}
              </div>
            </div>
          )}

          <div className="meta-item">
            <strong>Upvotes:</strong>
            <button className="btn-upvote" onClick={handleUpvote}>
              ▲ {doubt.upvotes || 0}
            </button>
          </div>
        </div>

        {user && (user.role === 'MENTOR' || doubt.userId === user.id) && (
          <div className="status-update-section">
            <h3>Update Status</h3>
            <div className="status-controls">
              <select 
                value={newStatus} 
                onChange={(e) => setNewStatus(e.target.value)}
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
              <button 
                className="btn btn-primary"
                onClick={handleStatusUpdate}
                disabled={newStatus === doubt.status}
              >
                Update Status
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="answers-section">
        <h3>Answers & Explanations</h3>
        <form className="answer-form" onSubmit={handleAnswerSubmit}>
          <textarea value={answerBody} onChange={(e) => setAnswerBody(e.target.value)} placeholder="Write a helpful explanation or notes..." rows={4} />
          <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="Optional: link to a recorded video" />
          <button className="btn btn-primary" type="submit">Post Answer</button>
        </form>

        <div className="upload-section">
          <form onSubmit={handleVideoUpload}>
            <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} />
            <button className="btn btn-secondary" type="submit" disabled={!videoFile}>Upload Video Answer</button>
          </form>
        </div>

        {answers.length === 0 ? (
          <div className="empty-state">No answers yet. Be the first to help!</div>
        ) : (
          <ul className="answers-list">
            {answers.map(a => {
              const rawUrl = a.videoUrl;
              const isYouTube = rawUrl && (rawUrl.includes('youtube.com') || rawUrl.includes('youtu.be'));
              let videoSrc = rawUrl;
              if (rawUrl && rawUrl.startsWith('/uploads')) {
                videoSrc = `http://localhost:8080${rawUrl}`;
              }

              const toYouTubeEmbed = (url) => {
                if (!url) return null;
                try {
                  if (url.includes('youtu.be/')) {
                    const id = url.split('youtu.be/')[1].split(/[?&]/)[0];
                    return `https://www.youtube.com/embed/${id}`;
                  }
                  const params = new URL(url).searchParams;
                  const id = params.get('v');
                  return id ? `https://www.youtube.com/embed/${id}` : url;
                } catch (_) {
                  return url;
                }
              };

              const embedUrl = isYouTube ? toYouTubeEmbed(rawUrl) : videoSrc;

              return (
                <li key={a.id} className="answer-item">
                  <div className="answer-header">
                    <span className="author">By {a.authorName}</span>
                    <button className="btn-upvote" onClick={() => handleAnswerUpvote(a.id)}>▲ {a.upvotes || 0}</button>
                  </div>
                  {embedUrl && (
                    <div className="answer-video">
                      {isYouTube ? (
                        <iframe
                          src={embedUrl}
                          title="Video answer"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video controls preload="metadata">
                          <source src={embedUrl} />
                          Your browser does not support the video tag. <a href={embedUrl}>View video</a>
                        </video>
                      )}
                    </div>
                  )}
                  {a.body && (<p className="answer-body">{a.body}</p>)}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default DoubtDetail;
