from app import db
from datetime import datetime

class Calculation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    calculation_type = db.Column(db.String(50), nullable=False)
    input_data = db.Column(db.Text, nullable=False)  # JSON string
    result_data = db.Column(db.Text, nullable=False)  # JSON string
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Calculation {self.id}: {self.calculation_type}>'

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    project_data = db.Column(db.Text, nullable=False)  # JSON string
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<Project {self.id}: {self.name}>'
