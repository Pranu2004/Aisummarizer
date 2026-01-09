import React, { useState } from 'react';

const Summarizer = () => {
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [dragActive, setDragActive] = useState(false);
    const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'summary', 'keypoints'

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (selectedFile) => {
        if (selectedFile.type !== "application/pdf") {
            setError("Please upload a PDF file.");
            setFile(null);
            return;
        }
        setFile(selectedFile);
        setError('');
        setResult(null);
    };

    const handleSubmit = async () => {
        if (!file) return;

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/summarize/', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Something went wrong');
            }

            const data = await response.json();
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <h2>Upload Research Paper</h2>
            <div
                className={`upload-area ${dragActive ? 'dragging' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    id="file-upload"
                    style={{ display: 'none' }}
                    onChange={handleChange}
                    accept="application/pdf"
                />
                <label htmlFor="file-upload" style={{ cursor: 'pointer' }}>
                    {file ? (
                        <div style={{ color: '#fff', fontWeight: 'bold' }}>{file.name}</div>
                    ) : (
                        <div>
                            <p style={{ marginBottom: '0.5rem', color: '#fff' }}>Drag & Drop your PDF here</p>
                            <p className="subtitle" style={{ fontSize: '0.9rem', marginBottom: 0 }}>or click to browse</p>
                        </div>
                    )}
                </label>
            </div>

            {error && <div style={{ color: '#f87171', marginTop: '1rem' }}>{error}</div>}

            <button
                className="button-primary"
                onClick={handleSubmit}
                disabled={!file || loading}
            >
                {loading ? 'Analyzing Paper...' : 'Extract Insights'}
            </button>

            {loading && <div className="loader"></div>}

            {result && (
                <div className="result-box">
                    <div className="stats" style={{ marginBottom: '2rem' }}>
                        <span>Title: {result.title}</span>
                    </div>

                    <div className="metadata-grid">
                        <div className="metadata-item">
                            <span className="metadata-label">Author</span>
                            <div className="metadata-value">{result.author || 'Unknown'}</div>
                        </div>
                        <div className="metadata-item">
                            <span className="metadata-label">Date</span>
                            <div className="metadata-value">{result.upload_date ? new Date(result.upload_date).toLocaleDateString() : 'Unknown'}</div>
                        </div>
                    </div>

                    <div className="view-options" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                        <button
                            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setActiveTab('overview')}
                            style={{ background: 'none', border: 'none', color: activeTab === 'overview' ? '#60a5fa' : 'var(--secondary-text)', cursor: 'pointer', fontSize: '1rem', padding: '0.5rem', fontWeight: activeTab === 'overview' ? 'bold' : 'normal', borderBottom: activeTab === 'overview' ? '2px solid #60a5fa' : 'none' }}
                        >
                            Overview
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
                            onClick={() => setActiveTab('summary')}
                            style={{ background: 'none', border: 'none', color: activeTab === 'summary' ? '#60a5fa' : 'var(--secondary-text)', cursor: 'pointer', fontSize: '1rem', padding: '0.5rem', fontWeight: activeTab === 'summary' ? 'bold' : 'normal', borderBottom: activeTab === 'summary' ? '2px solid #60a5fa' : 'none' }}
                        >
                            Short Summary
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'keypoints' ? 'active' : ''}`}
                            onClick={() => setActiveTab('keypoints')}
                            style={{ background: 'none', border: 'none', color: activeTab === 'keypoints' ? '#60a5fa' : 'var(--secondary-text)', cursor: 'pointer', fontSize: '1rem', padding: '0.5rem', fontWeight: activeTab === 'keypoints' ? 'bold' : 'normal', borderBottom: activeTab === 'keypoints' ? '2px solid #60a5fa' : 'none' }}
                        >
                            Key Points
                        </button>
                    </div>

                    <div className="tab-content" style={{ minHeight: '200px' }}>
                        {activeTab === 'overview' && (
                            <div className="animate-fade-in">
                                <h3 className="section-title">📄 Overview</h3>
                                <p className="overview-text">{result.overview}</p>
                            </div>
                        )}

                        {activeTab === 'summary' && (
                            <div className="animate-fade-in">
                                <h3 className="section-title">📝 Short Summary</h3>
                                <p style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '1rem', lineHeight: '1.6' }}>{result.summary}</p>
                            </div>
                        )}

                        {activeTab === 'keypoints' && (
                            <div className="animate-fade-in">
                                <h3 className="section-title">🔑 Key Insights</h3>
                                <ul className="key-points-list">
                                    {result.key_points && Array.isArray(result.key_points) && result.key_points.map((point, index) => (
                                        <li key={index} className="key-point-item">{point}</li>
                                    ))}
                                    {(!result.key_points || result.key_points.length === 0) && <p style={{ color: 'var(--secondary-text)' }}>No key points extracted.</p>}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Summarizer;
