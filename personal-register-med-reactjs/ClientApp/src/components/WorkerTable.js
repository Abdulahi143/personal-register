// WorkerTable.jsx
import React, { useEffect, useMemo, useState } from 'react';

// --- Hjälpfunktioner ---
const displayShift = (s) => {
    if (s == null) return '-';
    if (typeof s === 'number') {
        return s === 1 ? 'NATT' : 'DAG';
    }
    if (typeof s === 'string') {
        const up = s.toUpperCase();
        if (up === 'DAY') return 'DAG';
        if (up === 'NIGHT') return 'NATT';
    }
    return String(s);
};

const displayStatus = (s) => {
    if (s == null) return '-';
    if (typeof s === 'number') {
        if (s === 1) return 'Slutat';
        if (s === 2) return 'AVSLUTAD';
        return 'AKTIV';
    }
    const upper = String(s).toUpperCase();
    if (upper === 'ACTIVE') return 'AKTIV';
    if (upper === 'DECEASED') return 'Slutat';
    if (upper === 'TERMINATED') return 'AVSLUTAD';
    return String(s);
};

// --- WorkerTable komponent med pagination ---
export function WorkerTable({
                                items = [],
                                remove,
                                openEdit,
                                // Edit Modal State/Functions
                                editingId,
                                closeEdit,
                                saveEdit,
                                editName,
                                setEditName,
                                editShift,
                                setEditShift,
                                editShoes,
                                setEditShoes,
                                editStatus,
                                setEditStatus
                            }) {
    // Pagination state
    const PAGE_SIZE = 20;
    const [currentPage, setCurrentPage] = useState(1);

    // När items ändras, hoppa till första sidan (förutsatt användarvänlighet)
    useEffect(() => {
        setCurrentPage(1);
    }, [items]);

    // Skapa en sorterad kopia (muterar inte props)
    const sortedItems = useMemo(() => {
        return [...items].sort((a, b) => {
            // 1. Sortera på status (ACTIVE först)
            const statusA = String(a.status).toUpperCase() === 'ACTIVE' ? 0 : 1;
            const statusB = String(b.status).toUpperCase() === 'ACTIVE' ? 0 : 1;
            if (statusA !== statusB) return statusA - statusB;

            // 2. Sortera sedan på namn (säkra localeCompare)
            return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
        });
    }, [items]);

    const totalItems = sortedItems.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

    // Om currentPage blir större än totalPages (t.ex. efter filter) så justera ner
    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const pagedItems = useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return sortedItems.slice(start, start + PAGE_SIZE);
    }, [sortedItems, currentPage]);

    const goToPage = (p) => {
        if (p < 1) p = 1;
        if (p > totalPages) p = totalPages;
        setCurrentPage(p);
    };

    // Render
    return (
        <>
            <div className="card p-3 shadow-sm">
                <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="mb-0">Resultat</h5>
                    <small className="text-muted">{totalItems} anställda totalt</small>
                </div>

                {totalItems === 0 ? (
                    <p>Inga poster.</p>
                ) : (
                    <>
                        <div className="table-responsive">
                            <table className="table table-striped align-middle small mb-0">
                                <thead>
                                <tr>
                                    <th>Namn</th>
                                    <th>Skift</th>
                                    <th>Status</th>
                                  {/*  <th>Anställd (dagar)</th>*/}
                                    <th>Förväntad död</th>
                                    <th>Skatt</th>
                                    <th></th>
                                </tr>
                                </thead>
                                <tbody>
                                {pagedItems.map(w => (
                                    <tr key={w.id}>
                                        <td>{w.name}</td>
                                        <td>{displayShift(w.shift)}</td>
                                        <td>
                                                <span className={`badge ${String(w.status).toUpperCase() === 'ACTIVE' ? 'bg-success' : String(w.status).toUpperCase() === 'DECEASED' ? 'bg-dark' : 'bg-danger'}`}>
                                                    {displayStatus(w.status)}
                                                </span>
                                        </td>
                                {/*        <td>
                                            {w.hiredAt ? Math.floor((Date.now() - new Date(w.hiredAt).getTime()) / (1000 * 3600 * 24)) : '-'}
                                        </td>*/}
                                        <td>{!w.expectedDeathAt ? '-' : new Date(w.expectedDeathAt).toISOString().slice(0, 10)}</td>
                                        <td>{typeof w.employerTaxRate === 'number' ? w.employerTaxRate.toFixed(4) : w.employerTaxRate}</td>
                                        <td>
                                            <div className="btn-group btn-group-sm">
                                                <button className="btn btn-outline-secondary" onClick={() => openEdit(w)}>Redigera</button>
                                                <button className="btn btn-danger" onClick={() => remove(w.id, w.name)}>Ta bort</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination controls */}
                        <div className="d-flex justify-content-between align-items-center mt-3">
                            <div>
                                <button className="btn btn-sm btn-secondary me-2" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
                                    Föregående
                                </button>
                                <button className="btn btn-sm btn-secondary" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
                                    Nästa
                                </button>
                            </div>

                            <div className="text-muted">
                                Sida {currentPage} / {totalPages}
                            </div>

                            <div>
                                {/* Simple page jump: show up to 7 page buttons with current centered when possible */}
                                <nav aria-label="Pagination">
                                    <ul className="pagination mb-0">
                                        {/* First */}
                                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                            <button className="page-link" onClick={() => goToPage(1)} aria-label="Första">1</button>
                                        </li>

                                        {/* Ellipsis left if needed */}
                                        {currentPage > 4 && totalPages > 7 && (
                                            <li className="page-item disabled"><span className="page-link">…</span></li>
                                        )}

                                        {/* Middle pages */}
                                        {Array.from({ length: Math.min(totalPages, 5) }).map((_, idx) => {
                                            // determine page number to show centered around current
                                            let start = Math.max(2, Math.min(currentPage - 2, totalPages - 4));
                                            const pageNum = start + idx;
                                            if (pageNum <= 1 || pageNum >= totalPages) return null;
                                            return (
                                                <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                    <button className="page-link" onClick={() => goToPage(pageNum)}>{pageNum}</button>
                                                </li>
                                            );
                                        })}

                                        {/* Ellipsis right if needed */}
                                        {currentPage < totalPages - 3 && totalPages > 7 && (
                                            <li className="page-item disabled"><span className="page-link">…</span></li>
                                        )}

                                        {/* Last (if more than one page) */}
                                        {totalPages > 1 && (
                                            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                                <button className="page-link" onClick={() => goToPage(totalPages)} aria-label="Sista">{totalPages}</button>
                                            </li>
                                        )}
                                    </ul>
                                </nav>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Modal för redigering */}
            {editingId && (
                <div className="modal d-block" tabIndex="-1" role="dialog" style={{ background: 'rgba(0,0,0,0.4)' }}>
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Redigera</h5>
                                <button type="button" className="btn-close" onClick={closeEdit}></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label">Namn</label>
                                    <input className="form-control" value={editName} onChange={e => setEditName(e.target.value)} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Skift</label>
                                    <select className="form-select" value={editShift} onChange={e => setEditShift(e.target.value)}>
                                        <option value="DAY">DAG</option>
                                        <option value="NIGHT">NATT</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Status</label>
                                    <select className="form-select" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                                        <option value="ACTIVE">AKTIV</option>
                                        <option value="DECEASED">Slutat</option>
                                        <option value="TERMINATED">AVSLUTAD</option>
                                    </select>
                                </div>
                                <div className="form-check">
                                    <input id="editShoes" className="form-check-input" type="checkbox" checked={editShoes} onChange={e => setEditShoes(e.target.checked)} />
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

export default WorkerTable;
