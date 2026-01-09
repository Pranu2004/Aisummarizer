import React from 'react';
import Summarizer from './components/Summarizer';
import DocumentList from './components/DocumentList';

function App() {
  return (
    <div className="container">
      <h1>Insight Extractor</h1>
      <p className="subtitle">AI-Powered Research Paper Summarization</p>

      <Summarizer />
      <DocumentList />

      <footer style={{ marginTop: '4rem', color: 'var(--secondary-text)', fontSize: '0.8rem' }}>
        <p>&copy; 2026 AI Research Tools. Built with Django & React.</p>
      </footer>
    </div>
  );
}

export default App;
