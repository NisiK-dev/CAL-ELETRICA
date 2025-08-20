class NBRData:
    """Dados da NBR 5410 para cálculos elétricos"""
    
    def __init__(self):
        # Capacidade de corrente por método de instalação (A)
        self.capacidade_corrente = {
            'A1': {  # Condutor isolado em eletroduto embutido
                1.5: 15.5, 2.5: 21, 4: 28, 6: 36, 10: 50, 16: 68, 25: 89, 35: 110, 50: 134, 70: 171, 95: 207, 120: 239, 150: 272, 185: 310, 240: 364
            },
            'A2': {  # Cabo multipolar em eletroduto embutido
                1.5: 13.5, 2.5: 18, 4: 24, 6: 31, 10: 42, 16: 56, 25: 73, 35: 89, 50: 108, 70: 136, 95: 164, 120: 188, 150: 213, 185: 240, 240: 278
            },
            'B1': {  # Condutor isolado em eletroduto aparente
                1.5: 17.5, 2.5: 24, 4: 32, 6: 41, 10: 57, 16: 76, 25: 101, 35: 125, 50: 151, 70: 192, 95: 232, 120: 269, 150: 309, 185: 353, 240: 415
            },
            'B2': {  # Cabo multipolar em eletroduto aparente
                1.5: 15, 2.5: 20, 4: 27, 6: 34, 10: 46, 16: 61, 25: 80, 35: 99, 50: 119, 70: 151, 95: 182, 120: 210, 150: 240, 185: 273, 240: 318
            },
            'C': {   # Cabos em bandeja não perfurada
                1.5: 14, 2.5: 19, 4: 25, 6: 32, 10: 43, 16: 57, 25: 75, 35: 92, 50: 110, 70: 140, 95: 169, 120: 196, 150: 223, 185: 252, 240: 292
            },
            'D': {   # Cabos em bandeja perfurada
                1.5: 16, 2.5: 22, 4: 29, 6: 37, 10: 50, 16: 66, 25: 87, 35: 107, 50: 129, 70: 164, 95: 198, 120: 230, 150: 263, 185: 298, 240: 346
            },
            'E': {   # Cabos ao ar livre
                1.5: 18, 2.5: 25, 4: 33, 6: 42, 10: 58, 16: 77, 25: 103, 35: 127, 50: 153, 70: 195, 95: 237, 120: 275, 150: 315, 185: 362, 240: 424
            },
            'F': {   # Cabos enterrados
                1.5: 19, 2.5: 26, 4: 35, 6: 45, 10: 61, 16: 81, 25: 106, 35: 131, 50: 158, 70: 200, 95: 242, 120: 281, 150: 321, 185: 367, 240: 430
            }
        }
        
        # Fatores de correção para agrupamento
        self.fatores_agrupamento = {
            1: 1.00, 2: 0.80, 3: 0.70, 4: 0.65, 5: 0.60, 6: 0.57, 9: 0.52, 12: 0.48, 16: 0.45, 20: 0.43
        }
        
        # Dados dos cabos
        self.dados_cabos = {
            1.5: {'diametro': 1.38, 'peso': 14, 'resistencia': 12.1, 'descricao': '1,5 mm²'},
            2.5: {'diametro': 1.78, 'peso': 24, 'resistencia': 7.41, 'descricao': '2,5 mm²'},
            4: {'diametro': 2.25, 'peso': 38, 'resistencia': 4.61, 'descricao': '4 mm²'},
            6: {'diametro': 2.76, 'peso': 57, 'resistencia': 3.08, 'descricao': '6 mm²'},
            10: {'diametro': 3.57, 'peso': 95, 'resistencia': 1.83, 'descricao': '10 mm²'},
            16: {'diametro': 4.51, 'peso': 152, 'resistencia': 1.15, 'descricao': '16 mm²'},
            25: {'diametro': 5.64, 'peso': 238, 'resistencia': 0.727, 'descricao': '25 mm²'},
            35: {'diametro': 6.68, 'peso': 333, 'resistencia': 0.524, 'descricao': '35 mm²'},
            50: {'diametro': 7.98, 'peso': 476, 'resistencia': 0.387, 'descricao': '50 mm²'},
            70: {'diametro': 9.44, 'peso': 666, 'resistencia': 0.268, 'descricao': '70 mm²'},
            95: {'diametro': 11.01, 'peso': 904, 'resistencia': 0.193, 'descricao': '95 mm²'},
            120: {'diametro': 12.37, 'peso': 1142, 'resistencia': 0.153, 'descricao': '120 mm²'},
            150: {'diametro': 13.82, 'peso': 1428, 'resistencia': 0.124, 'descricao': '150 mm²'},
            185: {'diametro': 15.36, 'peso': 1761, 'resistencia': 0.0991, 'descricao': '185 mm²'},
            240: {'diametro': 17.48, 'peso': 2284, 'resistencia': 0.0754, 'descricao': '240 mm²'}
        }
        
        # Métodos de instalação
        self.metodos_instalacao = {
            'A1': 'Condutor isolado em eletroduto embutido em parede termicamente isolante',
            'A2': 'Cabo multipolar em eletroduto embutido em parede termicamente isolante',
            'B1': 'Condutor isolado em eletroduto sobre parede de madeira',
            'B2': 'Cabo multipolar em eletroduto sobre parede de madeira',
            'C': 'Cabos multipolares em bandeja não perfurada',
            'D': 'Cabos multipolares em bandeja perfurada',
            'E': 'Cabos multipolares ao ar livre',
            'F': 'Cabos unipolares em eletrodutos enterrados no solo'
        }
    
    def get_fator_agrupamento(self, quantidade):
        """Retorna fator de correção por agrupamento"""
        return self.fatores_agrupamento.get(quantidade, 0.40)
    
    def get_capacidade_corrente(self, metodo):
        """Retorna capacidade de corrente para método de instalação"""
        return self.capacidade_corrente.get(metodo, self.capacidade_corrente['A1'])
    
    def get_cabo_dados(self, secao):
        """Retorna dados do cabo para seção especificada"""
        return self.dados_cabos.get(secao, self.dados_cabos[1.5])
    
    def get_capacidade_maxima_cabo(self, secao):
        """Retorna capacidade máxima do cabo (método B1 como referência)"""
        return self.capacidade_corrente['B1'].get(secao, 15)
    
    def get_metodos_instalacao(self):
        """Retorna métodos de instalação disponíveis"""
        return self.metodos_instalacao
