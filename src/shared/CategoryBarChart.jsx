import React, { useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Cell, ReferenceLine, ResponsiveContainer, LabelList
} from 'recharts';

/* ── Couleur selon taux ── */
function getBarColor(value) {
    if (value < 20) return '#059669';
    if (value < 50) return '#d97706';
    return '#dc2626';
}

/* ── Tooltip personnalisé ── */
function CustomTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
        <div className="custom-tooltip">
            <p className="tooltip-label">{d.category}</p>
            <div className="tooltip-values">
                <span className="tooltip-incorrect">
                    Incohérence moy. : {d.inconsistency.toFixed(2)}%
                </span>
                <span className="tooltip-correct">
                    Conformité moy.  : {d.correct.toFixed(2)}%
                </span>
                <span style={{ color: '#94a3b8', fontSize: 11 }}>
                    {d.count} colonne{d.count > 1 ? 's' : ''} analysée{d.count > 1 ? 's' : ''}
                </span>
            </div>
        </div>
    );
}

export default function CategoryBarChart({ tableData }) {
    const barData = useMemo(() => {
        if (!tableData || tableData.length === 0) return [];

        const groups = {};
        tableData.forEach(item => {
            const cat = (item.errorCategory && item.errorCategory.trim())
                ? item.errorCategory
                : '(Sans catégorie)';
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(item);
        });

        return Object.entries(groups)
            .map(([category, items]) => ({
                category,
                inconsistency: items.reduce((s, i) => s + (i.percentageInconsistency || 0), 0) / items.length,
                correct:       items.reduce((s, i) => s + (i.percentageCorrectData   || 0), 0) / items.length,
                count:         items.length,
            }))
            .sort((a, b) => b.inconsistency - a.inconsistency);
    }, [tableData]);

    if (!barData.length) return null;

    return (
        <div className="charts-view" style={{ marginTop: 24 }}>
            <div className="chart-container">
                <div className="chart-header">
                    <h3 className="chart-title">
                        <span className="title-dot" />
                        Taux d'incohérence par catégorie d'erreur
                    </h3>
                    <span className="chart-note">Trié par criticité décroissante</span>
                </div>

                <div className="chart-body" style={{ height: 400 }}>
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}> {/* CORRECTION : Ajout de minWidth={0} */}
                        <BarChart
                            data={barData}
                            layout="horizontal"
                            margin={{ top: 20, right: 30, left: 40, bottom: 60 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            
                            <XAxis 
                                dataKey="category" 
                                tick={{ fontSize: 12, fill: '#475569', angle: -45, textAnchor: 'end' }}
                                height={80}
                                interval={0}
                            />
                            
                            <YAxis 
                                tickFormatter={v => `${v}%`}
                                domain={[0, 100]}
                                tick={{ fontSize: 11, fill: '#475569' }}
                            />
                            
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(15,23,42,0.04)' }} />
                            
                            <ReferenceLine y={20} stroke="#059669" strokeDasharray="4 3" strokeWidth={1} 
                                label={{ value: '20%', position: 'right', fontSize: 10, fill: '#059669' }} />
                            
                            <ReferenceLine y={50} stroke="#d97706" strokeDasharray="4 3" strokeWidth={1}
                                label={{ value: '50%', position: 'right', fontSize: 10, fill: '#d97706' }} />
                            
                            <Bar dataKey="inconsistency" radius={[6, 6, 0, 0]} barSize={40}>
                                {barData.map((entry, i) => (
                                    <Cell key={i} fill={getBarColor(entry.inconsistency)} fillOpacity={0.85} />
                                ))}
                                <LabelList 
                                    dataKey="inconsistency" 
                                    position="top" 
                                    formatter={v => `${v.toFixed(1)}%`}
                                    style={{ fontSize: 11, fontWeight: 700, fill: '#0f172a' }}
                                />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Légende */}
                <div style={{ display: 'flex', gap: 20, padding: '10px 18px 16px', flexWrap: 'wrap' }}>
                    {[
                        { color: '#059669', label: 'Conforme < 20%' },
                        { color: '#d97706', label: 'Attention 20–50%' },
                        { color: '#dc2626', label: 'Critique > 50%' },
                    ].map(({ color, label }) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, display: 'inline-block' }} />
                            <span style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>{label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}