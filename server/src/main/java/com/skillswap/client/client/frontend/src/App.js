import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import DoubtList from './components/Doubts/DoubtList';
import DoubtForm from './components/Doubts/DoubtForm';
import DoubtDetail from './components/Doubts/DoubtDetail';
import ProtectedRoute from './components/Common/ProtectedRoute';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse user data:', error);
        localStorage.removeItem('user');
      }
    }
  }, []);

  return (
    <Router>
      <div className="app">
        <Navbar user={user} setUser={setUser} />
        <main className="main-content">
          <Routes>
            {/* Home Route */}
            <Route 
              path="/" 
              element={
                user ? <Navigate to="/doubts" replace /> : <Navigate to="/login" replace />
              } 
            />

            {/* Auth Routes */}
            <Route 
              path="/login" 
              element={
                user ? <Navigate to="/doubts" replace /> : <Login setUser={setUser} />
              } 
            />
            <Route 
              path="/register" 
              element={
                user ? <Navigate to="/doubts" replace /> : <Register setUser={setUser} />
              } 
            />

            {/* Protected Routes */}
            <Route 
              path="/doubts" 
              element={
                <ProtectedRoute user={user}>
                  <DoubtList user={user} />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/doubts/new" 
              element={
                <ProtectedRoute user={user}>
                  <DoubtForm user={user} />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/doubts/:id" 
              element={
                <ProtectedRoute user={user}>
                  <DoubtDetail user={user} />
                </ProtectedRoute>
              } 
            />

            {/* 404 Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
