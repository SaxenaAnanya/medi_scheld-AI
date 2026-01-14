import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, User, Sparkles, Plus, CheckCircle, AlertCircle, Info, Stethoscope, Briefcase, X, Trash2, AlertTriangle } from 'lucide-react';
import { format, addMinutes, startOfToday, isSameDay } from 'date-fns';

const API_BASE = 'http://localhost:5001/api';

const Toast = ({ message, type, onClose }) => (
  <div className={`toast toast-${type}`} style={{
    position: 'fixed',
    bottom: '30px',
    right: '30px',
    padding: '16px 24px',
    borderRadius: '16px',
    background: 'white',
    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    zIndex: 1000,
    border: '1px solid #f1f5f9',
    animation: 'toastIn 0.3s ease-out'
  }}>
    {type === 'success' ? <CheckCircle className="text-accent" /> : <AlertCircle style={{ color: '#ef4444' }} />}
    <span style={{ fontWeight: '600', color: '#1e293b' }}>{message}</span>
    <X size={18} style={{ cursor: 'pointer', color: '#94a3b8' }} onClick={onClose} />
  </div>
);

const Modal = ({ isOpen, title, children, onClose, onConfirm, confirmText = "Confirm", confirmVariant = "primary" }) => {
  if (!isOpen) return null;
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.4)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div className="glass-card" style={{
        width: '400px',
        padding: '32px',
        background: 'white',
        border: '1px solid #f1f5f9',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }}>
        <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          {confirmVariant === 'danger' && <AlertTriangle style={{ color: '#ef4444' }} />}
          {title}
        </h3>
        <div style={{ marginBottom: '24px', color: '#64748b', lineHeight: '1.5' }}>
          {children}
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} className="btn-cancel" style={{ padding: '10px 20px', background: '#f1f5f9', color: '#64748b' }}>Cancel</button>
          <button 
            onClick={onConfirm} 
            className="btn-primary" 
            style={{ 
              padding: '10px 24px', 
              background: confirmVariant === 'danger' ? '#ef4444' : 'var(--primary)',
              boxShadow: confirmVariant === 'danger' ? '0 4px 12px rgba(239, 68, 68, 0.2)' : '0 4px 12px rgba(42, 111, 223, 0.2)'
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [aiSlots, setAiSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [cancelModal, setCancelModal] = useState({ isOpen: false, appointmentId: null });
  const [bookingForm, setBookingForm] = useState({
    patientId: '65a3f4e9a1b2c3d4e5f6bc78', // Mock Patient: John Doe
    startTime: '',
    endTime: '',
    notes: ''
  });

  useEffect(() => {
    fetchAppointments();
    const mockDoctor = {
      _id: '65a3f4e9a1b2c3d4e5f6bc79',
      name: 'Dr. Sarah Wilson',
      specialty: 'Cardiologist',
      availability: [{ day: format(new Date(), 'EEEE'), slots: [{ start: '09:00', end: '17:00' }] }]
    };
    setDoctors([mockDoctor]);
    setSelectedDoctor(mockDoctor);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(`${API_BASE}/appointments`);
      setAppointments(res.data);
    } catch (err) {
      console.error('Error fetching appointments', err);
    }
  };

  const getAiSuggestions = async () => {
    if (!selectedDoctor) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/ai/suggest-slots`, {
        doctorId: selectedDoctor._id,
        date: format(selectedDate, 'yyyy-MM-dd')
      });
      setAiSlots(res.data);
      showToast('AI Optimization Complete', 'success');
    } catch (err) {
      console.error('AI suggestion failed', err);
      showToast('AI failed to generate slots', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (slot) => {
    try {
      const startDateTime = new Date(selectedDate);
      const [sh, sm] = slot.start.split(':');
      startDateTime.setHours(parseInt(sh), parseInt(sm), 0, 0);

      const endDateTime = new Date(selectedDate);
      const [eh, em] = slot.end.split(':');
      endDateTime.setHours(parseInt(eh), parseInt(em), 0, 0);

      await axios.post(`${API_BASE}/appointments`, {
        doctorId: selectedDoctor._id,
        patientId: bookingForm.patientId,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        notes: bookingForm.notes
      });
      
      showToast('Appointment Booked Successfully!');
      fetchAppointments();
      setAiSlots([]);
    } catch (err) {
      showToast(err.response?.data?.message || 'Booking failed', 'error');
    }
  };

  const handleCancelClick = (id) => {
    setCancelModal({ isOpen: true, appointmentId: id });
  };

  const confirmCancellation = async () => {
    try {
      await axios.patch(`${API_BASE}/appointments/${cancelModal.appointmentId}/cancel`);
      showToast('Appointment Cancelled');
      setCancelModal({ isOpen: false, appointmentId: null });
      fetchAppointments();
    } catch (err) {
      showToast('Failed to cancel appointment', 'error');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      
      <Modal 
        isOpen={cancelModal.isOpen}
        title="Cancel Appointment"
        confirmText="Yes, Cancel"
        confirmVariant="danger"
        onClose={() => setCancelModal({ isOpen: false, appointmentId: null })}
        onConfirm={confirmCancellation}
      >
        Are you sure you want to cancel this appointment? This action cannot be undone and the slot will be released for other patients.
      </Modal>

      {/* Premium Header */}
      <header style={{ marginBottom: '60px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <div style={{ background: 'var(--primary)', color: 'white', padding: '8px', borderRadius: '12px' }}>
              <Stethoscope size={24} />
            </div>
            <h1 style={{ fontSize: '2.5rem', color: '#0f172a', margin: 0 }}>MediSched AI</h1>
          </div>
          <p style={{ color: '#64748b', fontSize: '1.1rem', maxWidth: '600px' }}>
            The next generation of healthcare scheduling. Our AI engine optimizes doctor availability to find you the most efficient booking slots.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
          <div className="badge badge-ai" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', fontSize: '0.9rem' }}>
            <Sparkles size={18} />
            Powered by Gemini 2.5 AI
          </div>
          <div style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <User size={14} /> Logged in as: <strong>John Doe (Patient)</strong>
          </div>
        </div>
      </header>

      {/* Info Hero Box */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '40px', background: 'linear-gradient(90deg, #f0f4ff 0%, #ffffff 100%)', display: 'flex', gap: '20px', alignItems: 'center' }}>
        <div style={{ background: '#dbeafe', color: 'var(--primary)', padding: '12px', borderRadius: '50%' }}>
          <Info size={24} />
        </div>
        <div>
          <h3 style={{ margin: '0 0 4px 0' }}>Why use AI Scheduling?</h3>
          <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem' }}>
            Our AI analyzes live doctor schedules and previous booking patterns to suggest slots that <strong>minimize patient wait times</strong> and <strong>maximize clinic efficiency</strong>.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '40px' }}>
        {/* Booking Section */}
        <section className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem' }}>
            <Plus className="text-primary" />
            Book a New Appointment
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>1. Select Healthcare Provider</label>
              <div style={{ position: 'relative' }}>
                <select style={{ width: '100%', paddingLeft: '44px' }}>
                  {doctors.map(d => <option key={d._id} value={d._id}>{d.name} ({d.specialty})</option>)}
                </select>
                <Briefcase size={18} style={{ position: 'absolute', left: '16px', top: '14px', color: '#94a3b8' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', color: '#475569' }}>2. Optimization Engine</label>
              <button 
                onClick={getAiSuggestions} 
                className="btn-primary" 
                disabled={loading}
                style={{ width: '100%', height: '56px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}
              >
                {loading ? 'Analyzing schedules...' : <>
                  <Sparkles size={20} />
                  Find Optimal Slots with AI
                </>}
              </button>
            </div>

            {aiSlots.length > 0 && (
              <div style={{ marginTop: '16px', animation: 'fadeIn 0.5s ease-out' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <CheckCircle size={16} style={{ color: 'var(--accent)' }} />
                  <span style={{ fontWeight: '600', color: '#64748b' }}>AI Recommendations Found:</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                  {aiSlots.map((slot, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => handleBook(slot)}
                      style={{ 
                        padding: '16px 12px', 
                        borderRadius: '16px', 
                        border: '2px solid #f1f5f9', 
                        background: 'white',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = '#f1f5f9'}
                    >
                      <div style={{ fontWeight: '700', fontSize: '1.2rem', color: 'var(--primary)' }}>{slot.start}</div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>30 mins</div>
                    </button>
                  ))}
                </div>
                <p style={{ marginTop: '12px', fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>
                  These slots are optimized for minimal wait time.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Schedule View */}
        <section className="glass-card" style={{ padding: '32px' }}>
          <h2 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem' }}>
            <Clock className="text-primary" />
            Clinic Schedule
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '550px', overflowY: 'auto', paddingRight: '8px' }}>
            {appointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', background: '#f8fafc', borderRadius: '24px' }}>
                <Calendar size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
                <p style={{ color: '#94a3b8', fontWeight: '500' }}>No appointments scheduled for today.</p>
              </div>
            ) : (
              appointments.sort((a,b) => new Date(a.startTime) - new Date(b.startTime)).map(app => (
                <div key={app._id} style={{ 
                  background: 'white', 
                  borderRadius: '20px', 
                  padding: '20px', 
                  border: '1px solid #f1f5f9',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
                }}>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <User size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', color: '#1e293b' }}>{app.patient?.name || 'Unknown Patient'}</div>
                      <div style={{ fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> {format(new Date(app.startTime), 'h:mm a')} - {format(new Date(app.endTime), 'h:mm a')}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="badge badge-ai" style={{ textTransform: 'capitalize' }}>
                      {app.status}
                    </div>
                    {app.status === 'booked' && (
                      <button 
                        onClick={() => handleCancelClick(app._id)}
                        className="btn-cancel"
                        title="Cancel Appointment"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .text-primary { color: var(--primary); }
        .text-accent { color: var(--accent); }
        select { -webkit-appearance: none; appearance: none; cursor: pointer; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; borderRadius: 10px; }
        .btn-cancel {
          background: transparent;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          padding: 8px;
          border-radius: 10px;
          transition: all 0.2s;
        }
        .btn-cancel:hover {
          color: #ef4444;
          background: #fef2f2;
        }
      `}</style>
    </div>
  );
}

export default App;
