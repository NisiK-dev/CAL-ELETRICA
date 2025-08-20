from flask import render_template, request, jsonify, flash, redirect, url_for
from app import app, db
from models import Calculation, Project
from electrical_calc import ElectricalCalculator
import json

calculator = ElectricalCalculator()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/calculate', methods=['POST'])
def calculate():
    try:
        data = request.get_json()
        
        # Extract calculation parameters
        tipo_carga = data.get('tipo_carga')
        potencia = float(data.get('potencia', 0))
        quantidade = int(data.get('quantidade_receptores', 1))
        tensao = float(data.get('tensao', 220))
        distancia = float(data.get('distancia', 0))
        instalacao = data.get('instalacao', 'A1')
        agrupamento = int(data.get('agrupamento', 1))
        
        # Perform calculation
        result = calculator.calcular_dimensionamento(
            tipo_carga=tipo_carga,
            potencia=potencia,
            quantidade=quantidade,
            tensao=tensao,
            distancia=distancia,
            tipo_instalacao=instalacao,
            agrupamento=agrupamento
        )
        
        # Save calculation to database
        calc = Calculation(
            calculation_type='dimensionamento_cabo',
            input_data=json.dumps(data),
            result_data=json.dumps(result)
        )
        db.session.add(calc)
        db.session.commit()
        
        return jsonify(result)
        
    except Exception as e:
        app.logger.error(f"Calculation error: {str(e)}")
        return jsonify({'error': f'Erro no cálculo: {str(e)}'}), 400

@app.route('/api/load_types')
def get_load_types():
    """Return default power values for different load types"""
    load_types = {
        'iluminacao': {'potencia': 100, 'descricao': 'Lâmpada LED típica'},
        'tomadas': {'potencia': 100, 'descricao': 'Tomada de uso geral'},
        'chuveiro': {'potencia': 5500, 'descricao': 'Chuveiro elétrico padrão'},
        'ar-condicionado': {'potencia': 9000, 'descricao': 'Ar condicionado 9000 BTU'},
        'forno': {'potencia': 1500, 'descricao': 'Forno micro-ondas'},
        'personalizado': {'potencia': 0, 'descricao': 'Definir manualmente'}
    }
    return jsonify(load_types)

@app.route('/api/installation_methods')
def get_installation_methods():
    """Return installation method data"""
    methods = calculator.get_installation_methods()
    return jsonify(methods)

@app.route('/save_project', methods=['POST'])
def save_project():
    try:
        data = request.get_json()
        
        project = Project(
            name=data.get('name', 'Projeto Sem Nome'),
            description=data.get('description', ''),
            project_data=json.dumps(data)
        )
        
        db.session.add(project)
        db.session.commit()
        
        return jsonify({'success': True, 'project_id': project.id})
        
    except Exception as e:
        app.logger.error(f"Project save error: {str(e)}")
        return jsonify({'error': f'Erro ao salvar projeto: {str(e)}'}), 400

@app.route('/projects')
def list_projects():
    projects = Project.query.order_by(Project.updated_at.desc()).all()
    project_list = []
    
    for project in projects:
        project_list.append({
            'id': project.id,
            'name': project.name,
            'description': project.description,
            'created_at': project.created_at.strftime('%d/%m/%Y %H:%M'),
            'updated_at': project.updated_at.strftime('%d/%m/%Y %H:%M')
        })
    
    return jsonify(project_list)

@app.route('/project/<int:project_id>')
def get_project(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify({
        'id': project.id,
        'name': project.name,
        'description': project.description,
        'data': json.loads(project.project_data),
        'created_at': project.created_at.strftime('%d/%m/%Y %H:%M'),
        'updated_at': project.updated_at.strftime('%d/%m/%Y %H:%M')
    })
