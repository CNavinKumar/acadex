import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BiFolder,
  BiCategory,
  BiDownload,
  BiCloudUpload,
  BiTimeFive,
  BiHash,
  BiGlobe,
  BiFile
} from 'react-icons/bi';
import api from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalMaterials: 0,
    totalCategories: 0,
    totalDownloads: 0,
    recentUploads: []
  });
  const [downloadLogs, setDownloadLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/materials/stats');
      if (res.data.success) {
        setStats(res.data.stats);
        setDownloadLogs(res.data.downloadLogs);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const cardItems = [
    {
      title: 'Total Materials',
      value: stats.totalMaterials,
      icon: BiFolder,
      color: 'var(--accent-primary)'
    },
    {
      title: 'Categories',
      value: stats.totalCategories,
      icon: BiCategory,
      color: 'var(--success)' // Green
    },
    {
      title: 'Downloads',
      value: stats.totalDownloads,
      icon: BiDownload,
      color: 'var(--warning)' // Amber
    },
    {
      title: 'Recent Uploads',
      value: stats.recentUploads.length,
      icon: BiCloudUpload,
      color: 'var(--danger)' // Red
    }
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
        <div style={{
          width: '32px',
          height: '32px',
          border: '3px solid var(--accent-glow)',
          borderTopColor: 'var(--accent-primary)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading dashboard statistics...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Dashboard Cards Grid */}
      <div className="dashboard-grid">
        {cardItems.map((card, idx) => (
          <div key={idx} className="glass-card stat-card" style={{ cursor: 'default' }}>
            <div className="stat-info">
              <h3>{card.title}</h3>
              <p>{card.value}</p>
            </div>
            <div className="stat-icon" style={{ background: `${card.color}15`, color: card.color }}>
              <card.icon size={26} />
            </div>
          </div>
        ))}
      </div>

      {/* Grid: Recent Uploads & Download History */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }} className="dashboard-subgrids">
        
        {/* Recent Uploads Card */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <BiCloudUpload size={22} style={{ color: 'var(--accent-primary)' }} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Recent Uploads</h2>
          </div>
          
          {stats.recentUploads.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No study materials uploaded yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexTheme: 'column', flexDirection: 'column', gap: '1rem' }}>
              {stats.recentUploads.map((material) => (
                <div key={material._id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)'
                }}>
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-glow)',
                    color: 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.25rem'
                  }}>
                    <BiFile />
                  </div>
                  <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {material.title}
                    </h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {material.department} &bull; {material.semester}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <BiTimeFive />
                    {new Date(material.uploadDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Download History Log Card */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <BiTimeFive size={22} style={{ color: 'var(--accent-primary)' }} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Download History Log</h2>
          </div>

          {downloadLogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No download activities recorded.
            </div>
          ) : (
            <div className="table-container" style={{ border: 'none', boxShadow: 'none', background: 'transparent' }}>
              <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '0.75rem 1rem' }}>Title</th>
                    <th style={{ padding: '0.75rem 1rem' }}>IP Address</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {downloadLogs.map((log) => (
                    <tr key={log._id}>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 600, maxWidth: '160px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {log.materialId?.title || 'Deleted Material'}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <BiGlobe style={{ color: 'var(--text-muted)' }} />
                        {log.ip}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)' }}>
                        {new Date(log.downloadedAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Embedded CSS style for dashboard grids responsive wrap */}
      <style>{`
        @media (max-width: 992px) {
          .dashboard-subgrids {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
