import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BiSearch, BiDownload, BiBookOpen, BiCalendar, BiGridAlt,
  BiFolder, BiChevronLeft, BiChevronRight, BiCheckCircle,
  BiXCircle, BiTrendingUp, BiFilterAlt, BiShieldQuarter,
  BiRocket, BiBrain, BiGroup, BiMessageRoundedDetail
} from 'react-icons/bi';
import api from '../../services/api';
import Dialog from '../../components/Dialog';
import EmptyState from '../../components/EmptyState';

const Home = ({ settings = {} }) => {
  const navigate = useNavigate();

  // Data states
  const [materials, setMaterials] = useState([]);
  const [popularMaterials, setPopularMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Search & Filter states
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedSem, setSelectedSem] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [sort, setSort] = useState('newest');
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Dialog & Toast states
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [activeMaterial, setActiveMaterial] = useState(null);
  const [downloadPasswordError, setDownloadPasswordError] = useState('');
  const [toast, setToast] = useState(null);

  // Filter options lists
  const departments = ['Computer Science Engineering', 'Information Technology', 'Electronics and Communication Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Electrical and Electronics Engineering','Artificial Intelligence and Data Science', 'Artificial Intelligence and Machine Learning'];
  const semesters = ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'];
  const years = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

  useEffect(() => {
    fetchCategories();
    fetchPopularMaterials();
  }, []);

  useEffect(() => {
    fetchMaterials();
  }, [selectedCategory, selectedDept, selectedSem, selectedYear, sort, page]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      showToast('danger', 'Failed to load categories');
    }
  };

  const fetchPopularMaterials = async () => {
    try {
      const res = await api.get('/materials?sort=popular&limit=3');
      if (res.data.success) {
        setPopularMaterials(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load popular materials', err);
    }
  };

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const params = {
        page, limit: 6, sort, isAdmin: 'false'
      };
      if (search) params.search = search;
      if (selectedCategory) params.category = selectedCategory;
      if (selectedDept) params.department = selectedDept;
      if (selectedSem) params.semester = selectedSem;
      if (selectedYear) params.year = selectedYear;

      const res = await api.get('/materials', { params });
      if (res.data.success) {
        setMaterials(res.data.data);
        setTotalPages(res.data.pagination.pages);
      }
    } catch (err) {
      showToast('danger', 'Failed to fetch materials catalog');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchMaterials();
    document.getElementById('materials').scrollIntoView({ behavior: 'smooth' });
  };

  const triggerDownloadPrompt = (material) => {
    setActiveMaterial(material);
    setDownloadPasswordError('');
    setIsDownloadOpen(true);
  };

  const handleDownloadPasswordSubmit = async (password) => {
    try {
      const verifyRes = await api.post('/download/verify', { password });
      if (verifyRes.data.success) {
        setIsDownloadOpen(false);
        showToast('success', 'Starting download...');
        const downloadUrl = `http://localhost:5000/api/download/${activeMaterial._id}?password=${encodeURIComponent(password)}`;
        window.open(downloadUrl, '_blank');
        setTimeout(() => fetchPopularMaterials(), 3000);
      }
    } catch (err) {
      setDownloadPasswordError('Incorrect download password. Please try again.');
    }
  };

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryGradient = (catName = '') => {
    return 'var(--accent-light)'; // Simplified to use our theme color for missing thumbnails
  };

  return (
    <div className="main-content">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <span className="hero-tag">Welcome to {settings.websiteName || 'Acadex'}</span>
          <h1 className="hero-title">
            Your Premium <span>Educational</span> Hub
          </h1>
          <p className="hero-desc">
            Access thousands of quality study materials, lecture notes, and question papers securely and instantly. Designed for modern learning.
          </p>

          <form onSubmit={handleSearchSubmit} className="search-wrapper">
            <div className="search-box">
              <BiSearch size={22} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search materials, subjects, or departments..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ borderRadius: '50px', padding: '0.75rem 2rem' }}>
                Search
              </button>
            </div>
          </form>
        </div>
      </section>
      {/* Materials Section */}
      <section id="materials" style={{ padding: '5rem 0' }}>
        <div className="container">
          
          {/* Popular Materials Section */}
          {popularMaterials.length > 0 && !search && page === 1 && (
            <div style={{ marginBottom: '5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
                <BiTrendingUp size={28} style={{ color: 'var(--accent-primary)' }} />
                <h2 style={{ fontSize: '2rem', marginBottom: 0 }}>Trending Downloads</h2>
              </div>
              
              <div className="materials-grid">
                {popularMaterials.map((material) => (
                  <div key={material._id} className="premium-card material-card" style={{ padding: 0 }}>
                    <div className="material-card-banner" style={{ background: material.thumbnailUrl ? 'none' : 'var(--accent-light)' }}>
                      {material.thumbnailUrl ? (
                        <img src={`http://localhost:5000${material.thumbnailUrl}`} alt={material.title} className="material-card-thumb" />
                      ) : (
                        <BiBookOpen className="material-card-icon" />
                      )}
                      <span className="material-card-tag">{material.category?.name || 'Material'}</span>
                    </div>
                    <div className="material-card-content">
                      <h3 className="material-card-title" style={{ height: '3.6em', overflow: 'hidden' }}>{material.title}</h3>
                      <div className="material-card-meta">
                        <div className="meta-item"><BiFolder /> <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{material.subject}</span></div>
                        <div className="meta-item"><BiCalendar /> <span>{new Date(material.uploadDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span></div>
                        <div className="meta-item" style={{ gridColumn: 'span 2', color: 'var(--accent-primary)', fontWeight: 600 }}>
                          {material.department} ({material.semester})
                        </div>
                      </div>
                      <div className="material-card-actions">
                        <button className="btn btn-secondary" onClick={() => navigate(`/material/${material._id}`)}>View</button>
                        <button className="btn btn-primary" onClick={() => triggerDownloadPrompt(material)}><BiDownload /> Download</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BiGridAlt size={28} style={{ color: 'var(--accent-primary)' }} />
              <h2 style={{ fontSize: '2rem', marginBottom: 0 }}>Explore Catalog</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <BiFilterAlt style={{ color: 'var(--text-muted)' }} />
              <select className="form-input" style={{ padding: '0.5rem 1rem' }} value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="category-pills">
            <button className={`category-pill ${selectedCategory === '' ? 'active' : ''}`} onClick={() => { setSelectedCategory(''); setPage(1); }}>
              All Categories
            </button>
            {categories.map((cat) => (
              <button key={cat._id} className={`category-pill ${selectedCategory === cat._id ? 'active' : ''}`} onClick={() => { setSelectedCategory(cat._id); setPage(1); }}>
                {cat.name}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="premium-card" style={{ marginBottom: '3rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Department</label>
                <select className="form-input" value={selectedDept} onChange={(e) => { setSelectedDept(e.target.value); setPage(1); }}>
                  <option value="">All Departments</option>
                  {departments.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Semester</label>
                <select className="form-input" value={selectedSem} onChange={(e) => { setSelectedSem(e.target.value); setPage(1); }}>
                  <option value="">All Semesters</option>
                  {semesters.map((sem) => <option key={sem} value={sem}>{sem}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Year</label>
                <select className="form-input" value={selectedYear} onChange={(e) => { setSelectedYear(e.target.value); setPage(1); }}>
                  <option value="">All Years</option>
                  {years.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Catalog Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '5rem' }}>
              <div style={{ width: '50px', height: '50px', border: '4px solid var(--accent-light)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
              <p>Loading catalog...</p>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : materials.length === 0 ? (
            <EmptyState title="No Materials Found" description="Try adjusting your search or filters to find what you're looking for." actionText="Clear Filters" onAction={() => { setSearch(''); setSelectedCategory(''); setSelectedDept(''); setSelectedSem(''); setSelectedYear(''); setSort('newest'); setPage(1); }} />
          ) : (
            <>
              <div className="materials-grid">
                {materials.map((material) => (
                  <div key={material._id} className="premium-card material-card" style={{ padding: 0 }}>
                    <div className="material-card-banner" style={{ background: material.thumbnailUrl ? 'none' : 'var(--accent-light)' }}>
                      {material.thumbnailUrl ? (
                        <img src={`http://localhost:5000${material.thumbnailUrl}`} alt={material.title} className="material-card-thumb" />
                      ) : (
                        <BiBookOpen className="material-card-icon" />
                      )}
                      <span className="material-card-tag">{material.category?.name || 'Material'}</span>
                    </div>
                    <div className="material-card-content">
                      <h3 className="material-card-title" style={{ height: '3.6em', overflow: 'hidden' }}>{material.title}</h3>
                      <div className="material-card-meta">
                        <div className="meta-item"><BiFolder /> <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{material.subject}</span></div>
                        <div className="meta-item"><BiCalendar /> <span>{new Date(material.uploadDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span></div>
                        <div className="meta-item" style={{ gridColumn: 'span 2', color: 'var(--accent-primary)', fontWeight: 600 }}>
                          {material.department} ({material.semester})
                        </div>
                        <div className="meta-item" style={{ gridColumn: 'span 2', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          Size: {formatBytes(material.fileSize)}
                        </div>
                      </div>
                      <div className="material-card-actions">
                        <button className="btn btn-secondary" onClick={() => navigate(`/material/${material._id}`)}>View</button>
                        <button className="btn btn-primary" onClick={() => triggerDownloadPrompt(material)}><BiDownload /> Download</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '4rem' }}>
                  <button className="btn btn-icon" disabled={page === 1} onClick={() => setPage(p => Math.max(p - 1, 1))} style={{ opacity: page === 1 ? 0.5 : 1 }}>
                    <BiChevronLeft size={24} />
                  </button>
                  <span style={{ fontWeight: 600 }}>Page {page} of {totalPages}</span>
                  <button className="btn btn-icon" disabled={page === totalPages} onClick={() => setPage(p => Math.min(p + 1, totalPages))} style={{ opacity: page === totalPages ? 0.5 : 1 }}>
                    <BiChevronRight size={24} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Download Password Dialog */}
      <Dialog
        isOpen={isDownloadOpen}
        type="password"
        title="Download Protection"
        message={`Enter the security password to download "${activeMaterial?.title}".`}
        placeholder="Enter Download Password"
        error={downloadPasswordError}
        onSubmit={handleDownloadPasswordSubmit}
        onClose={() => setIsDownloadOpen(false)}
      />

      {/* Toasts */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            {toast.type === 'success' ? <BiCheckCircle size={24} style={{ color: 'var(--success)' }} /> : <BiXCircle size={24} style={{ color: 'var(--danger)' }} />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
