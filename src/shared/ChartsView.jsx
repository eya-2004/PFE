import React from 'react';
import {
    PieChart, Pie, Cell, Tooltip,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    ResponsiveContainer
} from 'recharts';

// Tooltip personnalisé pour le BarChart
function CustomBarTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
        <div className="custom-tooltip">
            <p className="tooltip-label">{d.name}</p>
            <p className="tooltip-rule">Règle : {d.rule}</p>
            <div className="tooltip-values">
                <span className="tooltip-incorrect">Incohérences : {payload[0].value.toFixed(2)}%</span>
                <span className="tooltip-correct">Conformes : {d.correctValue.toFixed(2)}%</span>
            </div>
        </div>
    );
}

export default function ChartsView({ tableData, stats }) {
    const donutData = [
        { name: 'Incohérences', value: stats.incorrect || 0, color: '#DC2626' },
        { name: 'Conforme',     value: stats.correct   || 0, color: '#059669' },
    ];

    const barData = [...tableData]
        .sort((a, b) => b.percentageInconsistency - a.percentageInconsistency)
        .slice(0, 8)
        .map(item => ({
            name:         item.columnName,
            value:        item.percentageInconsistency,
            correctValue: item.percentageCorrectData,
            rule:         item.rule,
        }));

    return (
        <div className="charts-view">
            <div className="charts-grid">
                {/* ── Donut ── */}
                <div className="chart-container">
                    <div className="chart-header">
                        <h3 className="chart-title">
                            <span className="title-dot" />
                            Répartition globale
                        </h3>
                        <div className="chart-legend">
                            {donutData.map((item, i) => (
                                <div key={i} className="legend-item">
                                    <span className="legend-color" style={{ backgroundColor: item.color }} />
                                    <span className="legend-label">{item.name}</span>
                                    <span className="legend-value">{item.value.toFixed(2)}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={donutData}
                                    cx="50%" cy="50%"
                                    dataKey="value"
                                    innerRadius={80} outerRadius={120}
                                    paddingAngle={2}
                                    startAngle={90} endAngle={-270}
                                >
                                    {donutData.map((entry, i) => (
                                        <Cell key={i} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={v => `${v.toFixed(2)}%`}
                                    contentStyle={{
                                        backgroundColor: '#1F2937', color: '#F9FAFB',
                                        border: 'none', borderRadius: '8px',
                                        padding: '8px 12px', fontSize: '12px'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── Bar chart ── */}
                <div className="chart-container">
                    <div className="chart-header">
                        <h3 className="chart-title">
                            <span className="title-dot" />
                            Incohérences par colonne
                        </h3>
                        <span className="chart-note">Trié par taux d'incohérence</span>
                    </div>
                    <div className="chart-body">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart
                                data={barData}
                                layout="horizontal"
                                margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis
                                    dataKey="name"
                                    angle={-45} textAnchor="end"
                                    height={80} interval={0}
                                    tick={{ fontSize: 11, fill: '#4B5563' }}
                                />
                                <YAxis
                                    domain={[0, 100]}
                                    tickFormatter={v => `${v}%`}
                                    tick={{ fontSize: 11, fill: '#4B5563' }}
                                />
                                <Tooltip content={<CustomBarTooltip />} />
                                <Bar
                                    dataKey="value"
                                    radius={[4, 4, 0, 0]}
                                    barSize={40}
                                    label={{
                                        position: 'top',
                                        formatter: v => `${v.toFixed(1)}%`,
                                        fill: '#1F2937', fontSize: 11, fontWeight: 600, offset: 5
                                    }}
                                >
                                    {barData.map((entry, i) => (
                                        <Cell
                                            key={i}
                                            fill={`rgba(220,38,38,${0.6 + entry.value / 200})`}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}