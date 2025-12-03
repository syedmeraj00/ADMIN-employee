import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import Sidebar from './components/Sidebar';
import ApiService from './services/api';

const ADVISORIES_KEY = 'td_advisories_v1';
const TRAVELER_STATE_KEY = 'td_travelers_v1';
const NOTIF_KEY = 'td_notifications';

const SAMPLE_DESTINATIONS = [
  { id: 'lon', name: 'London', lat: 51.5074, lng: -0.1278, risk: 'Low' },
  { id: 'ny', name: 'New York', lat: 40.7128, lng: -74.0060, risk: 'Low' },
  { id: 'tok', name: 'Tokyo', lat: 35.6762, lng: 139.6503, risk: 'Medium' },
  { id: 'par', name: 'Paris', lat: 48.8566, lng: 2.3522, risk: 'Low' },
  { id: 'del', name: 'Delhi', lat: 28.7041, lng: 77.1025, risk: 'High' },
];

function generateId(prefix='id'){
  return `${prefix}_${Date.now()}_${Math.floor(Math.random()*9000+1000)}`;
}

function riskColor(r){
  if(r === 'High') return '#ef4444';
  if(r === 'Medium') return '#f59e0b';
  return '#10b981';
}

export default function Risk(){
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState(()=>{
    try{ const raw = localStorage.getItem('td_destinations'); if(raw) return JSON.parse(raw); }catch{}; return SAMPLE_DESTINATIONS;
  });

  const [advisories, setAdvisories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAdvisories();
  }, []);

  async function loadAdvisories() {
    try {
      const data = await ApiService.getAdvisories();
      setAdvisories(data);
    } catch (error) {
      console.error('Failed to load advisories:', error);
    }
  }
  const [showAdvForm, setShowAdvForm] = useState(false);
  const [advForm, setAdvForm] = useState({ destId: destinations[0]?.id || '', type: 'political', severity: 'medium', title: '', description: '' });

  const [travelers, setTravelers] = useState(()=>{
    try{ const r = localStorage.getItem(TRAVELER_STATE_KEY); if(r) return JSON.parse(r); }catch{}; return [
      { id: 't_alice', name: 'Alice Johnson', email: 'alice.johnson@example.com', location: { lat:51.5, lng:-0.12 }, optIn: true, lastCheckIn: new Date().toISOString(), sos: false },
      { id: 't_bob', name: 'Bob Smith', email: 'bob.smith@example.com', location: { lat:40.7, lng:-74.0 }, optIn: true, lastCheckIn: new Date().toISOString(), sos: false },
    ]; }
  );

  const [notifications, setNotifications] = useState(()=>{
    try{ const r = localStorage.getItem(NOTIF_KEY); if(r) return JSON.parse(r); }catch{}; return [];
  });

  useEffect(()=>{
    try{ localStorage.setItem('td_destinations', JSON.stringify(destinations)); }catch{}
  }, [destinations]);

  useEffect(()=>{
    try{ localStorage.setItem(ADVISORIES_KEY, JSON.stringify(advisories)); }catch{}
  }, [advisories]);

  useEffect(()=>{
    try{ localStorage.setItem(TRAVELER_STATE_KEY, JSON.stringify(travelers)); }catch{}
  }, [travelers]);

  useEffect(()=>{
    try{ localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications)); }catch{}
  }, [notifications]);

  // Analyze an advisory and update destination risk; notify travelers/operators
  async function processAdvisory(adv){
    setLoading(true);
    try {
      // find destination
      const d = destinations.find(x => x.id === adv.destId);
      if(d){
        // map severity to risk level
        const sev = (adv.severity || adv.level || 'medium').toLowerCase();
        const newRisk = sev === 'high' ? 'High' : sev === 'medium' ? 'Medium' : 'Low';
        // only increase risk, never reduce automatically
        const ranks = { 'Low': 1, 'Medium': 2, 'High': 3 };
        if(ranks[newRisk] > (ranks[d.risk] || 1)){
          setDestinations(ds => ds.map(x => x.id === d.id ? ({ ...x, risk: newRisk }) : x));
        }
      }

      // Save advisory to database
      await ApiService.createAdvisory({
        id: adv.id,
        dest_id: adv.destId,
        title: adv.title,
        type: adv.type,
        severity: adv.severity,
        description: adv.description
      });
      
      // Reload advisories
      loadAdvisories();

      const notif = { id: generateId('notif'), to: 'ops@example.com', subject: `Advisory: ${adv.title}`, body: adv.description, ts: new Date().toISOString(), advisoryId: adv.id };
      setNotifications(n => { const next = [notif, ...n].slice(0,100); try{ localStorage.setItem(NOTIF_KEY, JSON.stringify(next)); }catch{}; return next; });

      // notify travelers optionally (demo: notify all opt-in travelers)
      travelers.forEach(tr => {
        if(tr.optIn){
          sendNotification(tr.email, `Advisory: ${adv.title}`, `Dear ${tr.name},\n\n${adv.description}\n\nLocation: ${adv.destId}\nSeverity: ${adv.severity || adv.level}\n\nPlease follow instructions.`);
        }
      });
    } catch (error) {
      alert('Failed to create advisory: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  // Simulate an auto-alert advisory generator (e.g., a new travel advisory appears)
  useEffect(()=>{
    const t = setInterval(()=>{
      // 10% chance every 30s to create a new advisory for a random destination
      if(Math.random() < 0.1){
        const d = destinations[Math.floor(Math.random()*destinations.length)];
        const types = ['political','weather','health','other'];
        const severities = ['low','medium','high'];
        const adv = {
          id: generateId('adv'),
          destId: d.id,
          title: `${types[Math.floor(Math.random()*types.length)]} advisory for ${d.name}`,
          type: types[Math.floor(Math.random()*types.length)],
          severity: severities[Math.floor(Math.random()*severities.length)],
          ts: new Date().toISOString(),
          description: `Auto-generated ${d.name} advisory based on ${d.risk} and random factors.`,
        };
        processAdvisory(adv);
      }
    }, 30000);
    return ()=> clearInterval(t);
  }, [destinations, travelers]);

  // helper: send notification (store + return mailto)
  function sendNotification(to, subject, body){
    const n = { id: generateId('notif'), to, subject, body, ts: new Date().toISOString() };
    setNotifications(s => [n, ...s].slice(0,100));
    try{ localStorage.setItem(NOTIF_KEY, JSON.stringify([n, ...(JSON.parse(localStorage.getItem(NOTIF_KEY))||[])])); }catch{}
    return n;
  }

  // Traveler safety functions
  function toggleOptIn(travelerId){
    setTravelers(t=> t.map(x=> x.id===travelerId ? ({...x, optIn: !x.optIn}) : x));
  }

  function triggerSOS(travelerId){
    setTravelers(t=> t.map(x=> x.id===travelerId ? ({...x, sos: true}) : x));
    const tr = travelers.find(x=> x.id===travelerId);
    if(tr) sendNotification('ops@example.com', `SOS: ${tr.name}`, `${tr.name} triggered SOS at ${new Date().toLocaleString()} — last known location ${JSON.stringify(tr.location)}`);
  }

  function checkIn(travelerId){
    setTravelers(t=> t.map(x=> x.id===travelerId ? ({...x, lastCheckIn: new Date().toISOString(), sos: false}) : x));
  }

  // Escalation workflow: notify HR -> Security -> Crisis Team
  function escalateForTraveler(travelerId){
    const tr = travelers.find(x=> x.id===travelerId);
    if(!tr) return;
    const body = `Escalation for ${tr.name} — last known ${JSON.stringify(tr.location)} at ${tr.lastCheckIn}`;
    sendNotification('hr@example.com', `Escalation: ${tr.name}`, body);
    sendNotification('security@example.com', `Escalation: ${tr.name}`, body);
    sendNotification('crisis@example.com', `Escalation: ${tr.name}`, body);
    alert('Escalation notifications queued to HR, Security and Crisis Team (demo)');
  }

  // risk scoring editor
  function setRisk(destId, risk){
    setDestinations(d => d.map(x=> x.id===destId?({...x, risk}):x));
  }

  function addEmergencyContact(name, phone, notes){
    const ec = { id: generateId('ec'), name, phone, notes };
    try{ const raw = JSON.parse(localStorage.getItem('td_emergency_contacts') || '[]'); raw.unshift(ec); localStorage.setItem('td_emergency_contacts', JSON.stringify(raw)); }catch{}
    alert('Emergency contact saved locally');
  }

  function getEmergencyContacts(){
    try{ return JSON.parse(localStorage.getItem('td_emergency_contacts') || '[]'); }catch{return []}
  }

  // high-risk check-in tracking
  const checkInWarnings = travelers.filter(t => {
    if(!t.optIn) return false;
    // if last checkin older than 24 hours and they're in High risk dest (simple heuristic)
    const last = new Date(t.lastCheckIn || 0);
    const hours = (Date.now() - last.getTime()) / (1000*60*60);
    return hours > 24;
  });

  return (
    <div className="min-h-screen app-root p-8 font-sans" style={{background: 'var(--bg)', color: 'var(--card-text)'}}>
      <div className="flex gap-6 max-w-[1400px] mx-auto">
        <Sidebar />
        <main className={`dashboard-main flex-1 animate-slide-in`}>
          <div className="max-w-[1160px] mx-auto elevated p-6 shadow-lg animate-fade-in">
        {/* Enhanced Header */}
        <header className="mb-8 relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 via-amber-600/10 to-yellow-600/10" />
          <div className="relative p-8 flex items-center justify-between">
            <div className="space-y-3">
              <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent">
                Risk & Safety Hub
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">Global risk monitoring, traveler safety & emergency response coordination</p>
              <div className="flex items-center gap-4 mt-4">
                <div className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                  🌍 Global Risk Map
                </div>
                <div className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                  🚨 Live Advisories
                </div>
                <div className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                  🆘 Emergency Response
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-2 border border-gray-200/50 dark:border-gray-700/50">
                <button type="button" onClick={()=> { const adv = { id: generateId('adv'), destId: destinations[0].id, title: 'Manual advisory', level: 'Medium', ts: new Date().toISOString(), description: 'Manual advisory created by operator' }; setAdvisories(a => [adv, ...a]); sendNotification('ops@example.com', adv.title, adv.description);} } className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                  ⚠️ Create Advisory
                </button>
                <button type="button" onClick={()=> { const ec = getEmergencyContacts(); if(ec.length===0) alert('No emergency contacts saved'); else alert(JSON.stringify(ec[0], null, 2)); }} className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                  🆘 Emergency Contacts
                </button>
                <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300 text-sm font-medium">
                  ← Back
                </button>
              </div>
            </div>
          </div>
        </header>

            <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl p-6 backdrop-blur-sm border border-orange-200/50 dark:border-orange-700/50">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-xl">
                  ⚠️
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Risk & Safety Management</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">🌍</span>
                    <h3 className="font-semibold">Risk Monitoring</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Global risk assessment and destination monitoring</p>
                  <button type="button" onClick={()=> { const adv = { id: generateId('adv'), destId: destinations[0].id, title: 'Manual advisory', level: 'Medium', ts: new Date().toISOString(), description: 'Manual advisory created by operator' }; setAdvisories(a => [adv, ...a]); sendNotification('ops@example.com', adv.title, adv.description);} } className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                    Create Advisory
                  </button>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">🆘</span>
                    <h3 className="font-semibold">Emergency Response</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">24/7 emergency support and crisis management</p>
                  <button type="button" onClick={()=> { const ec = getEmergencyContacts(); if(ec.length===0) alert('No emergency contacts saved'); else alert(JSON.stringify(ec[0], null, 2)); }} className="w-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                    Emergency Contacts
                  </button>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">📊</span>
                    <h3 className="font-semibold">Safety Reports</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Generate safety and compliance reports</p>
                  <button type="button" className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                    Generate Report
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
