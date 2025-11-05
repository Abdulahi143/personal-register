import React, { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { WorkerTable } from './WorkerTable';

// --- API-konstanter ---
const API = 'https://localhost:7002';
const apiBase = `${API}/api/workers`;

// --- Bekräftelsemodal ---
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
        <div className="modal d-block" tabIndex="-1" role="dialog" style={{ background: 'rgba(0,0,0,0.4)' }}>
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

export function Home() {
    // --- State ---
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
    const [birthCount, setBirthCount] = useState(0);
    const [deceasedCount, setDeceasedCount] = useState(0);
    const [confirmAction, setConfirmAction] = useState(null);

    // --- API-funktioner ---
    async function load() {
        try {
            const res = await fetch(`${apiBase}?q=${encodeURIComponent(q || '')}&take=500000`);
            if (!res.ok) throw new Error(`GET failed ${res.status}`);
            const data = await res.json();
            setItems(data);

            // Uppdatera simuleringsstatistik
            const bRes = await fetch(`${API}/api/admin/birthCount`);
            const dRes = await fetch(`${API}/api/admin/deceasedCount`);
            if (bRes.ok) setBirthCount(await bRes.json());
            if (dRes.ok) setDeceasedCount(await dRes.json());
        } catch (err) {
            console.error('Load error', err);
        }
    }

    async function addWorker() {
        if (!name || name.trim() === '') {
            alert('En anställd måste ha namn!');
            return;
        }


        if (!safetyShoes) {
            alert('En anställd måste ha skyddsskor!');
            return;
        }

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

    // --- Radera ---
    async function removeConfirmed(id) {
        try {
            const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
            if (!res.ok && res.status !== 204) console.error('Delete failed');
            await load();
        } catch (err) {
            console.error('Delete error', err);
        }
    }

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

    function promptRemove(id, name) { setConfirmAction({ type: 'single', id, name }); }
    function promptClearAllWorkers() { setConfirmAction({ type: 'all', itemsLength: items.length }); }

    async function handleConfirm() {
        if (!confirmAction) return;
        if (confirmAction.type === 'single') await removeConfirmed(confirmAction.id);
        else if (confirmAction.type === 'all') await clearAllWorkersConfirmed();
        setConfirmAction(null);
    }

    function handleCancel() { setConfirmAction(null); }

    // --- Redigera ---
    function openEdit(w) {
        setEditingId(w.id);
        setEditName(w.name);
        setEditShift(String(w.shift).toUpperCase() === 'NIGHT' ? 'NIGHT' : 'DAY');
        setEditShoes(!!w.safetyShoes);
        setEditStatus(String(w.status).toUpperCase());
    }
    function closeEdit() { setEditingId(null); }

    async function saveEdit() {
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

    useEffect(() => {
        load();
        const intervalId = setInterval(load, 10000); // Refresh varje 10 sek
        return () => clearInterval(intervalId);
    }, [q]);

    return (
        <div className="container mt-4">
            <a href="/"><h1>Personalregister | G14</h1></a>

            <div className="row">
                <div className="col-lg-4 mb-4">
                    <Sidebar
                        name={name} setName={setName}
                        shift={shift} setShift={setShift}
                        safetyShoes={safetyShoes} setSafetyShoes={setSafetyShoes}
                        addWorker={addWorker}
                        q={q} setQ={setQ} load={load}
                        itemsLength={items.length} clearAllWorkers={promptClearAllWorkers}
                        simMessage={simMessage}
                    />

                    {/* RUTA FÖR SIMULERINGSSTATISTIK */}
                    <div className="card mt-3 p-3 shadow-sm">
                        <h5>Simuleringsstatistik</h5>
                        <p>Antal födda sedan start: {birthCount}</p>
                        <p>Antal döda sedan start: {deceasedCount}</p>
                    </div>
                </div>

                <div className="col-lg-8">
                    <WorkerTable
                        items={items}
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

            <ConfirmationModal action={confirmAction} onConfirm={handleConfirm} onCancel={handleCancel} />
        </div>
    );
}
