import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonSearchbar,
  IonButton,
  IonBadge,
  IonToast,
  IonModal,
  IonIcon,
} from '@ionic/react';
import {
  personCircleOutline,
  callOutline,
  homeOutline,
  carOutline,
  peopleOutline,
  calendarOutline,
  logOutOutline,
  closeOutline,
  idCardOutline,
  informationCircleOutline,
  timeOutline,
} from 'ionicons/icons';
import { getVisitorsInsideCampus, processGateMovement } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function VisitorsInside({ history }) {
  const { selectedGate } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [enlargedImage, setEnlargedImage] = useState(null);
  const [selectedVisitor, setSelectedVisitor] = useState(null);

  const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200';
  const DEFAULT_ID_DOC = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600';

  useEffect(() => {
    fetchVisitorsInside();
  }, []);

  const fetchVisitorsInside = async () => {
    try {
      const res = await getVisitorsInsideCampus();
      if (res.success) {
        setVisitors(res.visitors || []);
      }
    } catch (e) {
      console.log('Sample visitors inside');
    }
  };

  const handleCheckOut = async (v) => {
    try {
      const res = await processGateMovement({
        registration_id: v.id,
        gate_name: selectedGate,
        direction: 'OUT',
        person_count: v.person_count || 1,
      });
      if (res.success) {
        setToastMsg(`Checked Out ${v.visitor_name} successfully!`);
        if (selectedVisitor?.id === v.id) {
          setSelectedVisitor(null);
        }
        fetchVisitorsInside();
      }
    } catch (e) {
      setToastMsg('Failed to check out visitor.');
    }
  };

  const filteredVisitors = visitors.filter(v =>
    (v.visitor_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (v.pass_code || '').toLowerCase().includes(search.toLowerCase()) ||
    (v.vehicle_no || '').toLowerCase().includes(search.toLowerCase()) ||
    (v.host_name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ '--background': '#800000', '--color': '#ffffff' }}>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" style={{ color: '#ffffff' }} />
          </IonButtons>
          <IonTitle style={{ fontWeight: 'bold' }}>Visitors Inside</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding" style={{ '--background': '#f8fafc' }}>
        
        {/* Search bar matching Image 1 Wireframe Screen 5 */}
        <IonSearchbar 
          value={search} 
          onIonChange={(e) => setSearch(e.detail.value)} 
          placeholder="Search by name, passcode, vehicle or host"
          style={{ padding: 0, marginBottom: '0.8rem' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
          <h4 style={{ margin: 0, fontSize: '0.88rem', color: '#475569', fontWeight: 'bold' }}>
            Currently Inside Campus ({filteredVisitors.length})
          </h4>
          <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
            Tap card to view full details
          </span>
        </div>

        {filteredVisitors.length === 0 && (
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '2.5rem 1rem',
            textAlign: 'center',
            color: '#64748b',
            border: '1px solid #e2e8f0',
            marginTop: '1rem'
          }}>
            <IonIcon icon={peopleOutline} style={{ fontSize: '48px', color: '#cbd5e1', marginBottom: '0.5rem' }} />
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#334155', fontWeight: 'bold' }}>No Visitors Currently Inside</h3>
            <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.8rem' }}>
              {search ? 'No inside visitors match your search filter.' : 'All visitors have departed or no check-ins have occurred yet today.'}
            </p>
          </div>
        )}

        {/* Visitors Inside Cards matching Image 1 Screen 5 */}
        {filteredVisitors.map((v) => (
          <IonCard 
            key={v.id} 
            className="card-wireframe" 
            style={{ 
              borderLeft: '4px solid #16a34a',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease'
            }}
          >
            <IonCardContent className="ion-padding" style={{ padding: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div 
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: 1, minWidth: 0 }}
                  onClick={() => setSelectedVisitor(v)}
                >
                  {/* Visitor Face Photo Thumbnail with Tap to Enlarge */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setEnlargedImage({
                        url: v.photo_url || DEFAULT_AVATAR,
                        title: v.visitor_name,
                        subtitle: `Inside Campus • Pass: ${v.pass_code}`,
                        badge: 'ACTIVE VISITOR'
                      });
                    }}
                    title="Tap to enlarge photo"
                    style={{
                      width: '48px',
                      height: '48px',
                      minWidth: '48px',
                      borderRadius: '50%',
                      overflow: 'hidden',
                      border: '2px solid #15803d',
                      cursor: 'pointer',
                      background: '#f1f5f9',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                      flexShrink: 0
                    }}
                  >
                    <img
                      src={v.photo_url || DEFAULT_AVATAR}
                      alt={v.visitor_name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.94rem', color: '#1e293b' }}>{v.visitor_name}</strong>
                      <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 'bold' }}>({v.pass_code})</span>
                    </div>
                    {v.visitor_phone && (
                      <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                        📞 {v.visitor_phone.length > 4 ? '******' + v.visitor_phone.slice(-4) : v.visitor_phone}
                      </div>
                    )}
                    <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                      Host: <strong>{v.host_name || 'Ashram Resident'}</strong>
                      {v.host_flat_info ? ` (${v.host_flat_info})` : ''}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#475569', marginTop: '2px' }}>
                      Purpose: {v.purpose || 'Darshan'}
                    </div>
                    {v.vehicle_no && (
                      <div style={{ fontSize: '0.74rem', color: '#1e40af', fontWeight: 'bold', marginTop: '2px' }}>
                        🚗 {v.vehicle_no}
                      </div>
                    )}

                    {/* Dual Category Badges */}
                    <div style={{ marginTop: '6px', display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <IonBadge color="primary" style={{ fontSize: '0.65rem' }}>
                        Cat 1: {v.lifecycle_status || 'CHECKED-IN'}
                      </IonBadge>
                      <IonBadge 
                        color={(v.valid_until && new Date() > new Date(v.valid_until)) ? 'danger' : 'success'} 
                        style={{ fontSize: '0.65rem' }}
                      >
                        Cat 2: {(v.valid_until && new Date() > new Date(v.valid_until)) ? 'Over Stayed' : 'Currently Inside'}
                      </IonBadge>
                      <span 
                        style={{ 
                          fontSize: '0.68rem', 
                          color: '#2563eb', 
                          fontWeight: 'bold', 
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          marginLeft: 'auto'
                        }}
                        onClick={() => setSelectedVisitor(v)}
                      >
                        View Details ↗
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', minWidth: '95px', flexShrink: 0 }}>
                  <span style={{ 
                    fontSize: '0.68rem', 
                    fontWeight: 'bold', 
                    color: (v.valid_until && new Date() > new Date(v.valid_until)) ? '#dc2626' : '#15803d',
                    display: 'block',
                    marginBottom: '0.35rem'
                  }}>
                    {(v.valid_until && new Date() > new Date(v.valid_until)) ? '⚠️ OVERSTAYED' : '✓ INSIDE'}
                  </span>
                  <IonButton 
                    size="small" 
                    fill="outline" 
                    style={{ 
                      '--color': (v.valid_until && new Date() > new Date(v.valid_until)) ? '#b45309' : '#dc2626', 
                      '--border-color': (v.valid_until && new Date() > new Date(v.valid_until)) ? '#b45309' : '#dc2626', 
                      fontWeight: 'bold', 
                      fontSize: '0.72rem' 
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCheckOut(v);
                    }}
                  >
                    {(v.valid_until && new Date() > new Date(v.valid_until)) ? 'Overstay Exit' : 'Check Out'}
                  </IonButton>
                </div>
              </div>
            </IonCardContent>
          </IonCard>
        ))}

        {/* ISSUE #76: FULL VISITOR DETAILS MODAL FOR SECURITY GUARD */}
        <IonModal isOpen={!!selectedVisitor} onDidDismiss={() => setSelectedVisitor(null)}>
          <IonHeader>
            <IonToolbar style={{ '--background': '#800000', '--color': '#ffffff' }}>
              <IonTitle style={{ fontSize: '1rem', fontWeight: 'bold' }}>
                Visitor Pass Details
              </IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setSelectedVisitor(null)} style={{ color: '#ffffff', fontWeight: 'bold' }}>
                  <IonIcon icon={closeOutline} style={{ fontSize: '24px' }} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding" style={{ '--background': '#f8fafc' }}>
            {selectedVisitor && (
              <div style={{ maxWidth: '600px', margin: '0 auto', paddingBottom: '2rem' }}>
                {/* Header Profile Card */}
                <div style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  padding: '1.2rem',
                  border: '1.5px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem'
                }}>
                  <div
                    onClick={() => setEnlargedImage({
                      url: selectedVisitor.photo_url || DEFAULT_AVATAR,
                      title: selectedVisitor.visitor_name,
                      subtitle: `Pass: ${selectedVisitor.pass_code} • ${selectedVisitor.visitor_category || 'GENERAL'}`,
                      badge: 'INSIDE CAMPUS'
                    })}
                    style={{
                      width: '72px',
                      height: '72px',
                      minWidth: '72px',
                      borderRadius: '50%',
                      overflow: 'hidden',
                      border: '3px solid #16a34a',
                      cursor: 'pointer',
                      background: '#f1f5f9',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                    }}
                    title="Tap to enlarge face photo"
                  >
                    <img
                      src={selectedVisitor.photo_url || DEFAULT_AVATAR}
                      alt={selectedVisitor.visitor_name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>
                        {selectedVisitor.visitor_name}
                      </h2>
                      <IonBadge color="success" style={{ fontSize: '0.7rem' }}>
                        INSIDE
                      </IonBadge>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                      <IonBadge color="dark" style={{ fontSize: '0.74rem', fontWeight: 'bold' }}>
                        {selectedVisitor.pass_code}
                      </IonBadge>
                      <IonBadge color="primary" style={{ fontSize: '0.7rem' }}>
                        {selectedVisitor.visitor_category || 'GENERAL'}
                      </IonBadge>
                      {selectedVisitor.is_vvip && (
                        <IonBadge color="warning" style={{ fontSize: '0.7rem' }}>
                          ⚡ VVIP GUEST
                        </IonBadge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 1: Contact & Identification */}
                <div style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '1rem',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1rem'
                }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.84rem', fontWeight: 'bold', color: '#800000', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Visitor Contact & Details
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Phone Number</span>
                      <strong style={{ fontSize: '0.85rem', color: '#1e293b' }}>
                        {selectedVisitor.visitor_phone ? (selectedVisitor.visitor_phone.length > 4 ? '******' + selectedVisitor.visitor_phone.slice(-4) : selectedVisitor.visitor_phone) : 'Not Provided'}
                      </strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Gender</span>
                      <strong style={{ fontSize: '0.85rem', color: '#1e293b' }}>
                        {selectedVisitor.visitor_gender || selectedVisitor.gender || 'Not Specified'}
                      </strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Email Address</span>
                      <strong style={{ fontSize: '0.82rem', color: '#1e293b', wordBreak: 'break-all' }}>
                        {selectedVisitor.visitor_email || selectedVisitor.email || 'N/A'}
                      </strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Registration Type</span>
                      <strong style={{ fontSize: '0.85rem', color: '#1e293b' }}>
                        {selectedVisitor.registration_type || 'PRE_APPROVAL'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Section 2: Host & Purpose */}
                <div style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '1rem',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1rem'
                }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.84rem', fontWeight: 'bold', color: '#800000', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Host & Visit Purpose
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Ashram Host</span>
                      <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>
                        {selectedVisitor.host_name || 'Resident Host'}
                      </strong>
                      {selectedVisitor.host_flat_info && (
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          Unit: {selectedVisitor.host_flat_info}
                        </div>
                      )}
                      {selectedVisitor.department && (
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          Dept: {selectedVisitor.department}
                        </div>
                      )}
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Host Contact</span>
                      {selectedVisitor.host_phone ? (
                        <a 
                          href={`tel:${selectedVisitor.host_phone}`} 
                          style={{ fontSize: '0.85rem', color: '#2563eb', fontWeight: 'bold', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <IonIcon icon={callOutline} /> Call Host
                        </a>
                      ) : (
                        <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Not Provided</span>
                      )}
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Visit Type</span>
                      <strong style={{ fontSize: '0.85rem', color: '#1e293b' }}>
                        {selectedVisitor.visit_type || 'HOME'}
                      </strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Purpose</span>
                      <strong style={{ fontSize: '0.85rem', color: '#1e293b' }}>
                        {selectedVisitor.purpose || 'Darshan'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Section 3: Headcount & Vehicle Breakdown */}
                <div style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '1rem',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1rem'
                }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.84rem', fontWeight: 'bold', color: '#800000', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Group Breakdown & Vehicle Details
                  </h4>
                  <div style={{ background: '#f8fafc', padding: '0.65rem 0.8rem', borderRadius: '10px', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#334155' }}>
                      Total Persons Inside:
                    </span>
                    <IonBadge color="primary" style={{ fontSize: '0.85rem', padding: '4px 10px' }}>
                      {selectedVisitor.person_count || 1} Person(s)
                    </IonBadge>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', textAlign: 'center', marginBottom: '0.85rem' }}>
                    <div style={{ background: '#f1f5f9', padding: '0.5rem', borderRadius: '8px' }}>
                      <span style={{ fontSize: '0.68rem', color: '#64748b', display: 'block' }}>Men</span>
                      <strong style={{ fontSize: '0.9rem', color: '#1e293b' }}>{selectedVisitor.adult_men_count ?? 1}</strong>
                    </div>
                    <div style={{ background: '#f1f5f9', padding: '0.5rem', borderRadius: '8px' }}>
                      <span style={{ fontSize: '0.68rem', color: '#64748b', display: 'block' }}>Women</span>
                      <strong style={{ fontSize: '0.9rem', color: '#1e293b' }}>{selectedVisitor.adult_women_count ?? 0}</strong>
                    </div>
                    <div style={{ background: '#f1f5f9', padding: '0.5rem', borderRadius: '8px' }}>
                      <span style={{ fontSize: '0.68rem', color: '#64748b', display: 'block' }}>Boys</span>
                      <strong style={{ fontSize: '0.9rem', color: '#1e293b' }}>{selectedVisitor.boys_count ?? 0}</strong>
                    </div>
                    <div style={{ background: '#f1f5f9', padding: '0.5rem', borderRadius: '8px' }}>
                      <span style={{ fontSize: '0.68rem', color: '#64748b', display: 'block' }}>Girls</span>
                      <strong style={{ fontSize: '0.9rem', color: '#1e293b' }}>{selectedVisitor.girls_count ?? 0}</strong>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginBottom: '2px' }}>Vehicle Information</span>
                    <strong style={{ fontSize: '0.88rem', color: '#1e40af' }}>
                      🚗 {selectedVisitor.vehicle_no || selectedVisitor.registered_plate_number || 'No Vehicle / Walk-in'}
                    </strong>
                    {(selectedVisitor.vehicle_type || selectedVisitor.registered_vehicle_type) && (
                      <span style={{ fontSize: '0.78rem', color: '#64748b', marginLeft: '6px' }}>
                        ({selectedVisitor.vehicle_type || selectedVisitor.registered_vehicle_type})
                      </span>
                    )}
                  </div>
                </div>

                {/* Section 4: ID Proof Document (Optional Display) */}
                <div style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '1rem',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1rem'
                }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.84rem', fontWeight: 'bold', color: '#800000', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    ID Proof & Validity Window
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>ID Document Type</span>
                      <strong style={{ fontSize: '0.85rem', color: '#1e293b' }}>
                        {selectedVisitor.id_type || 'Optional / Not Provided'}
                      </strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>ID Document Number</span>
                      <strong style={{ fontSize: '0.85rem', color: '#1e293b' }}>
                        {selectedVisitor.id_number || selectedVisitor.id_card_number || 'N/A'}
                      </strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Scheduled Arrival</span>
                      <span style={{ fontSize: '0.78rem', color: '#334155' }}>
                        {selectedVisitor.valid_from ? new Date(selectedVisitor.valid_from).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Scheduled Departure</span>
                      <span style={{ fontSize: '0.78rem', color: (selectedVisitor.valid_until && new Date() > new Date(selectedVisitor.valid_until)) ? '#dc2626' : '#334155', fontWeight: 'bold' }}>
                        {selectedVisitor.valid_until ? new Date(selectedVisitor.valid_until).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {selectedVisitor.id_card_image_url && (
                    <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setEnlargedImage({
                          url: selectedVisitor.id_card_image_url,
                          title: `${selectedVisitor.visitor_name} - ID Document`,
                          subtitle: `Document Type: ${selectedVisitor.id_type || 'ID Proof'}`,
                          badge: 'ID PROOF ATTACHMENT'
                        })}
                        style={{
                          background: '#f8fafc',
                          border: '1.5px dashed #cbd5e1',
                          borderRadius: '8px',
                          padding: '0.5rem 1rem',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.78rem',
                          color: '#2563eb',
                          fontWeight: 'bold'
                        }}
                      >
                        <IonIcon icon={idCardOutline} /> View Attached ID Document
                      </button>
                    </div>
                  )}
                </div>

                {/* Actions: Direct Check-Out or Close */}
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <IonButton
                    expand="block"
                    color="danger"
                    style={{ flex: 1, fontWeight: 'bold' }}
                    onClick={() => handleCheckOut(selectedVisitor)}
                  >
                    <IonIcon icon={logOutOutline} slot="start" />
                    Check Out Visitor
                  </IonButton>
                  <IonButton
                    expand="block"
                    fill="outline"
                    color="medium"
                    style={{ fontWeight: 'bold' }}
                    onClick={() => setSelectedVisitor(null)}
                  >
                    Close
                  </IonButton>
                </div>
              </div>
            )}
          </IonContent>
        </IonModal>

        {/* ENLARGED IMAGE / DOCUMENT PREVIEW MODAL */}
        <IonModal isOpen={!!enlargedImage} onDidDismiss={() => setEnlargedImage(null)}>
          <IonHeader>
            <IonToolbar style={{ '--background': '#0f172a', '--color': '#ffffff' }}>
              <IonTitle style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>
                {enlargedImage?.title || 'Document Preview'}
              </IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setEnlargedImage(null)} style={{ color: '#ffffff', fontWeight: 'bold' }}>
                  CLOSE ✕
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding" style={{ '--background': '#0f172a' }}>
            {enlargedImage && (
              <div style={{ textAlign: 'center', padding: '0.8rem 0' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <IonBadge color="warning" style={{ fontSize: '0.78rem', padding: '4px 12px' }}>
                    {enlargedImage.badge || 'VERIFIED ATTACHMENT'}
                  </IonBadge>
                  <h3 style={{ color: '#f8fafc', margin: '0.6rem 0 0.2rem 0', fontWeight: 'bold', fontSize: '1.2rem' }}>
                    {enlargedImage.title}
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>
                    {enlargedImage.subtitle}
                  </p>
                </div>

                <div style={{
                  background: '#1e293b',
                  padding: '8px',
                  borderRadius: '12px',
                  display: 'inline-block',
                  maxWidth: '100%',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
                  border: '1px solid #334155'
                }}>
                  <img
                    src={enlargedImage.url}
                    alt={enlargedImage.title}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '62vh',
                      borderRadius: '8px',
                      objectFit: 'contain',
                      display: 'block'
                    }}
                  />
                </div>

                <div style={{ marginTop: '1.2rem' }}>
                  <IonButton
                    color="light"
                    fill="outline"
                    onClick={() => setEnlargedImage(null)}
                    style={{ fontWeight: 'bold', fontSize: '0.82rem' }}
                  >
                    CLOSE PREVIEW
                  </IonButton>
                </div>
              </div>
            )}
          </IonContent>
        </IonModal>

        <IonToast isOpen={!!toastMsg} message={toastMsg} duration={2500} onDidDismiss={() => setToastMsg('')} />
      </IonContent>
    </IonPage>
  );
}
