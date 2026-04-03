import React from 'react';
import { useCsvActions } from './useCsvActions.js';
import Icon from './Icon';
import Toast from './Toast.jsx';

/* ── Barre de progression ───────────────────────────────────────────────── */
function ProgressCell({ value, type }) {
    return (
        <div className="progress-cell">
            <div className="progress-bar">
                <div className={`progress-fill ${type}`} style={{ width: `${value}%` }} />
            </div>
            <span className="progress-value">{value.toFixed(2)}%</span>
        </div>
    );
}

function StatusBadge({ value }) {
    const cls  = value < 20 ? 'success' : value < 50 ? 'warning' : 'danger';
    const text = value < 20 ? 'Conforme' : value < 50 ? 'Attention' : 'Critique';
    return <span className={`status-badge ${cls}`}>{text}</span>;
}

/* ═══════════════════════════════════════════════════════════════════════════
   TableView
   ═══════════════════════════════════════════════════════════════════════════ */
export default function TableView({ tableData, selectedTable }) {
    const {
        exporting, handleExport,
        importing, fileInputRef, triggerFileInput, handleFileSelected,
        toast,
    } = useCsvActions();

    // La fonction getRuleDescription n'est plus nécessaire !
    // Nous utiliserons directement item.ruleDescription

    return (
        <div className="table-view">

            {/* ── Input fichier caché ── */}
            <input
                type="file"
                accept=".csv"
                ref={fileInputRef}
                onChange={handleFileSelected}
                style={{ display: 'none' }}
            />

            {/* ── Toast notification ── */}
            <Toast toast={toast} />

            <div className="table-container">

                {/* ── En-tête tableau + boutons CSV ── */}
                <div className="table-header">
                    <div className="table-header-left">
                        <h3 className="table-title">
                            <span className="title-dot" />
                            Détail des analyses
                        </h3>
                        <div className="table-stats">
                            <span className="table-stat">
                                <strong>{tableData.length}</strong> colonnes analysées
                            </span>
                        </div>
                    </div>

                    {/* ── Zone boutons CSV ── */}
                    <div className="csv-actions">

                        {/* Export */}
                        <button
                            className={`csv-btn csv-btn--export ${exporting ? 'csv-btn--loading' : ''}`}
                            onClick={() => handleExport(selectedTable)}
                            disabled={exporting || importing}
                            title="Télécharger toutes les lignes avec erreurs PENDING"
                        >
                            {exporting ? (
                                <><span className="csv-btn-spinner" /> Export…</>
                            ) : (
                                <>
                                    <svg className="csv-btn-icon" viewBox="0 0 16 16" fill="none">
                                        <path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M3 12h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                                    </svg>
                                    Exporter CSV
                                </>
                            )}
                        </button>

                        {/* Import */}
                        <button
                            className={`csv-btn csv-btn--import ${importing ? 'csv-btn--loading' : ''}`}
                            onClick={triggerFileInput}
                            disabled={exporting || importing}
                            title="Importer un fichier CSV corrigé"
                        >
                            {importing ? (
                                <><span className="csv-btn-spinner" /> Import…</>
                            ) : (
                                <>
                                    <svg className="csv-btn-icon" viewBox="0 0 16 16" fill="none">
                                        <path d="M8 10V2M5 5l3-3 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M3 12h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                                    </svg>
                                    Importer CSV
                                </>
                            )}
                        </button>

                    </div>
                </div>

                {/* ── Tableau de données ── */}
                <div className="table-responsive">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Colonne</th>
                                <th>Description de la règle</th>
                                <th>Catégorie</th>
                                <th>Taux conformité</th>
                                <th>Taux incohérence</th>
                                <th>Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tableData.map((item, i) => (
                                <tr key={i}>
                                    <td><span className="column-cell">{item.columnName}</span></td>
                                    {/* MODIFICATION : Utiliser directement le champ ruleDescription */}
                                    <td><span className="description-cell">{item.ruleDescription || '—'}</span></td>
                                    <td>
                                        {item.errorCategory
                                            ? <span className="category-badge">{item.errorCategory}</span>
                                            : <span className="category-empty">—</span>}
                                    </td>
                                    <td><ProgressCell value={item.percentageCorrectData}   type="correct"   /></td>
                                    <td><ProgressCell value={item.percentageInconsistency} type="incorrect" /></td>
                                    <td><StatusBadge  value={item.percentageInconsistency} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    );
}