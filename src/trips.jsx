import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeDestination } from './risk';
import RiskModal from './components/RiskModal';
import Sidebar from './components/Sidebar';
import { useAuth } from './hooks/useAuth';
import { PERMISSIONS } from './utils/rolePermissions';
import { db } from './db/database';

const TRIPS_KEY = 'td_trips_v1';
const TEMPLATES_KEY = 'td_trip_templates';
const STATUSES = ['pending', 'approved', 'rejected', 'active', 'completed'];

const DEFAULT_TEMPLATES = [
  { id: 'london', name: 'London Business', destination: 'London, UK', purpose: 'Business meeting', costEstimate: 2500, riskLevel: 'Low' },
  { id: 'nyc', name: 'New York Conference', destination: 'New York, NY', purpose: 'Conference attendance', costEstimate: 3200, riskLevel: 'Low' },
  { id: 'tokyo', name: 'Tokyo Client Visit', destination: 'Tokyo, Japan', purpose: 'Client meeting', costEstimate: 4500, riskLevel: 'Medium' }
];

function generateId(){
  return `trip_${Date.now()}_${Math.floor(Math.random()*9000+1000)}`;
}

function defaultTrips(){
  return [];
}

function readLS(key, fallback){ try{ const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }catch{ return fallback; } }

export default function Trips(){
  const navigate = useNavigate();
  const { role, checkPermission } = useAuth();
  const [uiCollapsed, setUiCollapsed] = useState({});
  const [trips, setTrips] = useState([]);

  // Load trips from API
  useEffect(() => {
    loadTrips();
  }, []);

  async function loadTrips() {
    try {
      const data = await db.getAll('trips');
      setTrips(data);
    } catch (error) {
      console.error('Failed to load trips:', error);
    }
  }

  const [currentRole, setCurrentRole] = useState(() => {
    try{ return localStorage.getItem('currentRole') || 'employee'; }catch{return 'employee'}
  });
  const [currentUser, setCurrentUser] = useState(() => {
    try{ return JSON.parse(localStorage.getItem('currentUser')) || { name: currentRole === 'manager' ? 'Manager' : 'User', email: '' }; }catch{return {name:'User', email:''}};
  });

  // notifications log
  const NOTIF_KEY = 'td_notifications';
  const [notifications, setNotifications] = useState(()=>{
    try{ const r = localStorage.getItem(NOTIF_KEY); if(r) return JSON.parse(r); }catch{}; return [];
  });

  // load policies so trips can enforce policy rules
  const [policies, setPolicies] = useState(() => readLS('td_policies_v1', []));

  useEffect(()=>{
    function onStorage(e){
      if(e.key === 'currentRole') setCurrentRole(e.newValue || 'employee');
      if(e.key === 'currentUser') { try{ setCurrentUser(JSON.parse(e.newValue)); }catch{} }
      if(e.key === 'td_policies_v1') { try{ setPolicies(JSON.parse(e.newValue || '[]')); }catch{} }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const [filter, setFilter] = useState({ status: 'all', department: '', destination: '', requester: '' });
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const fileInputRef = useRef();
  const [pendingTripPayload, setPendingTripPayload] = useState(null);
  const [pendingAnalysis, setPendingAnalysis] = useState(null);
  const [showRiskModal, setShowRiskModal] = useState(false);
  const [templates, setTemplates] = useState(() => readLS(TEMPLATES_KEY, DEFAULT_TEMPLATES));
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [bulkSelected, setBulkSelected] = useState(new Set());
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'calendar'
  const [compareTrips, setCompareTrips] = useState([]);
  const [showComparison, setShowComparison] = useState(false);

  async function saveTrip(trip) {
    try {
      await db.add('trips', trip);
      loadTrips();
    } catch (error) {
      console.error('Failed to save trip:', error);
    }
  }

  // derived list
  const visible = trips.filter(t => {
    if(filter.status !== 'all' && t.status !== filter.status) return false;
    if(filter.department && !t.department.toLowerCase().includes(filter.department.toLowerCase())) return false;
    if(filter.destination && !t.destination.toLowerCase().includes(filter.destination.toLowerCase())) return false;
    if(filter.requester && !t.requester.toLowerCase().includes(filter.requester.toLowerCase())) return false;
    return true;
  });

  async function addTrip(payload){
    const trip = {
      id: generateId(),
      ...payload,
      status: 'pending',
      attachments: [],
      timeline: [{ts: new Date().toISOString(), status: 'requested', user: payload.requester || 'requester'}],
      comments: [],
    };
    // run risk analysis before adding - but show a modal for confirm on medium/high
    try{
      const analysis = analyzeDestination(payload.destination, payload.start);
      trip.riskLevel = analysis.riskLevel || payload.riskLevel || 'Low';
      trip.riskAnalysis = analysis;
      // enforce policy rules if a policy was selected
      const policy = policies.find(p => p.id === payload.policyId) || null;
      const policyViolations = [];
      if(policy){
        try{
          // check advance days
          const advanceDays = policy.rules?.booking?.advanceDays || 0;
          if(payload.start){
            const msPerDay = 24*60*60*1000;
            const daysUntil = Math.ceil((new Date(payload.start) - new Date())/msPerDay);
            if(daysUntil < advanceDays) policyViolations.push(`Trip must be requested at least ${advanceDays} days in advance (only ${daysUntil} days)`);
          }
          // check nightly limit implied by costEstimate
          if(payload.start && payload.end && payload.costEstimate){
            const msPerDay = 24*60*60*1000;
            const nights = Math.max(1, Math.round((new Date(payload.end) - new Date(payload.start))/msPerDay));
            const impliedNight = payload.costEstimate / Math.max(1, nights);
            const nightlyLimit = policy.rules?.accommodation?.nightlyLimit || Infinity;
            if(impliedNight > nightlyLimit) policyViolations.push(`Implied nightly cost $${Math.round(impliedNight)} exceeds policy nightly limit $${nightlyLimit}`);
          }
        }catch(e){ console.warn('Policy checks failed', e); }
      }

      // If risk is medium/high or there are policy violations, surface modal for confirmation/approval
      if(analysis.riskLevel === 'High' || analysis.riskLevel === 'Medium' || (policyViolations && policyViolations.length>0)){
        // set pending payload and show modal
        // attach policyViolations into the analysis object so modal can show them
        const augmented = { ...analysis, policyViolations };
        setPendingTripPayload({ ...trip, policyId: payload.policyId });
        setPendingAnalysis(augmented);
        setShowRiskModal(true);
        return; // wait for user decision
      }
    }catch(e){ console.warn('Risk analysis failed', e); }

    // if a policy is present and allows auto-approval, auto-approve
    try{
      const policy = policies.find(p => p.id === payload.policyId) || null;
      if(policy && policy.rules?.riskApproval?.type === 'auto'){
        const thresh = Number(policy.rules?.riskApproval?.autoThreshold || 0);
        if(payload.costEstimate && payload.costEstimate <= thresh){
          trip.status = 'approved';
          trip.timeline = [{ts: new Date().toISOString(), status: 'requested', user: payload.requester || 'requester'}, {ts: new Date().toISOString(), status: 'approved', user: 'Policy Auto-Approve'}];
        }
      }
    }catch(e){ }

    // safe to add
    await saveTrip(trip);
    setShowForm(false);
    setSelected(trip);
  }

  function confirmPendingTrip(){
    if(!pendingTripPayload) return;
    setTrips(t => [pendingTripPayload, ...t]);
    setSelected(pendingTripPayload);
    setPendingTripPayload(null);
    setPendingAnalysis(null);
    setShowRiskModal(false);
    setShowForm(false);
  }

  function requestApprovalForPending(){
    if(!pendingTripPayload) return;
    // mark the trip as pending (awaiting approval) and persist a notification to managers
    const notif = sendNotification(pendingTripPayload.id, 'managers@example.com', `Approval requested for trip to ${pendingTripPayload.destination}`, `Trip by ${pendingTripPayload.requester} requires approval. Reasons: ${pendingAnalysis?.policyViolations?.join('; ') || pendingAnalysis?.reasons?.join('; ') || 'See details.'}`);
    // keep the trip in pending state but persist it so managers can see it
    setTrips(t => [{ ...pendingTripPayload, status: 'pending' }, ...t]);
    setSelected(pendingTripPayload);
    setPendingTripPayload(null);
    setPendingAnalysis(null);
    setShowRiskModal(false);
    setShowForm(false);
    alert('Approval requested. A notification was sent to managers.');
  }

  function cancelPendingTrip(){ setPendingTripPayload(null); setPendingAnalysis(null); setShowRiskModal(false); }

  async function updateTrip(id, patch){
    const trip = trips.find(x => x.id === id);
    if (trip) {
      const updated = {...trip, ...patch};
      await db.update('trips', updated);
      loadTrips();
    }
  }

  function pushTimeline(id, status, user){
    setTrips(t => t.map(x => x.id === id ? ({...x, timeline: [{ts: new Date().toISOString(), status, user}, ...(x.timeline||[])]}) : x));
  }

  function sendNotification(tripId, to, subject, body){
    const n = { id: `notif_${Date.now()}_${Math.floor(Math.random()*9000)}`, tripId, to, subject, body, ts: new Date().toISOString() };
    setNotifications(ns => { const next = [n, ...ns].slice(0,100); try{ localStorage.setItem(NOTIF_KEY, JSON.stringify(next)); }catch{}; return next; });
    // also persist notifications in local storage
    try{ localStorage.setItem(NOTIF_KEY, JSON.stringify([n, ...(JSON.parse(localStorage.getItem(NOTIF_KEY))||[])])); }catch{}
    return n;
  }

  function addComment(id, by, text){
    setTrips(t => t.map(x => x.id === id ? ({...x, comments: [{by, ts: new Date().toISOString(), text}, ...(x.comments||[])]}) : x));
  }

  async function handleApprove(id, by='Approver', comment=''){
    // role-based check moved into UI handlers; function still executes approve
    await updateTrip(id, { status: 'approved' });
    pushTimeline(id, 'approved', by);
    if(comment) addComment(id, by, comment);
  }

  async function handleReject(id, by='Approver', comment=''){
    await updateTrip(id, { status: 'rejected' });
    pushTimeline(id, 'rejected', by);
    if(comment) addComment(id, by, comment);
  }

  async function handleStart(id){
    await updateTrip(id, { status: 'active' });
    pushTimeline(id, 'active', 'System');
  }

  async function handleComplete(id){
    await updateTrip(id, { status: 'completed' });
    pushTimeline(id, 'completed', 'System');
  }

  function handleAttach(id, files){
    if(!files || files.length===0) return;
    const arr = Array.from(files).map(f => ({ name: f.name, size: f.size, type: f.type, ts: new Date().toISOString() }));
    setTrips(t => t.map(x => x.id === id ? ({...x, attachments: [...(x.attachments||[]), ...arr]}) : x));
  }

  function handleDelete(id){
    if(!confirm('Delete this trip request?')) return;
    setTrips(t => t.filter(x => x.id !== id));
    if(selected && selected.id === id) setSelected(null);
  }

  // Bulk operations
  async function handleBulkApprove(){
    if(bulkSelected.size === 0) return;
    await Promise.all([...bulkSelected].map(id => handleApprove(id, 'Bulk Approver', 'Bulk approved')));
    setBulkSelected(new Set());
    alert(`Approved ${bulkSelected.size} trips`);
  }

  async function handleBulkReject(){
    if(bulkSelected.size === 0) return;
    const reason = prompt('Reason for bulk rejection:');
    if(reason) {
      await Promise.all([...bulkSelected].map(id => handleReject(id, 'Bulk Approver', reason)));
      setBulkSelected(new Set());
      alert(`Rejected ${bulkSelected.size} trips`);
    }
  }

  // Automated reminders
  function sendReminders(){
    const pendingTrips = trips.filter(t => t.status === 'pending');
    pendingTrips.forEach(trip => {
      sendNotification(trip.id, 'managers@example.com', `Reminder: Trip approval needed`, `Trip to ${trip.destination} by ${trip.requester} is still pending approval.`);
    });
    alert(`Sent ${pendingTrips.length} reminder notifications`);
  }

  // Trip comparison
  function addToComparison(trip){
    if(compareTrips.length < 3 && !compareTrips.find(t => t.id === trip.id)){
      setCompareTrips(prev => [...prev, trip]);
    }
  }

  // Calendar view helpers
  function getCalendarData(){
    const events = trips.map(trip => ({
      id: trip.id,
      title: `${trip.requester} - ${trip.destination}`,
      start: trip.start,
      end: trip.end,
      status: trip.status,
      cost: trip.costEstimate
    }));
    return events;
  }

  // small form
  function NewTripForm({ onCreate }){
    const [form, setForm] = useState({ requester: '', department: '', destination: '', start: '', end: '', purpose: '', costEstimate: '', riskLevel: 'Low' });

    function applyTemplate(templateId){
      const template = templates.find(t => t.id === templateId);
      if(template){
        setForm(prev => ({ ...prev, ...template, requester: prev.requester, department: prev.department }));
      }
    }

    return (
  <div className="elevated p-4">
        <h3 className="font-semibold mb-2">New trip request</h3>
        
        <div className="mb-3">
          <label className="text-xs">Use Template:</label>
          <select className="w-full border p-2 mt-1" value={selectedTemplate} onChange={(e) => { setSelectedTemplate(e.target.value); applyTemplate(e.target.value); }}>
            <option value="">Select template...</option>
            {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <input placeholder="Requester" className="border p-2" value={form.requester} onChange={(e)=> setForm({...form, requester: e.target.value})} />
          <input placeholder="Department" className="border p-2" value={form.department} onChange={(e)=> setForm({...form, department: e.target.value})} />
          <input placeholder="Destination" className="border p-2" value={form.destination} onChange={(e)=> setForm({...form, destination: e.target.value})} />
          <input type="date" className="border p-2" value={form.start} onChange={(e)=> setForm({...form, start: e.target.value})} />
          <input type="date" className="border p-2" value={form.end} onChange={(e)=> setForm({...form, end: e.target.value})} />
          <select className="border p-2" value={form.riskLevel} onChange={(e)=> setForm({...form, riskLevel: e.target.value})}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <select className="border p-2" value={form.policyId || ''} onChange={(e)=> setForm({...form, policyId: e.target.value})}>
            <option value="">No policy</option>
            {policies.map(p => (<option key={p.id} value={p.id}>{p.meta?.name || 'Policy'}</option>))}
          </select>
          <input placeholder="Cost estimate" type="number" className="border p-2" value={form.costEstimate} onChange={(e)=> setForm({...form, costEstimate: Number(e.target.value)})} />
          <textarea placeholder="Purpose" className="border p-2 col-span-2" value={form.purpose} onChange={(e)=> setForm({...form, purpose: e.target.value})} />
        </div>

        <div className="flex gap-2 mt-3">
          <button type="button" onClick={()=> { onCreate(form); }} className="px-3 py-2 bg-purple-700 text-white rounded">Create</button>
          <button type="button" onClick={()=> setShowForm(false)} className="px-3 py-2 elevated">Cancel</button>
        </div>
      </div>
    );
  }

  function TripDetails({ trip, onClose }){
    const [comment, setComment] = useState('');
    const [approverName, setApproverName] = useState('Manager');
    const [notify, setNotify] = useState(true);

    if(!trip) return null;
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
        <div className="elevated shadow-lg w-full max-w-3xl p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-lg">Trip details — {trip.destination}</h3>
              <div className="text-xs text-gray-500">Requested by {trip.requester} — {trip.department}</div>
            </div>
            <div className="text-right">
              <div className="text-sm">Status: <span className="font-medium">{trip.status}</span></div>
              <div className="text-xs text-gray-400">Cost est: ${trip.costEstimate}</div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs text-gray-500">Dates</div>
              <div className="font-medium">{trip.start} → {trip.end}</div>

              <div className="mt-3 text-xs text-gray-500">Purpose</div>
              <div className="mt-1">{trip.purpose}</div>

              <div className="mt-3 text-xs text-gray-500">Risk level</div>
              <div className={`px-2 py-1 inline-block rounded ${trip.riskLevel==='High'?'bg-red-100 text-red-700':trip.riskLevel==='Medium'?'bg-yellow-100 text-yellow-700':'bg-green-100 text-green-700'}`}>{trip.riskLevel}</div>

              <div className="mt-3 text-xs text-gray-500">Attachments</div>
              <div className="mt-1 space-y-1">
                { (trip.attachments||[]).length === 0 && <div className="text-xs text-gray-400">No attachments</div> }
                { (trip.attachments||[]).map((a,i)=> (
                  <div key={i} className="text-sm flex items-center justify-between elevated p-2">
                    <div className="truncate mr-2">{a.name} <span className="text-xs text-gray-400">({Math.round(a.size/1024)} KB)</span></div>
                    <div className="flex gap-2">
                      <button type="button" onClick={()=> alert('Download simulated in demo') } className="text-xs px-2 py-1 elevated">Download</button>
                    </div>
                  </div>
                ))}

                <div className="mt-2 flex items-center gap-2">
                  <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e)=> { handleAttach(trip.id, e.target.files); e.target.value=null; }} />
                  <button type="button" onClick={()=> fileInputRef.current && fileInputRef.current.click()} className="px-3 py-2 elevated text-sm">Attach files</button>
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500">Timeline</div>
              <div className="mt-2 space-y-2 max-h-64 overflow-auto text-sm">
                { (trip.timeline||[]).map((s,i)=> (
                  <div key={i} className="p-2 border rounded flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500">{new Date(s.ts).toLocaleString()}</div>
                      <div className="font-medium">{s.status}</div>
                      <div className="text-xs text-gray-400">by {s.user}</div>
                    </div>
                    <div className="text-xs text-gray-400">{i === 0 ? 'latest' : ''}</div>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <div className="text-xs text-gray-500">Comments</div>
                <div className="mt-2 space-y-2 max-h-40 overflow-auto">
                  { (trip.comments||[]).length === 0 && <div className="text-xs text-gray-400">No comments</div> }
                  { (trip.comments||[]).map((c,i)=> (
                    <div key={i} className="p-2 border rounded text-sm">
                      <div className="text-xs text-gray-500">{c.by} — {new Date(c.ts).toLocaleString()}</div>
                      <div className="mt-1">{c.text}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-2 flex gap-2">
                  <input placeholder="Your name" value={approverName} onChange={(e)=> setApproverName(e.target.value)} className="border p-2 text-sm" />
                </div>

                <div className="mt-2 flex gap-2">
                  <input placeholder="Add a comment (optional)" className="border p-2 flex-1 text-sm" value={comment} onChange={(e)=> setComment(e.target.value)} />
                </div>

                <div className="mt-3 flex gap-2 items-center">
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={notify} onChange={(e)=> setNotify(e.target.checked)} /> Notify requester</label>

                  { trip.status === 'pending' && (
                    <>
                      {checkPermission(PERMISSIONS.APPROVE_TRIP) && (
                        <button type="button" onClick={()=> {
                          handleApprove(trip.id, approverName || 'Approver', comment);
                          if(notify && trip.requesterEmail){ sendNotification(trip.id, trip.requesterEmail, `Your trip request to ${trip.destination} is approved`, `Hi ${trip.requester},\\n\\nYour trip to ${trip.destination} (${trip.start} → ${trip.end}) has been approved.\\n\\nComments: ${comment || '-'}\\n\\nRegards`); }
                          setComment('');
                        }} className="px-3 py-2 bg-green-600 text-white rounded">Approve</button>
                      )}

                      {checkPermission(PERMISSIONS.REJECT_TRIP) && (
                        <button type="button" onClick={()=> {
                          const reason = comment || prompt('Reason for rejection');
                          if(reason!==null) {
                            handleReject(trip.id, approverName || 'Approver', reason);
                            if(notify && trip.requesterEmail){ sendNotification(trip.id, trip.requesterEmail, `Your trip request to ${trip.destination} was rejected`, `Hi ${trip.requester},\\n\\nYour trip to ${trip.destination} (${trip.start} → ${trip.end}) has been rejected.\\n\\nReason: ${reason}\\n\\nRegards`); }
                          }
                          setComment('');
                        }} className="px-3 py-2 bg-red-50 text-red-600 rounded border">Reject</button>
                      )}
                    </>
                  )}

                  { trip.status === 'approved' && (
                    <>
                      <button type="button" onClick={()=> handleStart(trip.id)} className="px-3 py-2 bg-indigo-600 text-white rounded">Mark Active</button>
                      <button type="button" onClick={()=> { if(!(currentRole === 'manager' || currentRole === 'finance')){ alert('Only managers or finance can reject requests.'); return; } handleReject(trip.id, approverName || currentUser?.name || 'Approver', comment || 'Withdrawn by approver'); if(notify && trip.requesterEmail){ sendNotification(trip.id, trip.requesterEmail, `Your trip request to ${trip.destination} was rejected`, `Hi ${trip.requester},\\n\\nYour trip to ${trip.destination} (${trip.start} → ${trip.end}) has been rejected.\\n\\nReason: ${comment || '-'}\\n\\nRegards`); } setComment(''); }} className="px-3 py-2 bg-red-50 text-red-600 rounded border">Reject</button>
                    </>
                  )}

                  { trip.status === 'active' && (
                    <button type="button" onClick={()=> handleComplete(trip.id)} className="px-3 py-2 bg-slate-700 text-white rounded">Complete</button>
                  )}

                  <button type="button" onClick={()=> onClose()} className="px-3 py-2 elevated">Close</button>
                  <button type="button" onClick={()=> handleDelete(trip.id)} className="px-3 py-2 bg-red-50 text-red-600 rounded">Delete</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen app-root p-8 font-sans" style={{background: 'var(--bg)', color: 'var(--card-text)'}}>
      <div className="flex gap-6 max-w-[1400px] mx-auto">
        <Sidebar />
        <main className={`dashboard-main flex-1 animate-slide-in`}>
          <div className="max-w-[1160px] mx-auto elevated p-6 shadow-lg animate-fade-in">
            <header className="mb-8 relative overflow-hidden rounded-3xl">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 via-amber-600/10 to-yellow-600/10" />
              <div className="relative p-8 flex items-center justify-between">
                <div className="space-y-3">
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent">
                    Trip Management
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-300">Streamlined travel planning & approval workflows</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-2 border border-gray-200/50 dark:border-gray-700/50">
                      {checkPermission(PERMISSIONS.CREATE_TRIP) && (
                      <button type="button" onClick={()=> setShowForm(s => !s)} className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                        ➕ New Trip
                      </button>
                    )}
                    <button type="button" onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')} className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                      {viewMode === 'list' ? '📅 Calendar' : '📋 List'}
                    </button>
                    <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300 text-sm font-medium">
                      ← Back
                    </button>
                  </div>
                </div>
              </div>
            </header>

            { showForm && <NewTripForm onCreate={addTrip} /> }

            <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl p-6 backdrop-blur-sm border border-orange-200/50 dark:border-orange-700/50">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-xl">
                  ✈️
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Trip Management</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">📅</span>
                    <h3 className="font-semibold">Trip Planning</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Create and manage travel requests with approval workflows</p>
                  {checkPermission(PERMISSIONS.CREATE_TRIP) && (
                    <button type="button" onClick={()=> setShowForm(s => !s)} className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                      New Trip Request
                    </button>
                  )}
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">📈</span>
                    <h3 className="font-semibold">Trip Analytics</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">View trip statistics and performance metrics</p>
                  <button type="button" onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')} className="w-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                    {viewMode === 'list' ? 'Calendar View' : 'List View'}
                  </button>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">📊</span>
                    <h3 className="font-semibold">Trip Reports</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Generate comprehensive trip reports and summaries</p>
                  {checkPermission(PERMISSIONS.BULK_APPROVE_TRIPS) && (
                    <button type="button" onClick={sendReminders} className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                      Send Reminders
                    </button>
                  )}
                </div>
              </div>
            </div>

        <div className="mt-4 elevated p-4">
          <div className="flex gap-2 items-center sticky-card">
            <select className="border p-2 text-sm" value={filter.status} onChange={(e)=> setFilter(f => ({...f, status: e.target.value}))}>
              <option value="all">All statuses</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <input placeholder="Department" className="border p-2 text-sm" value={filter.department} onChange={(e)=> setFilter(f=>({...f, department: e.target.value}))} />
            <input placeholder="Destination" className="border p-2 text-sm" value={filter.destination} onChange={(e)=> setFilter(f=>({...f, destination: e.target.value}))} />
            <input placeholder="Requester" className="border p-2 text-sm" value={filter.requester} onChange={(e)=> setFilter(f=>({...f, requester: e.target.value}))} />

            {bulkSelected.size > 0 && checkPermission(PERMISSIONS.BULK_APPROVE_TRIPS) && (
              <div className="flex gap-2">
                <button onClick={handleBulkApprove} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Approve ({bulkSelected.size})</button>
                <button onClick={handleBulkReject} className="px-3 py-1 bg-red-600 text-white rounded text-sm">Reject ({bulkSelected.size})</button>
                <button onClick={() => setBulkSelected(new Set())} className="px-3 py-1 border rounded text-sm">Clear</button>
              </div>
            )}
            <div className="ml-auto text-sm text-gray-500">Showing {visible.length} of {trips.length}</div>
          </div>

          <div className={uiCollapsed.list ? 'card-body-collapsed' : 'mt-3 flex gap-3'}>
            <div className="flex-1">
              {viewMode === 'list' ? (
                <ul className="space-y-2">
                  {visible.map(t => (
                    <li key={t.id} className="p-3 elevated flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input type="checkbox" checked={bulkSelected.has(t.id)} onChange={(e) => {
                          const newSelected = new Set(bulkSelected);
                          if(e.target.checked) newSelected.add(t.id);
                          else newSelected.delete(t.id);
                          setBulkSelected(newSelected);
                        }} />
                        <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center">{t.requester ? t.requester.charAt(0) : 'U'}</div>
                        <div>
                          <div className="font-medium">{t.requester} <span className="text-xs text-gray-400">— {t.department}</span></div>
                          <div className="text-sm text-gray-500">{t.destination} • {t.start} → {t.end} • ${t.costEstimate}</div>
                          {t.riskLevel && (
                            <div className="text-xs mt-1">
                              <span className={`px-2 py-0.5 rounded text-xs ${t.riskLevel==='High'?'bg-red-100 text-red-700':t.riskLevel==='Medium'?'bg-yellow-100 text-yellow-700':'bg-green-100 text-green-700'}`}>Risk: {t.riskLevel}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className={`px-2 py-1 rounded text-xs ${t.status==='pending'?'bg-yellow-100 text-yellow-800':t.status==='approved'?'bg-green-100 text-green-800':t.status==='rejected'?'bg-red-100 text-red-800':t.status==='active'?'bg-indigo-100 text-indigo-800':'bg-slate-100 text-slate-700'}`}>{t.status}</div>
                        <button type="button" onClick={() => addToComparison(t)} className="px-2 py-1 elevated text-xs">Compare</button>
                        <button type="button" onClick={()=> { setSelected(t); }} className="px-3 py-1 elevated text-sm">Details</button>
                      </div>
                    </li>
                  ))}
                  { visible.length === 0 && (
                    <li className="p-3 border rounded text-sm text-gray-500">No trip requests found</li>
                  ) }
                </ul>
              ) : (
                <CalendarView events={getCalendarData()} onEventClick={(eventId) => setSelected(trips.find(t => t.id === eventId))} />
              )}
            </div>

            <div className="w-80 flex-shrink-0">
              <div className="bg-gray-50 p-3 rounded">
                <h3 className="font-semibold mb-2">Quick Actions</h3>
                <div className="space-y-2 text-sm">
                  <button type="button" onClick={()=> { const p = visible[0]; if(p){ handleApprove(p.id, 'AutoApprover', 'Bulk approve'); alert('Approved first visible request'); } else alert('No visible trip'); }} className="w-full px-3 py-2 bg-green-600 text-white rounded">Approve first</button>
                  <button type="button" onClick={()=> { const p = visible[0]; if(p){ handleReject(p.id, 'AutoApprover', 'Bulk reject'); alert('Rejected first visible request'); } else alert('No visible trip'); }} className="w-full px-3 py-2 bg-red-50 text-red-600 rounded border">Reject first</button>
                  <button type="button" onClick={()=> { const stats = trips.reduce((acc,t)=> { acc[t.status] = (acc[t.status]||0)+1; return acc; }, {}); alert('Counts: '+ JSON.stringify(stats)); }} className="w-full px-3 py-2 elevated">Stats</button>
                </div>
                <div className="mt-4 text-xs text-gray-500">Filters are applied to the list. Use Details to manage a request.</div>
              </div>

              <div className="mt-3 elevated p-3">
                <h3 className="font-semibold mb-2">Notifications</h3>
                <div className="text-sm text-gray-500">
                  Sent notifications to requesters. Click to open email client.
                </div>
                <div className="mt-2 max-h-40 overflow-auto text-sm space-y-2">
                  { notifications.length === 0 && <div className="text-xs text-gray-400">No notifications sent</div> }
                  { notifications.map(n => (
                    <div key={n.id} className="p-2 elevated flex items-center justify-between">
                      <div className="truncate">
                        <div className="font-medium">{n.subject}</div>
                        <div className="text-xs text-gray-400">to {n.to} • {new Date(n.ts).toLocaleString()}</div>
                      </div>
                      <div className="flex gap-2">
                        <a className="text-xs px-2 py-1 elevated" href={`mailto:${n.to}?subject=${encodeURIComponent(n.subject)}&body=${encodeURIComponent(n.body)}`} target="_blank" rel="noreferrer">Open</a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        { showRiskModal && pendingAnalysis && (
          <RiskModal analysis={pendingAnalysis} onConfirm={confirmPendingTrip} onCancel={cancelPendingTrip} onRequestApproval={requestApprovalForPending} />
        )}

            { selected && <TripDetails trip={selected} onClose={()=> setSelected(null)} /> }
            { showComparison && <TripComparison trips={compareTrips} onClose={() => setShowComparison(false)} onClear={() => setCompareTrips([])} /> }
          </div>
        </main>
      </div>
    </div>
  );
}

// Calendar View Component
function CalendarView({ events, onEventClick }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    return days;
  };
  
  const getEventsForDay = (day) => {
    if (!day) return [];
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(event => event.start === dateStr || event.end === dateStr);
  };
  
  const days = getDaysInMonth(currentMonth);
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  return (
    <div className="elevated p-4">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))} className="px-3 py-1 border rounded">‹</button>
        <h3 className="text-lg font-semibold">{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</h3>
        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))} className="px-3 py-1 border rounded">›</button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="font-semibold p-2 text-gray-500">{day}</div>
        ))}
        
        {days.map((day, index) => {
          const dayEvents = getEventsForDay(day);
          return (
            <div key={index} className={`min-h-[80px] p-1 border ${day ? 'bg-white hover:bg-gray-50' : 'bg-gray-100'}`}>
              {day && (
                <>
                  <div className="text-sm font-medium">{day}</div>
                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map(event => (
                      <div key={event.id} onClick={() => onEventClick(event.id)} className={`text-xs p-1 rounded cursor-pointer truncate ${
                        event.status === 'approved' ? 'bg-green-100 text-green-800' :
                        event.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        event.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-xs text-gray-500">+{dayEvents.length - 2} more</div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Trip Comparison Component
function TripComparison({ trips, onClose, onClear }) {
  if (trips.length === 0) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
        <div className="elevated p-6 w-96">
          <h3 className="font-semibold mb-4">Trip Comparison</h3>
          <p className="text-gray-500 mb-4">No trips selected for comparison. Click "Compare" on trips to add them here.</p>
          <button onClick={onClose} className="px-3 py-2 border rounded">Close</button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <div className="elevated w-full max-w-4xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">Trip Comparison</h3>
          <div className="flex gap-2">
            <button onClick={onClear} className="px-3 py-2 border rounded">Clear All</button>
            <button onClick={onClose} className="px-3 py-2 border rounded">Close</button>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          {trips.map(trip => (
            <div key={trip.id} className="border rounded p-4">
              <h4 className="font-semibold">{trip.destination}</h4>
              <div className="mt-2 space-y-2 text-sm">
                <div><span className="font-medium">Requester:</span> {trip.requester}</div>
                <div><span className="font-medium">Department:</span> {trip.department}</div>
                <div><span className="font-medium">Dates:</span> {trip.start} → {trip.end}</div>
                <div><span className="font-medium">Cost:</span> ${trip.costEstimate}</div>
                <div><span className="font-medium">Risk:</span> 
                  <span className={`ml-1 px-2 py-0.5 rounded text-xs ${
                    trip.riskLevel === 'High' ? 'bg-red-100 text-red-700' :
                    trip.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>{trip.riskLevel}</span>
                </div>
                <div><span className="font-medium">Status:</span> 
                  <span className={`ml-1 px-2 py-0.5 rounded text-xs ${
                    trip.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    trip.status === 'approved' ? 'bg-green-100 text-green-800' :
                    trip.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>{trip.status}</span>
                </div>
                <div><span className="font-medium">Purpose:</span> {trip.purpose}</div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-gray-50 rounded">
          <h4 className="font-semibold mb-2">Comparison Summary</h4>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium">Total Cost:</span> ${trips.reduce((sum, trip) => sum + (trip.costEstimate || 0), 0).toLocaleString()}
            </div>
            <div>
              <span className="font-medium">Avg Cost:</span> ${Math.round(trips.reduce((sum, trip) => sum + (trip.costEstimate || 0), 0) / trips.length).toLocaleString()}
            </div>
            <div>
              <span className="font-medium">High Risk:</span> {trips.filter(t => t.riskLevel === 'High').length} trips
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}