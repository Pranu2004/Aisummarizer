import React, { useEffect, useState } from 'react';

const DocumentList = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDocuments = async () => {
        try {
            const response = await fetch('/api/documents/');
            const data = await response.json();
            setDocuments(data);
        } catch (error) {
            console.error("Error fetching documents:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
        // Optional: Poll every few seconds or use a context to update on new upload
        const interval = setInterval(fetchDocuments, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div style={{ color: 'var(--secondary-text)', marginTop: '2rem' }}>Loading recent papers...</div>;
    if (documents.length === 0) return null;

    return (
        <div style={{ marginTop: '4rem', textAlign: 'left' }}>
            <h3 className="section-title">📚 Recent Papers</h3>
            <div className="metadata-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
                {documents.map((doc) => (
                    <div key={doc.id} className="card" style={{ padding: '1.5rem', cursor: 'pointer', transition: '0.2s' }}>
                        <div className="metadata-label">{new Date(doc.upload_date).toLocaleDateString()}</div>
                        <h4 style={{ margin: '0.5rem 0', color: 'var(--text-color)' }}>{doc.title}</h4>
                        <div style={{ fontSize: '0.9rem', color: 'var(--secondary-text)', marginBottom: '1rem' }}>
                            {doc.author || "Unknown Author"}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: '1.4' }}>
                            {doc.overview ? doc.overview.substring(0, 100) + "..." : "No overview available."}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DocumentList;
