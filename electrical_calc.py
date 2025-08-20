import math
from nbr_data import NBRData

class ElectricalCalculator:
    def __init__(self):
        self.nbr_data = NBRData()
    
    def calcular_dimensionamento(self, tipo_carga, potencia, quantidade, tensao, distancia, tipo_instalacao, agrupamento):
        """
        Calcula o dimensionamento completo do cabo seguindo NBR 5410
        """
        try:
            # Calcular potência total
            potencia_total = potencia * quantidade
            
            # Calcular corrente
            if tensao <= 127:
                # Monofásico
                corrente = potencia_total / tensao
                fases = 1
            elif tensao <= 220:
                # Monofásico ou bifásico
                corrente = potencia_total / tensao
                fases = 2 if potencia_total > 1000 else 1
            else:
                # Trifásico
                corrente = potencia_total / (tensao * math.sqrt(3))
                fases = 3
            
            # Aplicar fator de demanda baseado no tipo de carga
            fator_demanda = self._get_fator_demanda(tipo_carga, quantidade)
            corrente_projeto = corrente * fator_demanda
            
            # Determinar seção mínima por capacidade de corrente
            secao_corrente = self._calcular_secao_por_corrente(
                corrente_projeto, tipo_instalacao, agrupamento
            )
            
            # Determinar seção mínima por queda de tensão
            secao_queda = self._calcular_secao_por_queda_tensao(
                corrente_projeto, distancia, tensao, fases
            )
            
            # Seção mínima por norma
            secao_minima_norma = self._get_secao_minima_norma(tipo_carga)
            
            # Seção final (maior entre todas)
            secao_final = max(secao_corrente, secao_queda, secao_minima_norma)
            
            # Determinar proteção (disjuntor)
            corrente_disjuntor = self._calcular_protecao(corrente_projeto, secao_final)
            
            # Calcular queda de tensão real
            queda_tensao = self._calcular_queda_tensao_real(
                corrente_projeto, distancia, secao_final, tensao, fases
            )
            
            # Obter dados do cabo
            dados_cabo = self.nbr_data.get_cabo_dados(secao_final)
            
            # Preparar resultado
            resultado = {
                'potencia_total': potencia_total,
                'corrente': round(corrente, 2),
                'corrente_projeto': round(corrente_projeto, 2),
                'fator_demanda': fator_demanda,
                'secao_corrente': secao_corrente,
                'secao_queda': secao_queda,
                'secao_minima': secao_minima_norma,
                'secao_final': secao_final,
                'corrente_disjuntor': corrente_disjuntor,
                'queda_tensao': round(queda_tensao, 2),
                'queda_percentual': round((queda_tensao / tensao) * 100, 2),
                'cabo_dados': dados_cabo,
                'fases': fases,
                'tensao': tensao,
                'distancia': distancia,
                'tipo_instalacao': tipo_instalacao,
                'criterios': {
                    'corrente_ok': secao_final >= secao_corrente,
                    'queda_ok': (queda_tensao / tensao) * 100 <= 4,
                    'norma_ok': secao_final >= secao_minima_norma
                },
                'recomendacoes': self._gerar_recomendacoes(
                    tipo_carga, secao_final, corrente_disjuntor, queda_tensao, tensao
                )
            }
            
            return resultado
            
        except Exception as e:
            raise Exception(f"Erro no cálculo: {str(e)}")
    
    def _get_fator_demanda(self, tipo_carga, quantidade):
        """Determina fator de demanda baseado no tipo de carga"""
        fatores = {
            'iluminacao': 1.0,
            'tomadas': 0.8 if quantidade > 10 else 1.0,
            'chuveiro': 1.0,
            'ar-condicionado': 1.0,
            'forno': 1.0,
            'personalizado': 1.0
        }
        return fatores.get(tipo_carga, 1.0)
    
    def _calcular_secao_por_corrente(self, corrente, tipo_instalacao, agrupamento):
        """Calcula seção mínima baseada na capacidade de corrente"""
        # Obter fator de correção por agrupamento
        fator_agrupamento = self.nbr_data.get_fator_agrupamento(agrupamento)
        
        # Corrente corrigida
        corrente_corrigida = corrente / fator_agrupamento
        
        # Buscar seção adequada na tabela de capacidade
        secoes = self.nbr_data.get_capacidade_corrente(tipo_instalacao)
        
        for secao, capacidade in secoes.items():
            if capacidade >= corrente_corrigida:
                return secao
        
        # Se não encontrou, retorna a maior seção disponível
        return max(secoes.keys())
    
    def _calcular_secao_por_queda_tensao(self, corrente, distancia, tensao, fases):
        """Calcula seção mínima baseada na queda de tensão (máx 4%)"""
        queda_maxima = tensao * 0.04  # 4% da tensão
        
        # Resistividade do cobre (ohm.mm²/m)
        rho = 0.0175
        
        # Fator baseado no número de fases
        if fases == 1:
            fator = 2  # ida e volta
        elif fases == 2:
            fator = 2  # entre fases
        else:
            fator = math.sqrt(3)  # trifásico
        
        # Seção mínima pela fórmula: S = (rho * I * L * fator) / queda_maxima
        secao_calculada = (rho * corrente * distancia * fator) / queda_maxima
        
        # Arredondar para seção comercial superior
        secoes_comerciais = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240]
        
        for secao in secoes_comerciais:
            if secao >= secao_calculada:
                return secao
        
        return secoes_comerciais[-1]
    
    def _get_secao_minima_norma(self, tipo_carga):
        """Retorna seção mínima exigida pela norma para cada tipo de carga"""
        secoes_minimas = {
            'iluminacao': 1.5,
            'tomadas': 2.5,
            'chuveiro': 4.0,
            'ar-condicionado': 2.5,
            'forno': 4.0,
            'personalizado': 1.5
        }
        return secoes_minimas.get(tipo_carga, 1.5)
    
    def _calcular_protecao(self, corrente, secao):
        """Calcula corrente nominal do disjuntor"""
        # Disjuntores comerciais disponíveis
        correntes_comerciais = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125]
        
        # Capacidade máxima do cabo
        capacidade_cabo = self.nbr_data.get_capacidade_maxima_cabo(secao)
        
        # Escolher disjuntor: >= corrente de projeto e <= capacidade do cabo
        for corrente_disjuntor in correntes_comerciais:
            if corrente_disjuntor >= corrente and corrente_disjuntor <= capacidade_cabo:
                return corrente_disjuntor
        
        # Se não encontrou adequado, retorna o mais próximo
        return min(correntes_comerciais, key=lambda x: abs(x - corrente))
    
    def _calcular_queda_tensao_real(self, corrente, distancia, secao, tensao, fases):
        """Calcula a queda de tensão real com a seção escolhida"""
        rho = 0.0175  # Resistividade do cobre
        
        if fases == 1:
            fator = 2
        elif fases == 2:
            fator = 2
        else:
            fator = math.sqrt(3)
        
        queda = (rho * corrente * distancia * fator) / secao
        return queda
    
    def _gerar_recomendacoes(self, tipo_carga, secao, corrente_disjuntor, queda_tensao, tensao):
        """Gera recomendações técnicas"""
        recomendacoes = []
        
        # Recomendações por tipo de carga
        if tipo_carga == 'chuveiro':
            recomendacoes.append("Use DR de 30mA para proteção diferencial")
            recomendacoes.append("Instale aterramento adequado")
        
        if tipo_carga == 'ar-condicionado':
            recomendacoes.append("Considere partida suave para reduzir pico de corrente")
        
        # Recomendações por seção
        if secao >= 10:
            recomendacoes.append("Use conectores apropriados para seções maiores")
        
        # Recomendações por queda de tensão
        percentual_queda = (queda_tensao / tensao) * 100
        if percentual_queda > 2:
            recomendacoes.append("Queda de tensão elevada - considere seção maior se possível")
        
        if not recomendacoes:
            recomendacoes.append("Instalação dentro dos padrões NBR 5410")
        
        return recomendacoes
    
    def get_installation_methods(self):
        """Retorna métodos de instalação disponíveis"""
        return self.nbr_data.get_metodos_instalacao()
