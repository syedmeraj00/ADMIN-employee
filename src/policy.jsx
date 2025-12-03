import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';

function uid() { return Math.random().toString(36).slice(2,9); }
function readLS(key, fallback){ try{ const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }catch{ return fallback; } }
function writeLS(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch{} }

const LS_KEY = 'td_policies_v1';

const samplePolicy = () => ({
	id: uid(),
	meta: { name: 'Default Travel Policy', department: 'Global', region: 'All', groups: ['All Employees'], costCenters: [] },
	rules: {
		booking: { airfareClass: 'economy', advanceDays: 14, preferDirect: true },
		accommodation: { nightlyLimit: 150, preferredTypes: ['Hotel'] },
		transport: { taxiAllowed: true, ridesharePreferred: true, carClass: 'standard' },
		insurance: { required: true, provider: '' },
		riskApproval: { type: 'manual', autoThreshold: 0 }
	},
	versions: [ { id: uid(), ts: Date.now(), note: 'Initial', snapshot: null } ],
	createdAt: Date.now(),
});

export default function PolicyBuilder(){
	const navigate = useNavigate();
	const [policies, setPolicies] = useState(() => readLS(LS_KEY, [ samplePolicy() ]));
	const [selectedId, setSelectedId] = useState(policies[0]?.id || null);
	const [editing, setEditing] = useState(null);
	const fileRef = useRef();

	useEffect(()=>{ writeLS(LS_KEY, policies); }, [policies]);

	function createNew(){
		const p = {
			id: uid(),
			meta: { name: 'New Policy', department: '', region: '', groups: [], costCenters: [] },
			rules: { booking: { airfareClass: 'economy', advanceDays: 14, preferDirect: true }, accommodation: { nightlyLimit: 150, preferredTypes: ['Hotel'] }, transport: { taxiAllowed: true, ridesharePreferred: true, carClass: 'standard' }, insurance: { required: false, provider: '' }, riskApproval: { type: 'manual', autoThreshold: 0 } },
			versions: [],
			createdAt: Date.now()
		};
		setPolicies(s => [p, ...s]);
		setSelectedId(p.id);
		setEditing(p);
	}

	function savePolicy(edit){
		setPolicies(prev => prev.map(p => {
			if(p.id !== edit.id) return p;
			const snapshot = { id: uid(), ts: Date.now(), note: 'Saved', snapshot: { meta: edit.meta, rules: edit.rules } };
			return { ...p, meta: edit.meta, rules: edit.rules, versions: [snapshot, ...(p.versions||[]) ] };
		}));
		setEditing(null);
	}

	const selected = policies.find(p => p.id === selectedId) || null;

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
								Policy Builder
							</h1>
							<p className="text-lg text-gray-600 dark:text-gray-300">Create, manage & enforce travel policies</p>
						</div>
						<div className="flex items-center gap-3">
							<button type="button" onClick={createNew} className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
								✨ New Policy
							</button>
							<button type="button" onClick={() => navigate(-1)} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300 text-sm font-medium">
								← Back
							</button>
						</div>
					</div>
				</header>

				<div className="grid grid-cols-12 gap-6">
					<aside className="col-span-4 elevated p-4">
						<div className="card-header">
							<div className="card-title">Policies</div>
						</div>
						<div className="mt-3 space-y-2 max-h-[60vh] overflow-auto">
							{policies.map(p => (
								<div key={p.id} className={`p-2 rounded ${p.id === selectedId ? 'border-2 border-indigo-300' : 'border'} flex items-start justify-between`}>
									<div className="flex-1">
										<div className="font-medium">{p.meta?.name}</div>
										<div className="text-xs text-muted">{p.meta?.department || '—'} • {p.meta?.region || '—'}</div>
									</div>
									<button type="button" className="px-2 py-1 text-xs" onClick={() => setSelectedId(p.id)}>View</button>
								</div>
							))}
						</div>
					</aside>

					<main className="col-span-8">
						{!selected && <div className="elevated p-4">No policy selected</div>}
						{selected && (
							<div className="elevated p-4">
								<div className="flex items-center justify-between">
									<div>
										<h2 className="text-lg font-semibold">{selected.meta.name}</h2>
										<div className="text-xs text-muted">{selected.meta.department} • {selected.meta.region}</div>
									</div>
									<button type="button" onClick={() => setEditing(JSON.parse(JSON.stringify(selected)))} className="px-3 py-2 elevated">Edit</button>
								</div>

								<section className="mt-4 grid grid-cols-2 gap-4">
									<div className="p-3 border rounded">
										<h4 className="font-medium">Booking</h4>
										<div className="mt-2 text-sm">Class: <strong>{selected.rules.booking.airfareClass}</strong></div>
										<div className="text-sm">Advance days: <strong>{selected.rules.booking.advanceDays}</strong></div>
									</div>
									<div className="p-3 border rounded">
										<h4 className="font-medium">Accommodation</h4>
										<div className="mt-2 text-sm">Nightly limit: <strong>${selected.rules.accommodation.nightlyLimit}</strong></div>
									</div>
								</section>
							</div>
						)}
					</main>
				</div>

				{editing && (
					<div className="fixed inset-0 z-40 flex items-start justify-center p-6">
						<div className="bg-black/40 absolute inset-0" onClick={() => setEditing(null)}></div>
						<div className="elevated rounded max-w-3xl w-full z-50 p-4 shadow-lg">
							<div className="flex items-center justify-between">
								<h3 className="font-semibold">Edit policy: {editing.meta.name}</h3>
								<div className="flex items-center gap-2">
									<button type="button" onClick={() => savePolicy(editing)} className="px-3 py-2 elevated">Save</button>
									<button type="button" onClick={() => setEditing(null)} className="px-3 py-2 elevated">Cancel</button>
								</div>
							</div>
							<div className="mt-3 grid grid-cols-2 gap-4">
								<div>
									<label className="block text-xs text-muted">Name</label>
									<input className="border p-2 rounded w-full" value={editing.meta.name} onChange={e=> setEditing(ed => ({ ...ed, meta: { ...ed.meta, name: e.target.value } }))} />
								</div>
								<div>
									<label className="block text-xs text-muted">Department</label>
									<input className="border p-2 rounded w-full" value={editing.meta.department} onChange={e=> setEditing(ed => ({ ...ed, meta: { ...ed.meta, department: e.target.value } }))} />
								</div>
							</div>
						</div>
					</div>
						)}
					<div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl p-6 backdrop-blur-sm border border-orange-200/50 dark:border-orange-700/50">
						<div className="flex items-center gap-3 mb-6">
							<div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-xl">
								📋
							</div>
							<h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Policy Management</h2>
						</div>
						
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
							<div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
								<div className="flex items-center gap-3 mb-3">
									<span className="text-2xl">➕</span>
									<h3 className="font-semibold">Create Policy</h3>
								</div>
								<p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Create new travel policies and rules</p>
								<button onClick={createNew} className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
									New Policy
								</button>
							</div>

							<div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
								<div className="flex items-center gap-3 mb-3">
									<span className="text-2xl">📊</span>
									<h3 className="font-semibold">Policy Reports</h3>
								</div>
								<p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Generate compliance and policy reports</p>
								<button className="w-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
									Generate Report
								</button>
							</div>

							<div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
								<div className="flex items-center gap-3 mb-3">
									<span className="text-2xl">📝</span>
									<h3 className="font-semibold">Export Policies</h3>
								</div>
								<p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Export policy configurations and templates</p>
								<button className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
									Export JSON
								</button>
							</div>
						</div>
						
						<div className="grid grid-cols-12 gap-6">
							<aside className="col-span-4 bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50">
								<h3 className="font-semibold mb-4">Active Policies ({policies.length})</h3>
								<div className="space-y-2 max-h-64 overflow-auto">
									{policies.map(p => (
										<div key={p.id} className={`p-3 rounded-lg border cursor-pointer ${p.id === selectedId ? 'border-orange-300 bg-orange-50 dark:bg-orange-900/20' : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`} onClick={() => setSelectedId(p.id)}>
											<div className="font-medium">{p.meta?.name}</div>
											<div className="text-sm text-gray-500">{p.meta?.department || '—'} • {p.meta?.region || 'Global'}</div>
											<div className="text-xs text-gray-400 mt-1">{p.versions?.length || 0} versions</div>
										</div>
									))}
									{policies.length === 0 && <div className="text-center text-gray-500 py-4">No policies created</div>}
								</div>
							</aside>
							
							<main className="col-span-8">
								{!selected && <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-6 border border-gray-200/50 dark:border-gray-600/50 text-center text-gray-500">Select a policy to view details or create a new one</div>}
								{selected && (
									<div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-6 border border-gray-200/50 dark:border-gray-600/50">
										<div className="flex items-center justify-between mb-6">
											<div>
												<h3 className="text-xl font-semibold">{selected.meta.name}</h3>
												<p className="text-gray-600 dark:text-gray-400">{selected.meta.department} • {selected.meta.region}</p>
												<p className="text-sm text-gray-500">Created: {new Date(selected.createdAt).toLocaleDateString()}</p>
											</div>
											<div className="flex gap-2">
												<button onClick={() => setEditing(JSON.parse(JSON.stringify(selected)))} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors">
													Edit Policy
												</button>
												<button onClick={() => { if(confirm('Delete this policy?')) { setPolicies(p => p.filter(x => x.id !== selected.id)); setSelectedId(null); } }} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
													Delete
												</button>
											</div>
										</div>
										
										<div className="grid grid-cols-2 gap-4">
											<div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
												<h4 className="font-medium mb-2">Booking Rules</h4>
												<div className="text-sm space-y-1">
													<div>Class: <strong>{selected.rules.booking.airfareClass}</strong></div>
													<div>Advance: <strong>{selected.rules.booking.advanceDays} days</strong></div>
													<div>Direct flights: <strong>{selected.rules.booking.preferDirect ? 'Preferred' : 'Not required'}</strong></div>
												</div>
											</div>
											<div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
												<h4 className="font-medium mb-2">Accommodation</h4>
												<div className="text-sm space-y-1">
													<div>Limit: <strong>${selected.rules.accommodation.nightlyLimit}/night</strong></div>
													<div>Types: <strong>{selected.rules.accommodation.preferredTypes?.join(', ') || 'Any'}</strong></div>
												</div>
											</div>
											<div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
												<h4 className="font-medium mb-2">Transport</h4>
												<div className="text-sm space-y-1">
													<div>Taxi: <strong>{selected.rules.transport.taxiAllowed ? 'Allowed' : 'Not allowed'}</strong></div>
													<div>Car class: <strong>{selected.rules.transport.carClass}</strong></div>
												</div>
											</div>
											<div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
												<h4 className="font-medium mb-2">Approval</h4>
												<div className="text-sm space-y-1">
													<div>Type: <strong>{selected.rules.riskApproval.type}</strong></div>
													{selected.rules.riskApproval.type === 'auto' && <div>Threshold: <strong>${selected.rules.riskApproval.autoThreshold}</strong></div>}
												</div>
											</div>
										</div>
									</div>
								)}
							</main>
						</div>
					</div>
					</div>
				</main>
			</div>
		</div>
	);
}