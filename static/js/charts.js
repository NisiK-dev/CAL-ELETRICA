// EletriCalc BR - Charts JavaScript

function initializeCharts() {
    // Initialize empty chart
    const ctx = document.getElementById('graficoSecoes');
    if (ctx) {
        currentChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Por Corrente', 'Por Queda de Tensão', 'Mínimo NBR', 'Seção Final'],
                datasets: [{
                    label: 'Seção do Cabo (mm²)',
                    data: [0, 0, 0, 0],
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.6)',
                        'rgba(16, 185, 129, 0.6)',
                        'rgba(245, 158, 11, 0.6)',
                        'rgba(239, 68, 68, 0.6)'
                    ],
                    borderColor: [
                        'rgb(59, 130, 246)',
                        'rgb(16, 185, 129)',
                        'rgb(245, 158, 11)',
                        'rgb(239, 68, 68)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Comparação de Critérios de Dimensionamento'
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Seção (mm²)'
                        }
                    }
                }
            }
        });
    }
}

function updateChart(result) {
    if (currentChart && result) {
        currentChart.data.datasets[0].data = [
            result.secao_corrente,
            result.secao_queda,
            result.secao_minima,
            result.secao_final
        ];
        currentChart.update();
    }
}

// Load distribution chart
function createLoadDistributionChart(loads) {
    const ctx = document.getElementById('graficoCargas');
    if (!ctx) return;
    
    const labels = loads.map(load => load.nome);
    const data = loads.map(load => load.total);
    const colors = [
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(139, 92, 246, 0.8)',
        'rgba(236, 72, 153, 0.8)'
    ];
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Distribuição de Cargas'
                },
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Current vs capacity chart
function createCurrentCapacityChart(current, capacity, installationType) {
    const ctx = document.getElementById('graficoCorrente');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Corrente de Projeto', 'Capacidade do Cabo'],
            datasets: [{
                label: 'Amperes (A)',
                data: [current, capacity],
                backgroundColor: [
                    current > capacity ? 'rgba(239, 68, 68, 0.8)' : 'rgba(16, 185, 129, 0.8)',
                    'rgba(59, 130, 246, 0.8)'
                ],
                borderColor: [
                    current > capacity ? 'rgb(239, 68, 68)' : 'rgb(16, 185, 129)',
                    'rgb(59, 130, 246)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Corrente vs Capacidade (${installationType})`
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Corrente (A)'
                    }
                }
            }
        }
    });
}

// Voltage drop chart
function createVoltageDropChart(distance, voltageDrop, voltage) {
    const ctx = document.getElementById('graficoQueda');
    if (!ctx) return;
    
    const distances = [];
    const drops = [];
    
    // Generate curve data
    for (let d = 0; d <= distance * 1.5; d += distance * 0.1) {
        distances.push(d);
        drops.push((voltageDrop / distance) * d);
    }
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: distances.map(d => d.toFixed(0)),
            datasets: [{
                label: 'Queda de Tensão (V)',
                data: drops,
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true
            }, {
                label: 'Limite 4%',
                data: distances.map(() => voltage * 0.04),
                borderColor: 'rgb(239, 68, 68)',
                borderDash: [5, 5],
                borderWidth: 2,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Queda de Tensão por Distância'
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Distância (m)'
                    }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Queda de Tensão (V)'
                    }
                }
            }
        }
    });
}

// Power factor chart
function createPowerFactorChart(apparentPower, activePower) {
    const ctx = document.getElementById('graficoPF');
    if (!ctx) return;
    
    const reactivePower = Math.sqrt(Math.pow(apparentPower, 2) - Math.pow(activePower, 2));
    const powerFactor = activePower / apparentPower;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Potência Ativa', 'Potência Reativa'],
            datasets: [{
                data: [activePower, reactivePower],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Fator de Potência: ${powerFactor.toFixed(2)}`
                },
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Installation method comparison chart
function createInstallationComparisonChart(currentCapacities) {
    const ctx = document.getElementById('graficoInstalacao');
    if (!ctx) return;
    
    const methods = Object.keys(currentCapacities);
    const capacities = Object.values(currentCapacities);
    
    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: methods,
            datasets: [{
                label: 'Capacidade de Corrente (A)',
                data: capacities,
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Comparação de Métodos de Instalação'
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Capacidade (A)'
                    }
                }
            }
        }
    });
}

// Economic analysis chart
function createEconomicChart(sections, costs) {
    const ctx = document.getElementById('graficoEconomico');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: sections,
            datasets: [{
                label: 'Custo do Cabo (R$/m)',
                data: costs.cabo,
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                yAxisID: 'y'
            }, {
                label: 'Custo Total (R$)',
                data: costs.total,
                borderColor: 'rgb(239, 68, 68)',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderWidth: 2,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Análise Econômica por Seção'
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Seção (mm²)'
                    }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Custo/metro (R$)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Custo Total (R$)'
                    },
                    grid: {
                        drawOnChartArea: false,
                    }
                }
            }
        }
    });
}
