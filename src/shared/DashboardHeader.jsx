import React from 'react';
import Icon from './Icon';

export default function DashboardHeader({
    tables, // La prop 'categories' n'est plus nécessaire
    selectedTable, onTableChange,
    // Les props 'selectedCategory', 'onCategoryChange' sont supprimées
    viewMode, onViewModeChange,
    loading,
}) {
    return (
        <>
            <header className="dashboard-header">
                <div className="nav-brand">
                    <span className="brand-icon">
                        <Icon name="logo" size={18} />
                    </span>
                    <span className="brand-name">DataQuality</span>
                    <span className="brand-badge">Monitor</span>
                </div>
                <div className="nav-actions">
                    <button
                        className={`nav-btn ${viewMode === 'charts' ? 'active' : ''}`}
                        onClick={() => onViewModeChange('charts')}
                    >
                        <span className="btn-icon">
                            <Icon name="chart" size={16} />
                        </span>
                        Graphiques
                    </button>
                    <button
                        className={`nav-btn ${viewMode === 'categories' ? 'active' : ''}`}
                        onClick={() => onViewModeChange('categories')}
                    >
                        <span className="btn-icon">
                            <Icon name="tag" size={16} />
                        </span>
                        Par catégorie
                    </button>
                    <button
                        className={`nav-btn ${viewMode === 'table' ? 'active' : ''}`}
                        onClick={() => onViewModeChange('table')}
                    >
                        <span className="btn-icon">
                            <Icon name="table" size={16} />
                        </span>
                        Tableau
                    </button>
                </div>
            </header>

            <header className="dashboard-header filters-bar">
                <div className="header-left">
                    <h1 className="page-title">
                        Analyse de la qualité des données
                        <span className="title-separator" />
                    </h1>
                    <div className="filters-row">
                        <div className="table-selector">
                            <label htmlFor="table-select">Table analysée</label>
                            <select
                                id="table-select"
                                value={selectedTable}
                                onChange={e => onTableChange(e.target.value)}
                                disabled={loading}
                            >
                                {tables.map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>

                        {/* 
                          Le sélecteur de catégorie et la pilule de filtre actif 
                          sont entièrement supprimés d'ici.
                        */}
                        
                    </div>
                </div>
                <div className="header-right">
                    <div className="date-display">
                        {new Date().toLocaleDateString('fr-FR', {
                            weekday: 'long', year: 'numeric',
                            month: 'long', day: 'numeric'
                        })}
                    </div>
                </div>
            </header>
        </>
    );
}