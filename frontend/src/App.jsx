import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  Send, 
  Upload, 
  FileText, 
  Loader2, 
  Database, 
  MessageSquare, 
  ChevronDown, 
  ChevronUp, 
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import './App.css';
import ReactMarkdown from 'react-markdown';

const API_BASE = 'http://localhost:3000';

function App() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [ingestionStatus, setIngestionStatus] = useState('');
  const [files, setFiles] = useState([]);
  
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    setIngestionStatus('Uploading...');
    const formData = new FormData();
    formData.append('file', file);

    try {
      setIngestionStatus('Extracting & Vectorizing...');
      const response = await axios.post(`${API_BASE}/ingest`, formData);
      setFiles(prev => [...new Set([...prev, file.name])]);
      
      setMessages(prev => [...prev, { 
        role: 'system', 
        content: `Successfully integrated "${file.name}" into knowledge base. Created ${response.data.chunks} semantic vectors.`,
        icon: 'success'
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { 
        role: 'system', 
        content: `Failed to process ${file.name}. Please ensure it is a valid PDF or Text file.`,
        icon: 'error'
      }]);
    } finally {
      setIsUploading(false);
      setIngestionStatus('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim() || isLoading) return;

    const userQuestion = question;
    setQuestion('');
    setMessages(prev => [...prev, { role: 'user', content: userQuestion }]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/ask`, { question: userQuestion });
      
      // Parse context if it's a string from backend
      const contextChunks = response.data.context ? response.data.context.split('\n') : [];

      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: response.data.answer,
        sources: contextChunks.filter(c => c.trim().length > 0)
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: 'I encountered an error while searching your knowledge base. Please try rephrasing or check your connection.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <header>
        <div className="header-title">
          <h1>ANTIGRAVITY RAG</h1>
        </div>
        <div className="header-status">
          <div className="status-indicator"></div>
          <span>Cloud Intelligence Active</span>
        </div>
      </header>

      <main className="main-content">
        {/* Sidebar */}
        <div className="sidebar">
          <section>
            <div className="section-label">
              <Database size={14} />
              <span>Knowledge Base</span>
            </div>
            
            <div 
              className="drop-zone"
              onClick={() => !isUploading && fileInputRef.current.click()}
            >
              {isUploading ? (
                <Loader2 className="animate-spin" size={24} color="#6366f1" />
              ) : (
                <Upload size={24} color="#94a3b8" />
              )}
              <p>{isUploading ? (ingestionStatus || 'Processing...') : 'Add Source Document'}</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handleUpload}
                accept=".pdf,.txt"
                disabled={isUploading}
              />
            </div>
          </section>

          <section className="file-list">
            <div className="section-label">
              <span>Ingested Data</span>
              <span style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>{files.length}</span>
            </div>
            {files.length === 0 ? (
              <div className="empty-state" style={{ textAlign: 'center', padding: '2rem', opacity: 0.5 }}>
                <Search size={32} style={{ marginBottom: '1rem', display: 'block', margin: '0 auto' }} />
                <p style={{ fontSize: '0.8rem' }}>No documents in memory</p>
              </div>
            ) : (
              files.map((f, i) => (
                <div key={i} className="file-item">
                  <FileText size={14} color="#6366f1" />
                  <span>{f}</span>
                </div>
              ))
            )}
          </section>
        </div>

        {/* Chat Window */}
        <div className="chat-window">
          <div className="chat-history">
            {messages.length === 0 && (
              <div className="welcome-hero" style={{ margin: 'auto', textAlign: 'center', maxWidth: '400px' }}>
                <div className="glass-card" style={{ padding: '2rem', background: 'rgba(99,102,241,0.05)' }}>
                  <MessageSquare size={48} color="#6366f1" style={{ marginBottom: '1.5rem' }} />
                  <h2 style={{ marginBottom: '0.5rem' }}>Welcome to Antigravity</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                    Upload your documents to create a semantic knowledge base. 
                    I'll use vector search to provide precise answers with source citations.
                  </p>
                </div>
              </div>
            )}

            {messages.map((m, i) => {
              if (m.role === 'system') {
                return (
                  <div key={i} className="system-message" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {m.icon === 'success' ? <CheckCircle2 size={16} color="#22c55e" /> : <AlertCircle size={16} color="#ef4444" />}
                    <span>{m.content}</span>
                  </div>
                );
              }

              return (
                <div key={i} className={`message-wrapper ${m.role}`}>
                  <div className="message-bubble">
                    {m.role === 'ai' ? (
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    ) : (
                      m.content
                    )}
                  </div>
                  <div className="message-meta">
                    <span>{m.role === 'user' ? 'YOU' : 'ANTIGRAVITY'}</span>
                    <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              );
            })}
            
            {isLoading && (
              <div className="message-wrapper ai" style={{ opacity: 0.7 }}>
                <div className="message-bubble" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Loader2 className="animate-spin" size={16} />
                  <span>Analyzing knowledge base...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="input-container">
            <form className="input-wrapper" onSubmit={handleAsk}>
              <input 
                type="text" 
                placeholder="Query your knowledge base..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={isLoading}
              />
              <button type="submit" className="send-btn" disabled={isLoading || !question.trim()}>
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
