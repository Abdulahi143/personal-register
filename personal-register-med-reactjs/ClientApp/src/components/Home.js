// Home.jsx

import React, { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { WorkerTable } from './WorkerTable';

// --- API-Konstanter ---
const API = 'https://localhost:7002';
const apiBase = `${API}/api/workers`;

// --- NY KOMPONENT: Bekräftelsemodal ---
function ConfirmationModal({ action, onConfirm, onCancel }) {
    if (!action) return null;

    let title, message;
    let confirmBtnClass = "btn-danger";

    if (action.type === 'single') {
        title = 'Bekräfta Radering';
        message = `Är du säker på att du vill ta bort den anställde: ${action.name}? Detta kan inte ångras.`;
    } else if (action.type === 'all') {
        title = '⚠️ Radera Hela Registret';
        message = `Är du absolut säker på att du vill radera alla anställda? Detta raderar ${action.itemsLength} poster och kan inte ångras.`;
    } else {
        return null;
    }

    return (
        <div className="modal d-block" tabIndex="-1" role="dialog" style={{background: 'rgba(0,0,0,0.4)'}}>
            <div className="modal-dialog" role="document">
                <div className="modal-content border-danger border-3">
                    <div className="modal-header">
                        <h5 className="modal-title">{title}</h5>
                        <button type="button" className="btn-close" onClick={onCancel}></button>
                    </div>
                    <div className="modal-body">
                        <p dangerouslySetInnerHTML={{ __html: message }}></p>
                    </div>
                    <div className="modal-footer">
                        <button className="btn btn-secondary" onClick={onCancel}>Avbryt</button>
                        <button className={`btn ${confirmBtnClass}`} onClick={onConfirm}>Ja, jag är säker</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
// ------------------------------------

export function Home() {
    // --- Existing State ---
    const [name, setName] = useState('');
    const [shift, setShift] = useState('DAY');
    const [safetyShoes, setSafetyShoes] = useState(true);
    const [q, setQ] = useState('');
    const [items, setItems] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [editShift, setEditShift] = useState('DAY');
    const [editShoes, setEditShoes] = useState(true);
    const [editStatus, setEditStatus] = useState('ACTIVE');
    const [simMessage, setSimMessage] = useState('');

    // --- NYTT STATE FÖR BEKRÄFTELSEMODAL ---
    const [confirmAction, setConfirmAction] = useState(null); // { type: 'single' | 'all', id: string, name?: string, itemsLength?: number }

    // --- API-funktioner ---

    async function load() {
        try {
            const res = await fetch(`${apiBase}?q=${encodeURIComponent(q || '')}`);
            if (!res.ok) throw new Error(`GET failed ${res.status}`);
            const data = await res.json();
            setItems(data);
        } catch (err) {
            console.error('Load error', err);
        }
    }

    async function addWorker() {
        if (!name.trim()) return;
        const body = { name, shift, safetyShoes };
        try {
            const res = await fetch(apiBase, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!res.ok) {
                console.error('Create failed', await res.text());
                return;
            }
            setName('');
            await load();
        } catch (err) {
            console.error('Create error', err);
        }
    }

    // --- INTERNA RADERINGSFUNKTIONER (Bekräftad) ---

    // 1. Intern radera enskild
    async function removeConfirmed(id) {
        try {
            const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
            if (!res.ok && res.status !== 204) {
                console.error('Delete failed');
            }
            await load();
        } catch (err) {
            console.error('Delete error', err);
        }
    }

    // 2. Intern radera alla
    async function clearAllWorkersConfirmed() {
        setSimMessage('Raderar all personal...');
        try {
            const res = await fetch(`${API}/api/admin/all`, { method: 'DELETE' });
            if (!res.ok) {
                setSimMessage('Radering misslyckades.');
                return;
            }
            setSimMessage('Alla anställda raderade!');
            setItems([]);
            await load();
        } catch (err) {
            console.error('Clear All error', err);
            setSimMessage('Kunde inte kontakta administrations-API för radering.');
        }
    }

    // --- PUBLIKA FUNKTIONER FÖR ATT ÖPPNA MODALEN ---

    // 1. Prompt för enskild radering
    function promptRemove(id, name) {
        setConfirmAction({ type: 'single', id, name });
    }

    // 2. Prompt för radering av alla
    function promptClearAllWorkers() {
        setConfirmAction({ type: 'all', itemsLength: items.length });
    }

    // 3. Hantera klick på "Ja, jag är säker" i modalen
    async function handleConfirm() {
        if (!confirmAction) return;

        if (confirmAction.type === 'single') {
            await removeConfirmed(confirmAction.id);
        } else if (confirmAction.type === 'all') {
            await clearAllWorkersConfirmed();
        }
        setConfirmAction(null); // Stäng modal
    }

    // 4. Hantera klick på "Avbryt" i modalen
    function handleCancel() {
        setConfirmAction(null);
    }

    // --- Redigera funktioner (oförändrade) ---
    function openEdit(w) {
        setEditingId(w.id);
        setEditName(w.name);
        setEditShift(String(w.shift).toUpperCase() === 'NIGHT' ? 'NIGHT' : 'DAY');
        setEditShoes(!!w.safetyShoes);
        setEditStatus(String(w.status).toUpperCase());
    }

    function closeEdit() {
        setEditingId(null);
    }

    async function saveEdit() {
        // ... (saveEdit logik oförändrad)
        const body = {
            name: editName,
            shift: editShift,
            safetyShoes: editShoes,
            status: editStatus
        };
        try {
            const res = await fetch(`${apiBase}/${editingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!res.ok) {
                console.error('Update failed', await res.text());
                return;
            }
            closeEdit();
            await load();
        } catch (err) {
            console.error('Update error', err);
        }
    }

    // --- useEffect (oförändrad) ---
    useEffect(() => {
        load();
        const intervalId = setInterval(load, 10000);
        return () => clearInterval(intervalId);
    }, [q]);

    return (
        <div className="container mt-4">
            <h1>Personalregister</h1>

            <div className="row">
                {/* Vänster kolumn (Sidebar) */}
                <div className="col-lg-4 mb-4">
                    <Sidebar
                        name={name} setName={setName} shift={shift} setShift={setShift} safetyShoes={safetyShoes} setSafetyShoes={setSafetyShoes} addWorker={addWorker}
                        q={q} setQ={setQ} load={load}
                        // NYTT: Skickar promptClearAllWorkers
                        itemsLength={items.length} clearAllWorkers={promptClearAllWorkers} simMessage={simMessage}
                    />
                </div>

                {/* Höger kolumn (WorkerTable) */}
                <div className="col-lg-8">
                    <WorkerTable
                        items={items}
                        // NYTT: Skickar promptRemove
                        remove={promptRemove}
                        openEdit={openEdit}

                        editingId={editingId} closeEdit={closeEdit} saveEdit={saveEdit}
                        editName={editName} setEditName={setEditName}
                        editShift={editShift} setEditShift={setEditShift}
                        editShoes={editShoes} setEditShoes={setEditShoes}
                        editStatus={editStatus} setEditStatus={setEditStatus}
                    />
                </div>
            </div>

            {/* RENDERAR BEKRÄFTELSEMODALEN */}
            <ConfirmationModal
                action={confirmAction}
                onConfirm={handleConfirm}
                onCancel={handleCancel}
            />

            {/* Redigeringsmodalen (här för att hantera state-åtkomst) */}
            {editingId && (
                // ... (Din befintliga redigeringsmodal JSX här)
                <div className="modal d-block" tabIndex="-1" role="dialog" style={{background: 'rgba(0,0,0,0.4)'}}>
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Redigera</h5>
                                <button type="button" className="btn-close" onClick={closeEdit}></button>
                            </div>
                            <div className="modal-body">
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
        </div>
    );
}