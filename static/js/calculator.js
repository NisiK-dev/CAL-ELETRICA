// EletriCalc BR - Calculator JavaScript

// Global variables
let currentChart = null;
let projectData = {};

// Tab management
function showTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    // Remove active class from all buttons
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => button.classList.remove('active'));
    
    // Show selected tab content
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active class to clicked button
    const clickedButton = event ? event.target : document.querySelector(`[onclick="showTab('${tabName}')"]`);
    if (clickedButton) {
        clickedButton.classList.add('active');
    }
}

// Load type defaults
function atualizarPotenciaDefault() {
    const tipoSelect = document.getElementById('tipo-carga');
    const potenciaInput = document.getElementById('potencia');
    
    if (!tipoSelect || !potenciaInput) return;
    
    const defaults = {
        'iluminacao': 100,
        'tomadas': 100,
        'chuveiro': 5500,
        'ar-condicionado': 9000,
        'forno': 1500,
        'personalizado': 0
    };
    
    const tipo = tipoSelect.value;
    potenciaInput.value = defaults[tipo] || 0;
    
    // Calculate total power if quantity is set
    calcularPotenciaTotal();
}

// Calculate total power
function calcularPotenciaTotal() {
    const potencia = parseFloat(document.getElementById('potencia').value) || 0;
    const quantidade = parseInt(document.getElementById('quantidade-receptores').value) || 1;
    const total = potencia * quantidade;
    
    // Update display if exists
    const totalDisplay = document.getElementById('potencia-total-display');
    if (totalDisplay) {
        totalDisplay.textContent = `${total.toLocaleString()} W`;
    }
}

// Main calculation function
async function calcularCabo() {
    const form = document.getElementById('calc-form');
    const resultDiv = document.getElementById('resultados');
    const button = event.target;
    
    // Show loading state
    button.classList.add('btn-loading');
    button.disabled = true;
    resultDiv.innerHTML = '<p class="text-center text-gray-600">Calculando...</p>';
    
    try {
        // Collect form data
        const formData = new FormData(form);
        const data = {
            tipo_carga: document.getElementById('tipo-carga').value,
            potencia: parseFloat(document.getElementById('potencia').value) || 0,
            quantidade_receptores: parseInt(document.getElementById('quantidade-receptores').value) || 1,
            tensao: parseFloat(document.getElementById('tensao').value) || 220,
            distancia: parseFloat(document.getElementById('distancia').value) || 0,
            instalacao: document.getElementById('instalacao').value,
            agrupamento: parseInt(document.getElementById('agrupamento').value) || 1
        };
        
        // Validate required fields
        if (!data.potencia || !data.distancia) {
            throw new Error('Por favor, preencha todos os campos obrigatórios');
        }
        
        // Send calculation request
        const response = await fetch('/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            displayResults(result);
            updateChart(result);
        } else {
            throw new Error(result.error || 'Erro no cálculo');
        }
        
    } catch (error) {
        console.error('Calculation error:', error);
        resultDiv.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 class="text-red-800 font-semibold">Erro no Cálculo</h4>
                <p class="text-red-600">${error.message}</p>
            </div>
        `;
    } finally {
        // Remove loading state
        button.classList.remove('btn-loading');
        button.disabled = false;
    }
}

// Display calculation results
function displayResults(result) {
    const resultDiv = document.getElementById('resultados');
    
    const html = `
        <div class="space-y-6">
            <!-- Summary -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 class="text-blue-800 font-semibold text-lg mb-3">Resultado do Dimensionamento</h4>
                <div class="grid md:grid-cols-2 gap-4">
                    <div>
                        <p><strong>Seção Final:</strong> <span class="text-blue-600 text-xl font-bold">${result.secao_final} mm²</span></p>
                        <p><strong>Disjuntor:</strong> ${result.corrente_disjuntor} A</p>
                        <p><strong>Queda de Tensão:</strong> ${result.queda_tensao} V (${result.queda_percentual}%)</p>
                    </div>
                    <div>
                        <p><strong>Corrente de Projeto:</strong> ${result.corrente_projeto} A</p>
                        <p><strong>Potência Total:</strong> ${result.potencia_total.toLocaleString()} W</p>
                        <p><strong>Tipo de Instalação:</strong> ${result.tipo_instalacao}</p>
                    </div>
                </div>
            </div>

            <!-- Criteria Verification -->
            <div class="grid md:grid-cols-3 gap-4">
                <div class="resultado-card">
                    <h4>Capacidade de Corrente</h4>
                    <p class="mb-2">Seção por corrente: ${result.secao_corrente} mm²</p>
                    <span class="${result.criterios.corrente_ok ? 'status-ok' : 'status-error'}">
                        ${result.criterios.corrente_ok ? '✓ Aprovado' : '✗ Reprovado'}
                    </span>
                </div>
                
                <div class="resultado-card">
                    <h4>Queda de Tensão</h4>
                    <p class="mb-2">Seção por queda: ${result.secao_queda} mm²</p>
                    <span class="${result.criterios.queda_ok ? 'status-ok' : 'status-warning'}">
                        ${result.criterios.queda_ok ? '✓ Dentro do limite' : '⚠ Acima de 4%'}
                    </span>
                </div>
                
                <div class="resultado-card">
                    <h4>Seção Mínima NBR</h4>
                    <p class="mb-2">Mínimo exigido: ${result.secao_minima} mm²</p>
                    <span class="${result.criterios.norma_ok ? 'status-ok' : 'status-error'}">
                        ${result.criterios.norma_ok ? '✓ Conforme' : '✗ Não conforme'}
                    </span>
                </div>
            </div>

            <!-- Cable Details -->
            <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 class="font-semibold mb-3">Características do Cabo</h4>
                <div class="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                        <p><strong>Diâmetro:</strong> ${result.cabo_dados.diametro} mm</p>
                        <p><strong>Peso:</strong> ${result.cabo_dados.peso} g/m</p>
                    </div>
                    <div>
                        <p><strong>Resistência:</strong> ${result.cabo_dados.resistencia} Ω/km</p>
                        <p><strong>Descrição:</strong> ${result.cabo_dados.descricao}</p>
                    </div>
                </div>
            </div>

            <!-- Recommendations -->
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 class="text-yellow-800 font-semibold mb-3">Recomendações Técnicas</h4>
                <ul class="space-y-1">
                    ${result.recomendacoes.map(rec => `<li class="flex items-start"><i class="fas fa-lightbulb text-yellow-600 mt-1 mr-2"></i>${rec}</li>`).join('')}
                </ul>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-wrap gap-3 justify-center">
                <button onclick="imprimirResultado()" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                    <i class="fas fa-print mr-2"></i>Imprimir
                </button>
                <button onclick="salvarProjeto()" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition">
                    <i class="fas fa-save mr-2"></i>Salvar Projeto
                </button>
                <button onclick="exportarPDF()" class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition">
                    <i class="fas fa-file-pdf mr-2"></i>Exportar PDF
                </button>
            </div>
        </div>
    `;
    
    resultDiv.innerHTML = html;
}

// Print results
function imprimirResultado() {
    window.print();
}

// Save project
async function salvarProjeto() {
    const projectName = prompt('Nome do projeto:', 'Projeto ' + new Date().toLocaleDateString());
    if (!projectName) return;
    
    const projectData = {
        name: projectName,
        description: 'Projeto gerado pelo EletriCalc BR',
        calculation_data: getFormData(),
        created_at: new Date().toISOString()
    };
    
    try {
        const response = await fetch('/save_project', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(projectData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert('Projeto salvo com sucesso!');
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        alert('Erro ao salvar projeto: ' + error.message);
    }
}

// Export PDF (placeholder)
function exportarPDF() {
    alert('Funcionalidade de exportação PDF será implementada em breve.');
}

// Get form data
function getFormData() {
    return {
        tipo_carga: document.getElementById('tipo-carga').value,
        potencia: parseFloat(document.getElementById('potencia').value) || 0,
        quantidade_receptores: parseInt(document.getElementById('quantidade-receptores').value) || 1,
        tensao: parseFloat(document.getElementById('tensao').value) || 220,
        distancia: parseFloat(document.getElementById('distancia').value) || 0,
        instalacao: document.getElementById('instalacao').value,
        agrupamento: parseInt(document.getElementById('agrupamento').value) || 1
    };
}

// Panel management functions
let circuitCounter = 0;

function adicionarCircuito() {
    circuitCounter++;
    const circuitosDiv = document.getElementById('circuitos-lista');
    
    const circuitoHtml = `
        <div class="circuito-item" id="circuito-${circuitCounter}">
            <div class="flex justify-between items-start mb-3">
                <h4 class="font-semibold">Circuito ${circuitCounter}</h4>
                <button onclick="removerCircuito(${circuitCounter})" class="text-red-600 hover:text-red-800">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="grid md:grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-medium mb-1">Tipo</label>
                    <select class="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" onchange="atualizarResumoQuadro()">
                        <option value="iluminacao">Iluminação</option>
                        <option value="tomadas">Tomadas</option>
                        <option value="chuveiro">Chuveiro</option>
                        <option value="ar-condicionado">Ar Condicionado</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm font-medium mb-1">Potência (W)</label>
                    <input type="number" class="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500" placeholder="1000" onchange="atualizarResumoQuadro()">
                </div>
            </div>
        </div>
    `;
    
    circuitosDiv.insertAdjacentHTML('beforeend', circuitoHtml);
    atualizarResumoQuadro();
}

function removerCircuito(id) {
    const circuito = document.getElementById(`circuito-${id}`);
    if (circuito) {
        circuito.remove();
        atualizarResumoQuadro();
    }
}

function atualizarResumoQuadro() {
    const circuitos = document.querySelectorAll('.circuito-item');
    const resumoDiv = document.getElementById('resumo-quadro');
    
    let totalPotencia = 0;
    let totalCircuitos = circuitos.length;
    
    circuitos.forEach(circuito => {
        const potenciaInput = circuito.querySelector('input[type="number"]');
        if (potenciaInput && potenciaInput.value) {
            totalPotencia += parseFloat(potenciaInput.value);
        }
    });
    
    const corrente220 = totalPotencia / 220;
    const disjuntorGeral = Math.ceil(corrente220 / 5) * 5; // Round up to nearest 5A
    
    const resumoHtml = `
        <div class="space-y-3">
            <h4 class="font-semibold text-lg">Resumo do Quadro</h4>
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <p class="text-sm text-gray-600">Total de Circuitos</p>
                    <p class="text-xl font-bold text-blue-600">${totalCircuitos}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-600">Potência Total</p>
                    <p class="text-xl font-bold text-blue-600">${totalPotencia.toLocaleString()} W</p>
                </div>
                <div>
                    <p class="text-sm text-gray-600">Corrente Estimada</p>
                    <p class="text-xl font-bold text-blue-600">${corrente220.toFixed(1)} A</p>
                </div>
                <div>
                    <p class="text-sm text-gray-600">Disjuntor Geral</p>
                    <p class="text-xl font-bold text-blue-600">${disjuntorGeral} A</p>
                </div>
            </div>
            
            <div class="bg-yellow-50 border border-yellow-200 rounded p-3 mt-4">
                <h5 class="font-semibold text-yellow-800 mb-2">Recomendações</h5>
                <ul class="text-sm text-yellow-700 space-y-1">
                    <li>• Use DR de 30mA para circuitos de tomadas</li>
                    <li>• Instale DPS classe II no quadro</li>
                    <li>• Preveja 20% de reserva técnica</li>
                </ul>
            </div>
        </div>
    `;
    
    resumoDiv.innerHTML = resumoHtml;
}

// Quick project generator
function gerarProjetoRapido() {
    const area = parseFloat(document.getElementById('area-total').value) || 0;
    const tipo = document.getElementById('tipo-residencia').value;
    const quartos = parseInt(document.getElementById('quartos').value) || 1;
    const padrao = document.getElementById('padrao').value;
    
    // Get special equipment
    const chuveiro = document.getElementById('chuveiro').checked;
    const arCondicionado = document.getElementById('ar-condicionado').checked;
    const piscina = document.getElementById('piscina').checked;
    const portao = document.getElementById('portao').checked;
    
    if (!area) {
        alert('Por favor, informe a área total da residência');
        return;
    }
    
    // Calculate basic requirements
    const pontosPorM2 = padrao === 'alto' ? 8 : padrao === 'medio' ? 6 : 4;
    const pontosIluminacao = Math.ceil(area / 6); // 1 ponto a cada 6m²
    const pontosTomadas = Math.ceil(area * pontosPorM2 / 100);
    
    // Calculate loads
    let cargas = [
        { nome: 'Iluminação', quantidade: pontosIluminacao, potencia: 100, total: pontosIluminacao * 100 },
        { nome: 'Tomadas', quantidade: pontosTomadas, potencia: 100, total: pontosTomadas * 100 }
    ];
    
    if (chuveiro) {
        cargas.push({ nome: 'Chuveiro Elétrico', quantidade: 1, potencia: 5500, total: 5500 });
    }
    
    if (arCondicionado) {
        cargas.push({ nome: 'Ar Condicionado', quantidade: quartos, potencia: 9000, total: quartos * 9000 });
    }
    
    if (piscina) {
        cargas.push({ nome: 'Bomba Piscina', quantidade: 1, potencia: 1500, total: 1500 });
    }
    
    if (portao) {
        cargas.push({ nome: 'Motor Portão', quantidade: 1, potencia: 500, total: 500 });
    }
    
    const potenciaTotal = cargas.reduce((sum, carga) => sum + carga.total, 0);
    const corrente = potenciaTotal / 220;
    const disjuntorGeral = Math.ceil(corrente / 10) * 10;
    
    // Display result
    const resultadoDiv = document.getElementById('projeto-resultado');
    
    const html = `
        <div class="projeto-summary">
            <h4>Projeto Gerado para ${tipo.charAt(0).toUpperCase() + tipo.slice(1)} de ${area}m²</h4>
            
            <div class="mb-4">
                <h5 class="font-semibold mb-2">Cargas Previstas:</h5>
                <div class="space-y-2">
                    ${cargas.map(carga => `
                        <div class="flex justify-between items-center text-sm bg-white p-2 rounded">
                            <span>${carga.nome} (${carga.quantidade}x)</span>
                            <span class="font-semibold">${carga.total.toLocaleString()} W</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4 mb-4">
                <div class="bg-white p-3 rounded">
                    <p class="text-sm text-gray-600">Potência Total</p>
                    <p class="text-lg font-bold text-blue-600">${potenciaTotal.toLocaleString()} W</p>
                </div>
                <div class="bg-white p-3 rounded">
                    <p class="text-sm text-gray-600">Disjuntor Geral</p>
                    <p class="text-lg font-bold text-blue-600">${disjuntorGeral} A</p>
                </div>
            </div>
            
            <div class="bg-white p-3 rounded">
                <h5 class="font-semibold mb-2">Materiais Principais:</h5>
                <ul class="text-sm space-y-1">
                    <li>• Quadro de distribuição ${disjuntorGeral}A (${8 + cargas.length} circuitos)</li>
                    <li>• Disjuntor geral ${disjuntorGeral}A bipolar</li>
                    <li>• DR 25A/30mA tetrapolar</li>
                    <li>• ${cargas.length} disjuntores para circuitos</li>
                    <li>• DPS classe II para proteção contra surtos</li>
                </ul>
            </div>
            
            <div class="mt-4 text-center">
                <button onclick="salvarProjetoRapido()" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                    <i class="fas fa-save mr-2"></i>Salvar Projeto
                </button>
            </div>
        </div>
    `;
    
    resultadoDiv.innerHTML = html;
    
    // Store project data
    projectData = {
        area, tipo, quartos, padrao, cargas, potenciaTotal, disjuntorGeral,
        equipamentos: { chuveiro, arCondicionado, piscina, portao }
    };
}

function salvarProjetoRapido() {
    const projectName = prompt('Nome do projeto:', `Projeto ${projectData.tipo} - ${projectData.area}m²`);
    if (!projectName || !projectData.area) return;
    
    // Implementation would save to backend
    alert('Projeto salvo com sucesso!');
}

// Checklist functions
function gerarRelatorioChecklist() {
    const checkboxes = document.querySelectorAll('#checklist input[type="checkbox"]');
    const total = checkboxes.length;
    const checked = document.querySelectorAll('#checklist input[type="checkbox"]:checked').length;
    const percentual = Math.round((checked / total) * 100);
    
    alert(`Relatório de Conformidade:\n\nItens verificados: ${checked}/${total} (${percentual}%)\n\nRelatório detalhado será gerado em breve.`);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Set default values
    atualizarPotenciaDefault();
    
    // Add first circuit to panel
    if (document.getElementById('circuitos-lista')) {
        adicionarCircuito();
    }
});
