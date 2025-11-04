// Sidebar.jsx

import React from 'react';

export function Sidebar({
                            // Lägg till funktioner/state
                            name, setName, shift, setShift, safetyShoes, setSafetyShoes, addWorker,
                            // Sök funktioner/state
                            q, setQ, load,
                            // Admin funktioner/state
                            itemsLength, clearAllWorkers, simMessage
                        }) {
    return (
        <div className="d-flex flex-column gap-3">
            {/* 1. Lägg till Formulär */}
            <div className="card p-3 shadow-sm">
                <h5>➕ Lägg till ny</h5>
                <div className="mb-2">
                    <label className="form-label small mb-1">Namn</label>
                    <input className="form-control form-control-sm" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="mb-2">
                    <label className="form-label small mb-1">Skift</label>
                    <select className="form-select form-select-sm" value={shift} onChange={e => setShift(e.target.value)}>
                        <option value="DAY">DAG</option>
                        <option value="NIGHT">NATT</option>
                    </select>
                </div>
                <div className="form-check mb-3">
                    <input className="form-check-input" type="checkbox"
                           checked={safetyShoes} onChange={e => setSafetyShoes(e.target.checked)} id="shoes"/>
                    <label className="form-check-label small" htmlFor="shoes">Skyddsskor</label>
                </div>
                <button className="btn btn-primary btn-sm" onClick={addWorker}>Spara ny anställd</button>
            </div>

            {/* 2. Sök Formulär */}
            <div className="card p-3 shadow-sm">
                <h5>🔍 Sök personal</h5>
                <div className="mb-2">
                    <label className="form-label small mb-1">Sök på namn</label>
                    <input className="form-control form-control-sm" placeholder="Namn…" value={q}
                           onChange={e => setQ(e.target.value)}
                           onKeyDown={(e) => { if (e.key === 'Enter') load(); }} // Lägg till Enter-sök
                    />
                </div>
                <button className="btn btn-secondary btn-sm" onClick={load}>Sök / Uppdatera Lista</button>
            </div>

            {/* 3. Administration */}
            <div className="card p-3 border-danger border-2 shadow-lg">
                <h5>🧹 Administration</h5>
                <p className="text-muted small mb-2">Raderar hela registret permanent.</p>
                <button className="btn btn-danger btn-sm" onClick={clearAllWorkers}>
                    Radera all personal ({itemsLength})
                </button>
                {simMessage && <p className="mt-2 mb-0 text-center small"><strong>{simMessage}</strong></p>}
            </div>
        </div>
    );
}