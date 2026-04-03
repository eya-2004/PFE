import React from 'react';
import Icon from './Icon';

function KpiCard({ icon, label, value, trend, trendClass }) {
    return (
        <div className="kpi-card">
            <div className="kpi-icon">{icon}</div>
            <div className="kpi-content">
                <span className="kpi-label">{label}</span>
                <span className="kpi-value">{value}</span>
                <span className={`kpi-trend ${trendClass || ''}`}>{trend}</span>
            </div>
        </div>
    );
}

export default function KpiGrid({ 
    stats = { correct: 0, incorrect: 0 }, 
    tableData = [], 
    maxInconsistency = null, 
    selectedTable = '', 
    violationCounts = {} 
}) {
    
    // --- DÉBOGAGE ---
    console.log("KpiGrid - selectedTable:", selectedTable);
    console.log("KpiGrid - violationCounts:", violationCounts);
    // --- FIN DÉBOGAGE ---

    const correctTrend = stats.correct > 80 ? '✓ Bon' : stats.correct > 50 ? '⚠ Moyen' : '✕ Critique';
    const incorrectTrend = stats.incorrect < 20 ? '✓ Acceptable' : stats.incorrect < 50 ? '⚠ Attention' : '✕ Critique';
    
    // LOGIQUE ULTRA-DÉFENSIVE pour le nombre de violations
    let currentTableViolations = 0;
    if (selectedTable && violationCounts && typeof violationCounts === 'object') {
        const count = violationCounts[selectedTable];
        // S'assurer que la valeur est un nombre, sinon utiliser 0
        currentTableViolations = (typeof count === 'number' && !isNaN(count)) ? count : 0;
    }

    return (
        <div className="kpi-grid">
            <KpiCard
                icon={<Icon name="trend" size={20} />}
                label="Taux de conformité"
                value={`${stats.correct.toFixed(2)}%`}
                trend={correctTrend}
            />
            <KpiCard
                icon={<Icon name="warning" size={20} />}
                label="Taux d'incohérence"
                value={`${stats.incorrect.toFixed(2)}%`}
                trend={incorrectTrend}
            />
            <KpiCard
                icon={<Icon name="chart" size={20} />}
                label="Colonnes analysées"
                value={tableData.length}
                trend="règles appliquées"
            />
            <KpiCard
                icon={<Icon name="report" size={20} />}
                label="Violations totales"
                value={currentTableViolations.toLocaleString()}
                trend="sur cette table"
            />
            {maxInconsistency && (
                <KpiCard
                    icon={<Icon name="target" size={20} />}
                    label="Point critique"
                    value={maxInconsistency.columnName}
                    trend={`${maxInconsistency.percentageInconsistency.toFixed(2)}% incohérent`}
                />
            )}
        </div>
    );
}