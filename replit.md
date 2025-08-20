# EletriCalc BR - Electrical Calculator

## Overview

EletriCalc BR is a web-based electrical calculation tool that follows Brazilian NBR 5410 electrical installation standards. The application provides comprehensive cable sizing calculations, electrical load analysis, and project management capabilities for electrical engineers and technicians working with Brazilian electrical codes.

The system calculates proper cable dimensions based on current capacity, voltage drop, and NBR 5410 minimum requirements, while providing interactive charts and detailed calculation breakdowns. It includes features for managing electrical projects, generating installation guides, and accessing NBR reference tables.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Architecture
- **Framework**: Flask web framework with SQLAlchemy ORM
- **Database**: SQLite for development with PostgreSQL support via environment configuration
- **Models**: Two main entities - `Calculation` for storing individual calculations and `Project` for managing electrical projects
- **Calculator Engine**: Custom `ElectricalCalculator` class that implements NBR 5410 electrical calculations
- **Standards Data**: `NBRData` class containing comprehensive Brazilian electrical code tables and constants

### Frontend Architecture
- **Template Engine**: Jinja2 templating with modular base template structure
- **UI Framework**: Tailwind CSS for responsive design with custom CSS overrides
- **JavaScript**: Vanilla JavaScript with Chart.js for data visualization
- **Interactive Features**: Tab-based navigation, real-time calculations, and dynamic form updates

### Data Management
- **Calculation Storage**: JSON serialization for complex calculation inputs and results
- **Project Persistence**: Database storage for electrical projects with versioning support
- **Standards Integration**: Hardcoded NBR 5410 reference data for cable capacities, correction factors, and installation methods

### Core Calculation Features
- **Cable Sizing**: Multi-criteria analysis including current capacity, voltage drop, and minimum code requirements
- **Load Analysis**: Demand factor calculations based on load types and quantities
- **Installation Methods**: Support for various cable installation types (conduits, trays, buried, etc.)
- **Correction Factors**: Automatic application of grouping and environmental correction factors

### User Interface Design
- **Multi-tab Interface**: Separate sections for calculations, project management, execution guides, NBR tables, and checklists
- **Responsive Design**: Mobile-friendly layout with progressive enhancement
- **Visualization**: Interactive charts showing calculation breakdowns and comparisons
- **Print Support**: Optimized layouts for generating professional calculation reports

## External Dependencies

### Frontend Libraries
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Font Awesome**: Icon library for UI elements
- **Chart.js**: JavaScript charting library for data visualization

### Backend Dependencies
- **Flask**: Core web framework
- **SQLAlchemy**: Database ORM and query builder
- **Werkzeug**: WSGI utilities including proxy fix middleware

### Development Environment
- **SQLite**: Default development database
- **Environment Variables**: Configuration for database URLs and session secrets
- **Logging**: Built-in Python logging for debugging and monitoring

### Brazilian Standards Integration
- **NBR 5410**: Embedded electrical installation standards data
- **Cable Specifications**: Comprehensive database of Brazilian cable types and properties
- **Installation Methods**: Complete reference for cable installation classifications