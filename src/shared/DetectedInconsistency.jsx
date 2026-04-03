import React, { useState } from 'react';
import { useInconsistencyData } from './useInconsistencyData.js';
import DashboardHeader from './DashboardHeader';
import KpiGrid from './KpiGrid';
import ChartsView from './ChartsView';
import CategoryBarChart from './CategoryBarChart';
import TableView from './TableView';
import Icon from './Icon';
import "./dashboard.css";

export default function DetectedInconsistency() {
    const [viewMode, setViewMode] = useState('charts');

    const {
        tables,
        tableData,
        selectedTable, setSelectedTable,
        loading, error,
        stats, maxInconsistency,
        violationCounts,
    } = useInconsistencyData();

    // ✅ Plus de dashboard-shell / dashboard-main ici
    // Le layout est géré par AgentDashboard / AdminDashboard
    return (
        <div className="professional-dashboard">
            <DashboardHeader
                tables={tables}
                selectedTable={selectedTable}
                onTableChange={setSelectedTable}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                loading={loading}
            />

            {loading && (
                <div className="loading-state">
                    <div className="loading-spinner" />
                    <p>Chargement des données en cours...</p>
                </div>
            )}

            {error && (
                <div className="error-state">
                    <span className="error-icon">
                        <Icon name="warning" size={18} />
                    </span>
                    <div className="error-content">
                        <h3>Erreur de chargement</h3>
                        <p>{error}</p>
                    </div>
                    <button className="retry-btn" onClick={() => window.location.reload()}>
                        Réessayer
                    </button>
                </div>
            )}

            {!loading && !error && tableData.length > 0 && (
                <>
                    <KpiGrid
                        stats={stats}
                        tableData={tableData}
                        maxInconsistency={maxInconsistency}
                        violationCounts={violationCounts}
                        selectedTable={selectedTable}
                    />
                    {viewMode === 'charts'     && <ChartsView       tableData={tableData} stats={stats} />}
                    {viewMode === 'categories' && <CategoryBarChart  tableData={tableData} />}
                    {viewMode === 'table'      && <TableView         tableData={tableData} selectedTable={selectedTable} />}
                </>
            )}

            {!loading && !error && tableData.length === 0 && selectedTable && (
                <div className="empty-state">
                    <span className="empty-icon">
                        <Icon name="inbox" size={22} />
                    </span>
                    <h3>Aucune donnée disponible</h3>
                    <p>La table sélectionnée ne contient pas de données d'analyse</p>
                </div>
            )}
        </div>
    );
}