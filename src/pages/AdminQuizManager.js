import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllQuizzes, addQuiz, updateQuiz, deleteQuiz, getQuestions, addQuestion, deleteQuestion } from '../services/quizService';
import { useAuth } from '../context/AuthContext';

const EMPTY_QUIZ = { title: '', description: '', category: '', domain: 'Education & Tech', imageUrl: '', timeLimitMinutes: 20 };
const EMPTY_QUESTION = { text: '', options: ['', '', '', ''], correctAnswer: '', explanation: '' };

function AdminQuizManager() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Modal states
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [quizForm, setQuizForm] = useState(EMPTY_QUIZ);
  const [quizQuestions, setQuizQuestions] = useState([]); // inline questions when creating/editing
  const [inlineQForm, setInlineQForm] = useState(EMPTY_QUESTION);
  const [showInlineQForm, setShowInlineQForm] = useState(false);

  // Question management
  const [managingQuizId, setManagingQuizId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [showQModal, setShowQModal] = useState(false);
  const [qForm, setQForm] = useState(EMPTY_QUESTION);
  const [uploadStatus, setUploadStatus] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') { navigate('/dashboard'); return; }
    loadQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, navigate]);

  const loadQuizzes = async () => {
    const data = await getAllQuizzes();
    setQuizzes(data);
    setLoading(false);
  };

  // --- Quiz CRUD ---
  const openAddQuiz = () => { setEditingQuiz(null); setQuizForm(EMPTY_QUIZ); setQuizQuestions([]); setInlineQForm(EMPTY_QUESTION); setShowInlineQForm(false); setShowQuizModal(true); };
  const openEditQuiz = async (quiz) => {
    setEditingQuiz(quiz);
    setQuizForm({ title: quiz.title, description: quiz.description, category: quiz.category, domain: quiz.domain, imageUrl: quiz.imageUrl, timeLimitMinutes: quiz.timeLimitMinutes });
    const existingQs = await getQuestions(quiz.id);
    setQuizQuestions(existingQs);
    setInlineQForm(EMPTY_QUESTION);
    setShowInlineQForm(false);
    setShowQuizModal(true);
  };

  const handleQuizSave = async () => {
    if (!quizForm.title || !quizForm.category) return alert('Title and Category are required.');
    let savedQuiz;
    if (editingQuiz) {
      savedQuiz = await updateQuiz(editingQuiz.id, quizForm);
      savedQuiz = { ...editingQuiz, ...quizForm };
      // Save any new inline questions that were added
      for (const q of quizQuestions) {
        if (!q.id || q.id.startsWith('inline_')) {
          await addQuestion(editingQuiz.id, q);
        }
      }
    } else {
      savedQuiz = await addQuiz(quizForm);
      // Save all inline questions
      for (const q of quizQuestions) {
        await addQuestion(savedQuiz.id, q);
      }
    }
    setShowQuizModal(false);
    loadQuizzes();
  };

  const handleAddInlineQuestion = () => {
    const q = inlineQForm;
    if (!q.text) return alert('Question text is required.');
    if (q.options.some(o => !o)) return alert('All 4 options are required.');
    if (!q.correctAnswer) return alert('Correct answer is required.');
    if (!q.options.includes(q.correctAnswer)) return alert('Correct answer must match one of the options exactly.');
    setQuizQuestions(prev => [...prev, { ...q, id: 'inline_' + Date.now() }]);
    setInlineQForm(EMPTY_QUESTION);
    setShowInlineQForm(false);
  };

  const removeInlineQuestion = (idOrIdx) => {
    setQuizQuestions(prev => prev.filter((q, i) => (q.id || i) !== idOrIdx));
  };

  const handleDeleteQuiz = async (id) => {
    if (!window.confirm('Are you sure you want to delete this quiz and all its questions?')) return;
    await deleteQuiz(id);
    if (managingQuizId === id) { setManagingQuizId(null); setQuestions([]); }
    loadQuizzes();
  };

  // --- Question Management ---
  const openQuestionManager = async (quizId) => {
    if (managingQuizId === quizId) { setManagingQuizId(null); return; }
    setManagingQuizId(quizId);
    const qs = await getQuestions(quizId);
    setQuestions(qs);
  };

  const openAddQuestion = () => { setQForm(EMPTY_QUESTION); setShowQModal(true); };

  const handleAddQuestion = async () => {
    if (!qForm.text || !qForm.correctAnswer) return alert('Question text and correct answer are required.');
    if (qForm.options.some(o => !o)) return alert('All 4 options are required.');
    await addQuestion(managingQuizId, qForm);
    const qs = await getQuestions(managingQuizId);
    setQuestions(qs);
    setShowQModal(false);
    setQForm(EMPTY_QUESTION);
    loadQuizzes();
  };

  const handleDeleteQuestion = async (qId) => {
    await deleteQuestion(managingQuizId, qId);
    const qs = await getQuestions(managingQuizId);
    setQuestions(qs);
    loadQuizzes();
  };

  // --- Bulk File Upload ---
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = ''; // reset input

    try {
      const text = await file.text();
      let parsed;

      if (file.name.endsWith('.json')) {
        parsed = JSON.parse(text);
      } else if (file.name.endsWith('.csv')) {
        // CSV format: text,option1,option2,option3,option4,correctAnswer,explanation
        const lines = text.split('\n').filter(l => l.trim());
        const startIdx = lines[0].toLowerCase().includes('text') ? 1 : 0; // skip header
        parsed = lines.slice(startIdx).map(line => {
          const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
          return {
            text: cols[0],
            options: [cols[1], cols[2], cols[3], cols[4]],
            correctAnswer: cols[5],
            explanation: cols[6] || ''
          };
        });
      } else {
        alert('Please upload a .json or .csv file');
        return;
      }

      const questionsArray = Array.isArray(parsed) ? parsed : parsed.questions || [];
      if (questionsArray.length === 0) {
        alert('No valid questions found in the file.');
        return;
      }

      // Validate & add each question
      let added = 0, skipped = 0;
      for (const q of questionsArray) {
        if (q.text && q.options && q.options.length >= 4 && q.correctAnswer) {
          await addQuestion(managingQuizId, {
            text: q.text,
            options: q.options.slice(0, 4),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation || ''
          });
          added++;
        } else {
          skipped++;
        }
      }

      const qs = await getQuestions(managingQuizId);
      setQuestions(qs);
      loadQuizzes();
      setUploadStatus(`✅ Imported ${added} questions${skipped > 0 ? `, ${skipped} skipped (invalid format)` : ''}`);
      setTimeout(() => setUploadStatus(null), 5000);
    } catch (err) {
      console.error('File parse error:', err);
      alert('Error reading file. Make sure the format is correct.\n\nJSON format: Array of {text, options[], correctAnswer, explanation}\nCSV format: text,opt1,opt2,opt3,opt4,correctAnswer,explanation');
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        text: 'What is 2 + 2?',
        options: ['3', '4', '5', '6'],
        correctAnswer: '4',
        explanation: 'Basic addition'
      },
      {
        text: 'What color is the sky?',
        options: ['Red', 'Blue', 'Green', 'Yellow'],
        correctAnswer: 'Blue',
        explanation: 'The sky appears blue due to Rayleigh scattering'
      }
    ];
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'questions_template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="loading">Loading Quiz Manager...</div>;

  return (
    <div className="admin-dashboard dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="text-gradient">Manage Quizzes</h1>
          <p style={{ color: 'var(--text-muted)' }}>Add, edit, or delete quizzes and their questions.</p>
        </div>
        <button className="btn-primary" onClick={openAddQuiz}>+ Add New Quiz</button>
      </div>

      <div className="quiz-manager-grid">
        {quizzes.map(quiz => (
          <div key={quiz.id} className="quiz-manage-card glass-panel">
            <div className="qm-header">
              <img src={quiz.imageUrl} alt={quiz.category} className="qm-icon" onError={(e) => { e.target.style.display = 'none'; }} />
              <div>
                <h3>{quiz.title}</h3>
                <span className="qm-domain">{quiz.domain}</span>
              </div>
            </div>
            <p className="qm-desc">{quiz.description}</p>
            <div className="qm-stats">
              <span>{quiz.questionCount} Questions</span>
              <span>{quiz.timeLimitMinutes} Mins</span>
            </div>
            <div className="qm-actions">
              <button className="btn-secondary" onClick={() => openEditQuiz(quiz)}>Edit</button>
              <button className="btn-secondary" onClick={() => openQuestionManager(quiz.id)}>
                {managingQuizId === quiz.id ? 'Hide Questions' : 'Questions'}
              </button>
              <button className="btn-secondary" style={{ color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.3)' }} onClick={() => handleDeleteQuiz(quiz.id)}>Delete</button>
            </div>

            {managingQuizId === quiz.id && (
              <div className="question-manager">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h4 style={{ color: 'var(--primary)' }}>Questions ({questions.length})</h4>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={openAddQuestion}>+ Add One</button>
                    <label className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      📄 Upload File
                      <input type="file" accept=".json,.csv" onChange={handleFileUpload} style={{ display: 'none' }} />
                    </label>
                    <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={downloadTemplate}>⬇ Template</button>
                  </div>
                </div>
                {uploadStatus && (
                  <div style={{ padding: '0.75rem 1rem', marginBottom: '1rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)', fontSize: '0.9rem' }}>
                    {uploadStatus}
                  </div>
                )}
                {questions.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No questions yet. Add some!</p>
                ) : (
                  questions.map((q, idx) => (
                    <div key={q.id} className="question-item">
                      <div className="qi-header">
                        <span><strong>Q{idx + 1}:</strong> {q.text}</span>
                        <button className="qi-delete" onClick={() => handleDeleteQuestion(q.id)}>✕</button>
                      </div>
                      <div className="qi-options">
                        {q.options.map((opt, i) => (
                          <span key={i} className={opt === q.correctAnswer ? 'qi-correct' : ''}>{opt}</span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quiz Add/Edit Modal */}
      {showQuizModal && (
        <div className="modal-overlay" onClick={() => setShowQuizModal(false)}>
          <div className="modal glass-panel" onClick={e => e.stopPropagation()}>
            <h2>{editingQuiz ? 'Edit Quiz' : 'Add New Quiz'}</h2>
            <div className="form-group">
              <label>Title</label>
              <input value={quizForm.title} onChange={e => setQuizForm({ ...quizForm, title: e.target.value })} placeholder="e.g. React Advanced" />
            </div>
            <div className="form-group">
              <label>Category</label>
              <input value={quizForm.category} onChange={e => setQuizForm({ ...quizForm, category: e.target.value })} placeholder="e.g. React" />
            </div>
            <div className="form-group">
              <label>Domain</label>
              <select value={quizForm.domain} onChange={e => setQuizForm({ ...quizForm, domain: e.target.value })} style={{ width: '100%', padding: '0.875rem 1rem', background: 'var(--input-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-main)', fontSize: '1rem', fontFamily: 'inherit' }}>
                <option value="Education & Tech">Education & Tech</option>
                <option value="Sports">Sports</option>
                <option value="General Knowledge">General Knowledge</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <input value={quizForm.description} onChange={e => setQuizForm({ ...quizForm, description: e.target.value })} placeholder="Short description" />
            </div>
            <div className="form-group">
              <label>Image URL</label>
              <input value={quizForm.imageUrl} onChange={e => setQuizForm({ ...quizForm, imageUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div className="form-group">
              <label>Time Limit (minutes)</label>
              <input type="number" value={quizForm.timeLimitMinutes} onChange={e => setQuizForm({ ...quizForm, timeLimitMinutes: parseInt(e.target.value) || 20 })} />
            </div>
            {/* ── Inline Question Builder ── */}
            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Questions <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({quizQuestions.length})</span></h3>
                <button className="btn-primary" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }} onClick={() => setShowInlineQForm(v => !v)}>
                  {showInlineQForm ? '✕ Cancel' : '+ Add Question'}
                </button>
              </div>

              {/* Added questions list */}
              {quizQuestions.map((q, idx) => (
                <div key={q.id || idx} className="question-item" style={{ marginBottom: '0.6rem' }}>
                  <div className="qi-header">
                    <span><strong>Q{idx + 1}:</strong> {q.text}</span>
                    <button className="qi-delete" onClick={() => removeInlineQuestion(q.id || idx)}>✕</button>
                  </div>
                  <div className="qi-options">
                    {q.options.map((opt, i) => (
                      <span key={i} className={opt === q.correctAnswer ? 'qi-correct' : ''}>{opt}</span>
                    ))}
                  </div>
                </div>
              ))}

              {/* New question form */}
              {showInlineQForm && (
                <div style={{ background: 'var(--input-bg)', borderRadius: '10px', padding: '1.25rem', border: '1px solid var(--primary)' }}>
                  <div className="form-group">
                    <label>Question Text</label>
                    <input value={inlineQForm.text} onChange={e => setInlineQForm({ ...inlineQForm, text: e.target.value })} placeholder="Enter your question here..." />
                  </div>
                  {[0, 1, 2, 3].map(i => (
                    <div className="form-group" key={i}>
                      <label>Option {i + 1}</label>
                      <input
                        value={inlineQForm.options[i]}
                        onChange={e => { const o = [...inlineQForm.options]; o[i] = e.target.value; setInlineQForm({ ...inlineQForm, options: o }); }}
                        placeholder={`Option ${i + 1}`}
                      />
                    </div>
                  ))}
                  <div className="form-group">
                    <label>Correct Answer <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(must match one option exactly)</span></label>
                    <select
                      value={inlineQForm.correctAnswer}
                      onChange={e => setInlineQForm({ ...inlineQForm, correctAnswer: e.target.value })}
                      style={{ width: '100%', padding: '0.875rem 1rem', background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-main)', fontSize: '1rem', fontFamily: 'inherit' }}
                    >
                      <option value="">-- Select Correct Answer --</option>
                      {inlineQForm.options.filter(o => o).map((o, i) => <option key={i} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Explanation <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                    <input value={inlineQForm.explanation} onChange={e => setInlineQForm({ ...inlineQForm, explanation: e.target.value })} placeholder="Why is this the correct answer?" />
                  </div>
                  <button className="btn-primary" style={{ width: '100%' }} onClick={handleAddInlineQuestion}>✔ Add This Question</button>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowQuizModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleQuizSave}>{editingQuiz ? 'Save Changes' : `Create Quiz${quizQuestions.length > 0 ? ` (+ ${quizQuestions.length} questions)` : ''}`}</button>
            </div>
          </div>
        </div>
      )}

      {/* Question Add Modal */}
      {showQModal && (
        <div className="modal-overlay" onClick={() => setShowQModal(false)}>
          <div className="modal glass-panel" onClick={e => e.stopPropagation()}>
            <h2>Add Question</h2>
            <div className="form-group">
              <label>Question Text</label>
              <input value={qForm.text} onChange={e => setQForm({ ...qForm, text: e.target.value })} placeholder="Enter question..." />
            </div>
            {[0, 1, 2, 3].map(i => (
              <div className="form-group" key={i}>
                <label>Option {i + 1}</label>
                <input value={qForm.options[i]} onChange={e => { const opts = [...qForm.options]; opts[i] = e.target.value; setQForm({ ...qForm, options: opts }); }} placeholder={`Option ${i + 1}`} />
              </div>
            ))}
            <div className="form-group">
              <label>Correct Answer (must match one option exactly)</label>
              <input value={qForm.correctAnswer} onChange={e => setQForm({ ...qForm, correctAnswer: e.target.value })} placeholder="Exact correct option text" />
            </div>
            <div className="form-group">
              <label>Explanation</label>
              <input value={qForm.explanation} onChange={e => setQForm({ ...qForm, explanation: e.target.value })} placeholder="Why is this the answer?" />
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowQModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleAddQuestion}>Add Question</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminQuizManager;
