import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Send, Briefcase, Zap, CheckCircle } from 'lucide-react';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [proposal, setProposal] = useState('');

  // Leads Scrape karne ka function
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5001/api/scrape-leads?query=${query}`);
      setLeads(res.data);
    } catch (err) {
      console.error("Scraping error", err);
    }
    setLoading(false);
  };

  // AI Proposal generate karne ka function
  const generateAIProposal = async (lead) => {
    setSelectedLead(lead);
    setProposal("AI is thinking...");
    try {
      const res = await axios.post('http://localhost:5001/api/generate-proposal', {
        clientName: lead.name,
        projectDetails: query
      });
      setProposal(res.data.proposal);
    } catch (err) {
      setProposal("AI Error: Check Backend/API Key");
    }
  };

  return (
    <div className="saas-container">
      {/* --- Sidebar --- */}
      <aside className="sidebar">
        <div className="logo">AGENCY<span>BOT</span></div>
        <nav>
          <div className="nav-item active"><Briefcase size={20}/> Leads Hunter</div>
          <div className="nav-item"><Zap size={20}/> Auto Outreach</div>
          <div className="nav-item"><CheckCircle size={20}/> Closed Deals</div>
        </nav>
      </aside>

      {/* --- Main Content --- */}
      <main className="main-content">
        <header className="top-nav">
          <h1>Freelance Automation Central</h1>
          <div className="search-box">
            <input 
              type="text" 
              placeholder="Search Niche (e.g. Web Design Dubai)..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button onClick={fetchLeads}><Search size={18}/></button>
          </div>
        </header>

        <div className="dashboard-grid">
          {/* Left: Lead List */}
          <section className="leads-panel">
            <h2>Live Opportunities {loading && <span className="loader">...</span>}</h2>
            <div className="lead-list">
              {leads.map(lead => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={lead.id} 
                  className={`lead-card ${selectedLead?.id === lead.id ? 'active' : ''}`}
                  onClick={() => generateAIProposal(lead)}
                >
                  <div className="lead-info">
                    <h4>{lead.name}</h4>
                    <p>{lead.industry} • {lead.status}</p>
                  </div>
                  <Send size={16} className="send-icon"/>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Right: AI Workspace */}
          <section className="ai-panel">
            <h2>AI Proposal Studio</h2>
            {selectedLead ? (
              <div className="proposal-box">
                <div className="client-header">To: {selectedLead.name}</div>
                <textarea 
                  value={proposal} 
                  onChange={(e) => setProposal(e.target.value)}
                />
                <button className="btn-send-outreach">Send Cold Email Now</button>
              </div>
            ) : (
              <div className="empty-state">Select a lead to generate AI proposal</div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;