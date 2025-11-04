// WorkerTable.jsx

import React from 'react';

// Flyttar hjälpfunktionerna hit eftersom de endast används i tabellen
const displayShift = (s) => {
    // ... (Behåll din befintliga displayShift funktion här)
    if (typeof s === 'number') {
        return s === 1 ? 'NATT' : 'DAG';
    }
    if (typeof s === 'string') {
        if (s.toUpperCase() === 'DAY') return 'DAG';
        if (s.toUpperCase() === 'NIGHT') return 'NATT';
    }
    return s;
};

const displayStatus = (s) => {
    // ... (Behåll din befintliga displayStatus funktion här)
    if (typeof s === 'number') {
        if (s === 1) return 'Slutat';
        if (s === 2) return 'AVSLUTAD';
        return 'AKTIV';
    }
    const upper = String(s).toUpperCase();
    if (upper === 'ACTIVE') return 'AKTIV';
    if (upper === 'DECEASED') return 'Slutat';
    if (upper === 'TERMINATED') return 'AVSLUTAD';
    return s;
};

export function WorkerTable({
                                items, remove, openEdit,
                                // Edit Modal State/Functions
                                editingId, closeEdit, saveEdit,
                                editName, setEditName, editShift, setEditShift, editShoes, setEditShoes, editStatus, setEditStatus
                            }) {

    // Helper för sortering (som du bad om i förra steget)
    const sortedItems = items.sort((a, b) => {
        // 1. Sortera på status (ACTIVE först)
        const statusA = a.status === 'ACTIVE' ? 0 : 1;
        const statusB = b.status === 'ACTIVE' ? 0 : 1;
        if (statusA !== statusB) return statusA - statusB;

        // 2. Sortera sedan på namn
        return a.name.localeCompare(b.name);
    });

    return (
        <>
            <div className="card p-3 shadow-sm">
                <h5>Resultat ({items.length} anställda)</h5>
                {items.length === 0 ? <p>Inga poster.</p> :
                    <div className="table-responsive">
                        <table className="table table-striped align-middle small">
                            <thead>
                            <tr>
                                <th>Namn</th>
                                <th>Skift</th>
                                <th>Status</th>
                                <th>Anställd (dagar)</th>
                                <th>Förväntad död</th>
                                <th>Skatt</th>
                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                            {sortedItems.map(w => (
                                <tr key={w.id}>
                                    <td>{w.name}</td>
                                    <td>{displayShift(w.shift)}</td>
                                    <td><span className={`badge bg-${w.status === 'ACTIVE' ? 'success' : w.status === 'DECEASED' ? 'dark' : 'danger'}`}>{displayStatus(w.status)}</span></td>
                                    <td>{Math.floor((new Date().getTime() - new Date(w.hiredAt).getTime()) / (1000 * 3600 * 24))}</td>
                                    <td>{!w.expectedDeathAt ? '-' : new Date(w.expectedDeathAt).toISOString().slice(0, 10)}</td>
                                    <td>{w.employerTaxRate}</td>
                                    <td>
                                        <div className="btn-group btn-group-sm">
                                            <button className="btn btn-outline-secondary"
                                                    onClick={() => openEdit(w)}>Redigera
                                            </button>
                                            <button className="btn btn-danger" onClick={() => remove(w.id, w.name)}>Ta
                                                bort
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>}
            </div>

            {/* Modal för redigering */}
            {editingId && (
                <div className="modal d-block" tabIndex="-1" role="dialog" style={{background: 'rgba(0,0,0,0.4)'}}>
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Redigera</h5>
                                <button type="button" className="btn-close" onClick={closeEdit}></button>
                            </div>
                            <div className="modal-body">
                                {/* ... (Modal body med editName, editShift, etc. oförändrad) ... */}
                                <div className="mb-3">
                                    <label className="form-label">Namn</label>
                                    <input className="form-control" value={editName}
                                           onChange={e => setEditName(e.target.value)}/>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Skift</label>
                                    <select className="form-select" value={editShift}
                                            onChange={e => setEditShift(e.target.value)}>
                                        <option value="DAY">DAG</option>
                                        <option value="NIGHT">NATT</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Status</label>
                                    <select className="form-select" value={editStatus}
                                            onChange={e => setEditStatus(e.target.value)}>
                                        <option value="ACTIVE">AKTIV</option>
                                        <option value="DECEASED">Slutat</option>
                                        <option value="TERMINATED">AVSLUTAD</option>
                                    </select>
                                </div>
                                <div className="form-check">
                                    <input id="editShoes" className="form-check-input" type="checkbox"
                                           checked={editShoes} onChange={e => setEditShoes(e.target.checked)}/>
                                    <label className="form-check-label" htmlFor="editShoes">Skyddsskor</label>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button className="btn btn-secondary" onClick={closeEdit}>Avbryt</button>
                                <button className="btn btn-primary" onClick={saveEdit}>Spara</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}