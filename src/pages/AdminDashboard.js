import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllResults } from '../services/quizService';
import { useAuth } from '../context/AuthContext';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';

function AdminDashboard() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState(null);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Basic protection logic
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    
    // Fetch all student reports
    getAllResults()
      .then(data => {
        setResults(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load analytics", err);
        setLoading(false);
      });
  }, [isAuthenticated, user, navigate]);

  if (loading) return <div className="loading">Loading Admin Analytics...</div>;

  // Compute stats
  const totalExams = results.length;
  const totalScorePercentage = totalExams > 0 
    ? results.reduce((acc, curr) => acc + curr.percentage, 0) / totalExams 
    : 0;
  
  const passCount = results.filter(r => r.percentage >= 70).length;
  const failCount = totalExams - passCount;

  // Data for Pass/Fail Pie Chart
  const pieData = [
    { name: 'Passed', value: passCount },
    { name: 'Failed', value: failCount }
  ];
  const COLORS = ['#10b981', '#ef4444'];

  // Data for Bar Chart: Average Score by Quiz Topic
  const topicsMap = {};
  results.forEach(r => {
    if (!topicsMap[r.quizTitle]) {
      topicsMap[r.quizTitle] = { title: r.quizTitle, totalPercentage: 0, count: 0 };
    }
    topicsMap[r.quizTitle].totalPercentage += r.percentage;
    topicsMap[r.quizTitle].count += 1;
  });
  
  const barData = Object.values(topicsMap).map(t => ({
    name: t.title,
    'Avg Score %': Math.round(t.totalPercentage / t.count)
  }));

  const toggleRow = (id) => {
    if (expandedRow === id) setExpandedRow(null);
    else setExpandedRow(id);
  };

  return (
    <div className="admin-dashboard dashboard-container">
      <h1 className="text-gradient">Admin Analytics Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Comprehensive view of all student quiz attempts and performance reports.</p>

      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <h3>Total Exams Taken</h3>
          <p className="stat-value text-gradient">{totalExams}</p>
        </div>
        <div className="stat-card glass-panel">
          <h3>Average Global Score</h3>
          <p className="stat-value text-gradient">{Math.round(totalScorePercentage)}%</p>
        </div>
        <div className="stat-card glass-panel">
          <h3>Pass Rate</h3>
          <p className="stat-value text-gradient">
            {totalExams > 0 ? Math.round((passCount / totalExams) * 100) : 0}%
          </p>
        </div>
      </div>

      {totalExams > 0 && (
        <div className="charts-grid glass-panel" style={{display: 'flex', gap: '2rem', padding: '2rem', marginBottom: '4rem', flexWrap: 'wrap'}}>
          <div className="chart-container" style={{flex: '1 1 300px', minHeight: '300px'}}>
            <h3 style={{textAlign: 'center', marginBottom: '1rem'}}>Pass / Fail Distribution</h3>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="value" label>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-container" style={{flex: '2 1 400px', minHeight: '300px'}}>
            <h3 style={{textAlign: 'center', marginBottom: '1rem'}}>Average Score by Topic</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" stroke="var(--text-main)" />
                <YAxis stroke="var(--text-main)" />
                <Tooltip contentStyle={{backgroundColor: 'var(--bg-card)', borderColor: 'var(--glass-border)', color: 'var(--text-main)'}} />
                <Legend />
                <Bar dataKey="Avg Score %" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="table-container glass-panel">
        <h2>Student Reports Ledger</h2>
        {results.length === 0 ? (
          <p style={{marginTop: '1rem', color: 'var(--text-muted)'}}>No exams have been completed yet. Take an exam to generate analytics!</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Quiz Topic</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Status</th>
                <th>Date</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {/* Show most recent first */}
              {[...results].reverse().map((r, i) => (
                <React.Fragment key={r.id || i}>
                  <tr>
                    <td><strong>{r.username}</strong></td>
                    <td>{r.quizTitle}</td>
                    <td>{r.score} / {r.total}</td>
                    <td>{r.percentage}%</td>
                    <td>
                      <span className={`status-badge ${r.percentage >= 70 ? 'pass' : 'fail'}`}>
                        {r.percentage >= 70 ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                    <td>{new Date(r.date).toLocaleDateString()}</td>
                    <td>
                      <button className="btn-secondary" style={{padding: '0.4rem 0.8rem', fontSize: '0.85rem'}} onClick={() => toggleRow(r.id || i)}>
                        {expandedRow === (r.id || i) ? 'Hide' : 'View Report'}
                      </button>
                    </td>
                  </tr>
                  
                  {expandedRow === (r.id || i) && (
                    <tr className="expanded-row">
                      <td colSpan="7">
                        <div className="admin-detailed-report">
                          <h4 style={{marginBottom:'1rem', color: 'var(--primary)'}}>Question Breakdown</h4>
                          {r.detailedAnswers?.map((ans, idx) => (
                            <div key={idx} className={`admin-review-card ${ans.isCorrect ? 'correct' : 'incorrect'}`}>
                              <p><strong>Q{idx + 1}:</strong> {ans.text}</p>
                              <div style={{display:'flex', gap:'2rem', marginTop:'0.5rem', flexWrap:'wrap'}}>
                                <span><strong>Student Answer:</strong> <span className={ans.isCorrect ? 'text-success' : 'text-danger'}>{ans.userAnswer}</span></span>
                                {!ans.isCorrect && (
                                  <span><strong>Correct Answer:</strong> <span className="text-success">{ans.correctAnswer}</span></span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
