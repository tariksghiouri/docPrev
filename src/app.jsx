import React, { useState, useEffect } from 'react';
import * as mammoth from 'mammoth';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [previewContent, setPreviewContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [error, setError] = useState(null);

  // Dynamically import all .docx files from /data folder
  useEffect(() => {
    const loadDocuments = async () => {
      try {
        // Use Vite's import.meta.glob to get all docx files
        const files = import.meta.glob('./data/*.{docx,doc}', { 
        query: '?url', 
        import: 'default', 
        eager: true 
        });
                
        const docs = Object.entries(files).map(([path, url]) => ({
          name: path.split('/').pop(),
          path: url,
        }));
        
        setDocuments(docs);
      } catch (err) {
        console.error('Error loading documents:', err);
      } finally {
        setIsLoadingList(false);
      }
    };

    loadDocuments();
  }, []);

  const loadDocument = async (doc) => {
    setSelectedDoc(doc);
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(doc.path);
      if (!response.ok) throw new Error('Failed to load document');
      const arrayBuffer = await response.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      setPreviewContent(result.value);
    } catch (err) {
      setError('Unable to load document preview');
      setPreviewContent('');
    } finally {
      setIsLoading(false);
    }
  };

  const closePreview = () => {
    setSelectedDoc(null);
    setPreviewContent('');
    setError(null);
  };

  return (
    <div style={styles.container}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap');
        
        * { box-sizing: border-box; }
        
        body { 
          margin: 0; 
          background: #fff; 
          font-family: 'IBM Plex Sans', sans-serif;
        }
        
        ::selection {
          background: #000;
          color: #fff;
        }
        
        .doc-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 0;
          border-bottom: 1px solid #e5e5e5;
          cursor: pointer;
          transition: none;
        }
        
        .doc-item:hover .doc-name {
          text-decoration: underline;
        }
        
        .doc-item:last-child {
          border-bottom: none;
        }
        
        .close-btn:hover {
          background: #000;
          color: #fff;
        }
        
        .preview-content h1 {
          font-size: 24px;
          font-weight: 600;
          margin: 0 0 24px 0;
          padding-bottom: 16px;
          border-bottom: 1px solid #000;
        }
        
        .preview-content h2 {
          font-size: 18px;
          font-weight: 600;
          margin: 32px 0 16px 0;
        }
        
        .preview-content h3 {
          font-size: 16px;
          font-weight: 600;
          margin: 24px 0 12px 0;
        }
        
        .preview-content p {
          margin: 0 0 16px 0;
          line-height: 1.7;
        }
        
        .preview-content ul, .preview-content ol {
          margin: 0 0 16px 0;
          padding-left: 24px;
        }
        
        .preview-content li {
          margin-bottom: 8px;
          line-height: 1.6;
        }
        
        .preview-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 16px 0;
        }
        
        .preview-content th, .preview-content td {
          border: 1px solid #000;
          padding: 12px;
          text-align: left;
        }
        
        .preview-content th {
          background: #f5f5f5;
          font-weight: 600;
        }
      `}</style>

      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.title}>Documents</h1>
        <span style={styles.count}>
          {isLoadingList ? '...' : `${documents.length} files`}
        </span>
      </header>

      {/* Document List */}
      <main style={styles.main}>
        <div style={styles.listHeader}>
          <span style={styles.listHeaderText}>NAME</span>
        </div>
        
        <div style={styles.list}>
          {isLoadingList ? (
            <div style={styles.listLoading}>Loading...</div>
          ) : documents.length === 0 ? (
            <div style={styles.empty}>No documents found in /data</div>
          ) : (
            documents.map((doc, index) => (
              <div
                key={index}
                className="doc-item"
                onClick={() => loadDocument(doc)}
              >
                <span style={styles.docIcon}>⬚</span>
                <span className="doc-name" style={styles.docName}>{doc.name}</span>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Preview Modal */}
      {selectedDoc && (
        <div style={styles.overlay} onClick={closePreview}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div style={styles.modalHeader}>
              <div style={styles.modalTitle}>
                <span style={styles.modalIcon}>⬚</span>
                <span style={styles.modalName}>{selectedDoc.name}</span>
              </div>
              <button 
                className="close-btn"
                style={styles.closeBtn}
                onClick={closePreview}
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div style={styles.modalContent}>
              {isLoading ? (
                <div style={styles.loading}>
                  <span style={styles.loadingText}>Loading...</span>
                </div>
              ) : error ? (
                <div style={styles.error}>{error}</div>
              ) : (
                <div 
                  className="preview-content"
                  style={styles.previewContent}
                  dangerouslySetInnerHTML={{ __html: previewContent }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#fff',
    fontFamily: "'IBM Plex Sans', sans-serif",
    color: '#000',
  },
  header: {
    padding: '48px 48px 24px',
    borderBottom: '1px solid #000',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: {
    fontSize: '32px',
    fontWeight: '600',
    margin: 0,
    letterSpacing: '-0.5px',
  },
  count: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: '14px',
    color: '#666',
  },
  main: {
    padding: '0 48px 48px',
  },
  listHeader: {
    padding: '16px 0',
    borderBottom: '1px solid #e5e5e5',
  },
  listHeaderText: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: '11px',
    fontWeight: '500',
    letterSpacing: '0.1em',
    color: '#999',
  },
  list: {
    // container for items
  },
  docIcon: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: '18px',
    color: '#000',
  },
  docName: {
    fontSize: '15px',
    fontWeight: '400',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px',
    zIndex: 1000,
  },
  modal: {
    background: '#fff',
    width: '100%',
    maxWidth: '720px',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #000',
  },
  modalHeader: {
    padding: '20px 24px',
    borderBottom: '1px solid #000',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexShrink: 0,
  },
  modalTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  modalIcon: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: '18px',
  },
  modalName: {
    fontSize: '15px',
    fontWeight: '500',
  },
  closeBtn: {
    width: '32px',
    height: '32px',
    border: '1px solid #000',
    background: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'IBM Plex Sans', sans-serif",
    transition: 'background 0.15s, color 0.15s',
  },
  modalContent: {
    padding: '32px',
    overflowY: 'auto',
    flex: 1,
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '64px',
  },
  loadingText: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: '14px',
    color: '#666',
  },
  error: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: '14px',
    color: '#666',
    textAlign: 'center',
    padding: '64px',
  },
  previewContent: {
    fontSize: '15px',
    lineHeight: '1.7',
  },
};