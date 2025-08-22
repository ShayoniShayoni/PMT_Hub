// Technical Design Document JavaScript
class TechnicalDesignDocument {
    constructor() {
        this.currentType = 'system';
        this.components = [];
        this.dataModels = [];
        this.endpoints = [];
        this.workflows = [];
        this.implementations = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSavedData();
        this.updateUIForType(this.currentType);
    }

    setupEventListeners() {
        // Type selector buttons
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                this.switchType(type);
            });
        });

        // Generate button
        const generateBtn = document.getElementById('generateDocument');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateDocument());
        }

        // Export buttons
        const exportTextBtn = document.getElementById('exportText');
        if (exportTextBtn) {
            exportTextBtn.addEventListener('click', () => this.exportToText());
        }

        const exportHTMLBtn = document.getElementById('exportHTML');
        if (exportHTMLBtn) {
            exportHTMLBtn.addEventListener('click', () => this.exportToHTML());
        }

        const exportPDFBtn = document.getElementById('exportPDF');
        if (exportPDFBtn) {
            exportPDFBtn.addEventListener('click', () => this.exportToPDF());
        }

        // Save and print buttons
        const saveBtn = document.getElementById('saveDocument');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveDocument());
        }

        const printBtn = document.getElementById('printDocument');
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printDocument());
        }

        // Form inputs for auto-save
        document.addEventListener('change', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
                this.autoSave();
            }
        });
    }

    switchType(type) {
        this.currentType = type;
        
        // Update active button
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-type="${type}"]`).classList.add('active');

        this.updateUIForType(type);
        this.showToast(`Switched to ${type} design document`, 'info');
    }

    updateUIForType(type) {
        // Show/hide sections based on document type
        const sections = {
            'system': ['architectureSection', 'dataModelsSection', 'apiSection', 'workflowsSection', 'requirementsSection', 'implementationSection', 'testingSection'],
            'feature': ['architectureSection', 'dataModelsSection', 'workflowsSection', 'requirementsSection', 'implementationSection', 'testingSection'],
            'api': ['apiSection', 'dataModelsSection', 'requirementsSection', 'testingSection'],
            'database': ['dataModelsSection', 'requirementsSection', 'testingSection']
        };

        // Hide all sections first
        document.querySelectorAll('.architecture-section, .data-models-section, .api-section, .workflows-section, .requirements-section, .implementation-section, .testing-section').forEach(section => {
            section.style.display = 'none';
        });

        // Show relevant sections
        sections[type].forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.style.display = 'block';
            }
        });
    }

    generateDocument() {
        const data = this.collectFormData();
        
        if (!data.projectName) {
            this.showToast('Please enter a project name', 'error');
            return;
        }

        const generateBtn = document.getElementById('generateDocument');
        generateBtn.innerHTML = '<div class="btn-loading"><div class="spinner"></div><span>Generating Document...</span></div>';
        generateBtn.disabled = true;

        setTimeout(() => {
            const document = this.createDesignDocument(data);
            this.displayDocument(document);
            
            generateBtn.innerHTML = '<i class="fas fa-file-alt"></i> Generate Technical Design Document';
            generateBtn.disabled = false;
            
            this.showToast('Technical design document generated successfully!', 'success');
        }, 2000);
    }

    collectFormData() {
        const form = document.getElementById('projectForm');
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Collect additional form data
        const architectureType = document.getElementById('architectureType');
        if (architectureType) data.architectureType = architectureType.value;

        const architectureOverview = document.getElementById('architectureOverview');
        if (architectureOverview) data.architectureOverview = architectureOverview.value;

        // Collect requirements data
        const reqFields = ['responseTime', 'throughput', 'concurrency', 'horizontalScaling', 'verticalScaling', 'loadBalancing', 'frontend', 'backend', 'database', 'infrastructure'];
        reqFields.forEach(field => {
            const element = document.getElementById(field);
            if (element) data[field] = element.value;
        });

        // Collect multi-select values
        const multiSelectFields = ['authentication', 'encryption', 'compliance'];
        multiSelectFields.forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                data[field] = Array.from(element.selectedOptions).map(option => option.value);
            }
        });

        // Collect testing data
        const testingTypes = Array.from(document.querySelectorAll('input[name="testingTypes"]:checked')).map(cb => cb.value);
        data.testingTypes = testingTypes;

        const testingFrameworks = document.getElementById('testingFrameworks');
        if (testingFrameworks) data.testingFrameworks = testingFrameworks.value;

        const testingStrategy = document.getElementById('testingStrategy');
        if (testingStrategy) data.testingStrategy = testingStrategy.value;
        
        data.type = this.currentType;
        data.components = this.components;
        data.dataModels = this.dataModels;
        data.endpoints = this.endpoints;
        data.workflows = this.workflows;
        data.implementations = this.implementations;
        data.timestamp = new Date().toISOString();
        
        return data;
    }

    createDesignDocument(data) {
        const timestamp = new Date().toLocaleString();
        
        return `
            <div class="document-content">
                <h1>Technical Design Document: ${data.projectName}</h1>
                
                <div style="text-align: center; margin-bottom: 32px; color: #94a3b8;">
                    <p><strong>Version:</strong> ${data.version}</p>
                    <p><strong>Document Type:</strong> ${this.currentType.charAt(0).toUpperCase() + this.currentType.slice(1)} Design</p>
                    <p><strong>Author:</strong> ${data.author}</p>
                    <p><strong>Status:</strong> <span class="status-badge ${data.status}">${data.status}</span></p>
                    <p><strong>Priority:</strong> <span class="priority-badge ${data.priority}">${data.priority}</span></p>
                    <p><strong>Generated:</strong> ${timestamp}</p>
                </div>

                ${this.generateExecutiveSummary(data)}
                ${this.generateProjectOverview(data)}
                ${this.generateArchitectureSection(data)}
                ${this.generateDataModelsSection(data)}
                ${this.generateAPISection(data)}
                ${this.generateWorkflowsSection(data)}
                ${this.generateRequirementsSection(data)}
                ${this.generateImplementationSection(data)}
                ${this.generateTestingSection(data)}
                ${this.generateConclusion(data)}
            </div>
        `;
    }

    generateExecutiveSummary(data) {
        return `
            <h2><i class="fas fa-chart-line"></i> Executive Summary</h2>
            <p>This technical design document outlines the comprehensive design for <strong>${data.projectName}</strong>, version ${data.version}. The document covers all critical technical aspects including architecture, data models, API specifications, workflows, and implementation details.</p>
            
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <h3>Key Highlights</h3>
                <ul>
                    <li><strong>Architecture Type:</strong> ${data.architectureType || 'Not specified'}</li>
                    <li><strong>System Components:</strong> ${this.components.length}</li>
                    <li><strong>Data Models:</strong> ${this.dataModels.length}</li>
                    <li><strong>API Endpoints:</strong> ${this.endpoints.length}</li>
                    <li><strong>Workflows:</strong> ${this.workflows.length}</li>
                    <li><strong>Implementation Details:</strong> ${this.implementations.length}</li>
                </ul>
            </div>
        `;
    }

    generateProjectOverview(data) {
        return `
            <h2><i class="fas fa-info-circle"></i> Project Overview</h2>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <table>
                    <tr><td><strong>Project Name</strong></td><td>${data.projectName}</td></tr>
                    <tr><td><strong>Version</strong></td><td>${data.version}</td></tr>
                    <tr><td><strong>Author/Team</strong></td><td>${data.author}</td></tr>
                    <tr><td><strong>Date</strong></td><td>${data.date || 'Not specified'}</td></tr>
                    <tr><td><strong>Status</strong></td><td><span class="status-badge ${data.status}">${data.status}</span></td></tr>
                    <tr><td><strong>Priority</strong></td><td><span class="priority-badge ${data.priority}">${data.priority}</span></td></tr>
                </table>
                <p><strong>Description:</strong> ${data.projectDescription || 'No description provided'}</p>
            </div>
        `;
    }

    generateArchitectureSection(data) {
        if (this.currentType === 'api' || this.currentType === 'database') return '';
        
        let html = `
            <h2><i class="fas fa-sitemap"></i> System Architecture</h2>
            <p><strong>Architecture Type:</strong> ${data.architectureType || 'Not specified'}</p>
            <p>${data.architectureOverview || 'No architecture overview provided'}</p>
        `;
        
        if (this.components.length > 0) {
            html += `
                <h3>System Components</h3>
                <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                    <table>
                        <tr><th>Component</th><th>Type</th><th>Description</th><th>Technologies</th></tr>
            `;
            
            this.components.forEach(component => {
                html += `
                    <tr>
                        <td><strong>${component.name}</strong></td>
                        <td>${component.type || 'Not specified'}</td>
                        <td>${component.description || ''}</td>
                        <td>${component.technologies || ''}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        }
        
        return html;
    }

    generateDataModelsSection(data) {
        let html = `<h2><i class="fas fa-database"></i> Data Models</h2>`;
        
        if (this.dataModels.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            
            this.dataModels.forEach((model, index) => {
                html += `
                    <h3>${model.name}</h3>
                    <p><strong>Type:</strong> ${model.type || 'Not specified'}</p>
                    <p><strong>Description:</strong> ${model.description || 'No description provided'}</p>
                    
                    <h4>Fields/Attributes</h4>
                    <table>
                        <tr><th>Field Name</th><th>Data Type</th><th>Required</th><th>Description</th></tr>
                `;
                
                if (model.fields && model.fields.length > 0) {
                    model.fields.forEach(field => {
                        html += `
                            <tr>
                                <td><code>${field.name}</code></td>
                                <td>${field.type}</td>
                                <td>${field.required ? 'Yes' : 'No'}</td>
                                <td>${field.description || ''}</td>
                            </tr>
                        `;
                    });
                }
                
                html += `</table>`;
                
                if (index < this.dataModels.length - 1) {
                    html += `<hr style="margin: 24px 0; border: 1px solid rgba(51, 65, 85, 0.3);">`;
                }
            });
            
            html += `</div>`;
        } else {
            html += `<p>No data models defined.</p>`;
        }
        
        return html;
    }

    generateAPISection(data) {
        if (this.currentType === 'database') return '';
        
        let html = `<h2><i class="fas fa-plug"></i> API Specifications</h2>`;
        
        if (this.endpoints.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            
            this.endpoints.forEach((endpoint, index) => {
                html += `
                    <h3><span class="method-badge ${endpoint.method.toLowerCase()}">${endpoint.method}</span>${endpoint.path}</h3>
                    <p><strong>Description:</strong> ${endpoint.description || 'No description provided'}</p>
                    
                    <h4>Request</h4>
                    <p><strong>Method:</strong> ${endpoint.method}</p>
                    <p><strong>Path:</strong> <code>${endpoint.path}</code></p>
                    <p><strong>Parameters:</strong> ${endpoint.parameters || 'None'}</p>
                    
                    <h4>Response</h4>
                    <p><strong>Success Response:</strong> ${endpoint.successResponse || 'Not specified'}</p>
                    <p><strong>Error Response:</strong> ${endpoint.errorResponse || 'Not specified'}</p>
                `;
                
                if (index < this.endpoints.length - 1) {
                    html += `<hr style="margin: 24px 0; border: 1px solid rgba(51, 65, 85, 0.3);">`;
                }
            });
            
            html += `</div>`;
        } else {
            html += `<p>No API endpoints defined.</p>`;
        }
        
        return html;
    }

    generateWorkflowsSection(data) {
        if (this.currentType === 'api' || this.currentType === 'database') return '';
        
        let html = `<h2><i class="fas fa-project-diagram"></i> Workflows & Processes</h2>`;
        
        if (this.workflows.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            
            this.workflows.forEach((workflow, index) => {
                html += `
                    <h3>${workflow.name}</h3>
                    <p><strong>Type:</strong> ${workflow.type || 'Not specified'}</p>
                    <p><strong>Description:</strong> ${workflow.description || 'No description provided'}</p>
                    <p><strong>Steps:</strong> ${workflow.steps || 'No steps defined'}</p>
                `;
                
                if (index < this.workflows.length - 1) {
                    html += `<hr style="margin: 24px 0; border: 1px solid rgba(51, 65, 85, 0.3);">`;
                }
            });
            
            html += `</div>`;
        } else {
            html += `<p>No workflows defined.</p>`;
        }
        
        return html;
    }

    generateRequirementsSection(data) {
        return `
            <h2><i class="fas fa-list-check"></i> Technical Requirements</h2>
            
            <h3>Performance Requirements</h3>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <ul>
                    <li><strong>Response Time:</strong> ${data.responseTime || 'Not specified'}</li>
                    <li><strong>Throughput:</strong> ${data.throughput || 'Not specified'}</li>
                    <li><strong>Concurrency:</strong> ${data.concurrency || 'Not specified'}</li>
                </ul>
            </div>
            
            <h3>Scalability Requirements</h3>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <ul>
                    <li><strong>Horizontal Scaling:</strong> ${data.horizontalScaling || 'Not specified'}</li>
                    <li><strong>Vertical Scaling:</strong> ${data.verticalScaling || 'Not specified'}</li>
                    <li><strong>Load Balancing:</strong> ${data.loadBalancing || 'Not specified'}</li>
                </ul>
            </div>
            
            <h3>Security Requirements</h3>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <ul>
                    <li><strong>Authentication:</strong> ${data.authentication ? data.authentication.join(', ') : 'Not specified'}</li>
                    <li><strong>Encryption:</strong> ${data.encryption ? data.encryption.join(', ') : 'Not specified'}</li>
                    <li><strong>Compliance:</strong> ${data.compliance ? data.compliance.join(', ') : 'Not specified'}</li>
                </ul>
            </div>
            
            <h3>Technology Stack</h3>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <ul>
                    <li><strong>Frontend:</strong> ${data.frontend || 'Not specified'}</li>
                    <li><strong>Backend:</strong> ${data.backend || 'Not specified'}</li>
                    <li><strong>Database:</strong> ${data.database || 'Not specified'}</li>
                    <li><strong>Infrastructure:</strong> ${data.infrastructure || 'Not specified'}</li>
                </ul>
            </div>
        `;
    }

    generateImplementationSection(data) {
        if (this.currentType === 'api' || this.currentType === 'database') return '';
        
        let html = `<h2><i class="fas fa-code"></i> Implementation Details</h2>`;
        
        if (this.implementations.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            
            this.implementations.forEach((impl, index) => {
                html += `
                    <h3>${impl.name}</h3>
                    <p><strong>Type:</strong> ${impl.type || 'Not specified'}</p>
                    <p><strong>Description:</strong> ${impl.description || 'No description provided'}</p>
                    <p><strong>Implementation Notes:</strong> ${impl.notes || 'No notes provided'}</p>
                `;
                
                if (index < this.implementations.length - 1) {
                    html += `<hr style="margin: 24px 0; border: 1px solid rgba(51, 65, 85, 0.3);">`;
                }
            });
            
            html += `</div>`;
        } else {
            html += `<p>No implementation details defined.</p>`;
        }
        
        return html;
    }

    generateTestingSection(data) {
        return `
            <h2><i class="fas fa-flask"></i> Testing Strategy</h2>
            
            <h3>Testing Types</h3>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <ul>
                    ${data.testingTypes && data.testingTypes.length > 0 ? 
                        data.testingTypes.map(type => `<li>${type.charAt(0).toUpperCase() + type.slice(1)} Testing</li>`).join('') : 
                        '<li>No testing types specified</li>'
                    }
                </ul>
            </div>
            
            <h3>Testing Frameworks</h3>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <p>${data.testingFrameworks || 'No testing frameworks specified'}</p>
            </div>
            
            <h3>Testing Strategy</h3>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <p>${data.testingStrategy || 'No testing strategy description provided'}</p>
            </div>
        `;
    }

    generateConclusion(data) {
        return `
            <h2><i class="fas fa-flag-checkered"></i> Conclusion</h2>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; border-left: 4px solid #8b5cf6;">
                <p>This technical design document provides a comprehensive overview of <strong>${data.projectName}</strong> and serves as the foundation for implementation. The design covers all critical aspects from architecture to testing strategy.</p>
                <p><strong>Next Steps:</strong></p>
                <ul>
                    <li>Review and approve the technical design with stakeholders</li>
                    <li>Begin implementation according to the specifications</li>
                    <li>Conduct regular design reviews and updates</li>
                    <li>Maintain documentation throughout the development lifecycle</li>
                </ul>
                <p><strong>Document Status:</strong> <span class="status-badge ${data.status}">${data.status}</span></p>
            </div>
        `;
    }

    // Dynamic item management methods
    addComponent() {
        const component = {
            id: Date.now(),
            name: 'New Component',
            type: 'Service',
            description: '',
            technologies: ''
        };
        this.components.push(component);
        this.renderComponents();
        this.autoSave();
    }

    addDataModel() {
        const model = {
            id: Date.now(),
            name: 'New Model',
            type: 'Entity',
            description: '',
            fields: []
        };
        this.dataModels.push(model);
        this.renderDataModels();
        this.autoSave();
    }

    addEndpoint() {
        const endpoint = {
            id: Date.now(),
            path: '/api/endpoint',
            method: 'GET',
            description: '',
            parameters: '',
            successResponse: '',
            errorResponse: ''
        };
        this.endpoints.push(endpoint);
        this.renderEndpoints();
        this.autoSave();
    }

    addWorkflow() {
        const workflow = {
            id: Date.now(),
            name: 'New Workflow',
            type: 'Business Process',
            description: '',
            steps: ''
        };
        this.workflows.push(workflow);
        this.renderWorkflows();
        this.autoSave();
    }

    addImplementation() {
        const implementation = {
            id: Date.now(),
            name: 'Implementation Detail',
            type: 'Module',
            description: '',
            notes: ''
        };
        this.implementations.push(implementation);
        this.renderImplementations();
        this.autoSave();
    }

    // Render methods
    renderComponents() {
        const container = document.getElementById('componentsContainer');
        if (!container) return;
        
        container.innerHTML = this.components.map(component => `
            <div class="component-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${component.name}" onchange="window.techDoc.updateComponent(${component.id}, 'name', this.value)">
                    <div class="item-actions">
                        <button class="item-action-btn delete" onclick="window.techDoc.deleteComponent(${component.id})">Delete</button>
                    </div>
                </div>
                <div class="form-grid">
                    <select onchange="window.techDoc.updateComponent(${component.id}, 'type', this.value)">
                        <option value="Service" ${component.type === 'Service' ? 'selected' : ''}>Service</option>
                        <option value="Database" ${component.type === 'Database' ? 'selected' : ''}>Database</option>
                        <option value="API" ${component.type === 'API' ? 'selected' : ''}>API</option>
                        <option value="UI" ${component.type === 'UI' ? 'selected' : ''}>UI</option>
                        <option value="Gateway" ${component.type === 'Gateway' ? 'selected' : ''}>Gateway</option>
                    </select>
                    <input type="text" placeholder="Technologies" value="${component.technologies}" onchange="window.techDoc.updateComponent(${component.id}, 'technologies', this.value)">
                </div>
                <textarea placeholder="Description" onchange="window.techDoc.updateComponent(${component.id}, 'description', this.value)">${component.description}</textarea>
            </div>
        `).join('');
    }

    renderDataModels() {
        const container = document.getElementById('dataModelsContainer');
        if (!container) return;
        
        container.innerHTML = this.dataModels.map(model => `
            <div class="data-model-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${model.name}" onchange="window.techDoc.updateDataModel(${model.id}, 'name', this.value)">
                    <div class="item-actions">
                        <button class="item-action-btn delete" onclick="window.techDoc.deleteDataModel(${model.id})">Delete</button>
                    </div>
                </div>
                <div class="form-grid">
                    <select onchange="window.techDoc.updateDataModel(${model.id}, 'type', this.value)">
                        <option value="Entity" ${model.type === 'Entity' ? 'selected' : ''}>Entity</option>
                        <option value="Value Object" ${model.type === 'Value Object' ? 'selected' : ''}>Value Object</option>
                        <option value="Aggregate" ${model.type === 'Aggregate' ? 'selected' : ''}>Aggregate</option>
                        <option value="DTO" ${model.type === 'DTO' ? 'selected' : ''}>DTO</option>
                    </select>
                </div>
                <textarea placeholder="Description" onchange="window.techDoc.updateDataModel(${model.id}, 'description', this.value)">${model.description}</textarea>
            </div>
        `).join('');
    }

    renderEndpoints() {
        const container = document.getElementById('endpointsContainer');
        if (!container) return;
        
        container.innerHTML = this.endpoints.map(endpoint => `
            <div class="endpoint-item">
                <div class="item-header">
                    <span class="method-badge ${endpoint.method.toLowerCase()}">${endpoint.method}</span>
                    <input type="text" class="item-title" value="${endpoint.path}" onchange="window.techDoc.updateEndpoint(${endpoint.id}, 'path', this.value)">
                    <div class="item-actions">
                        <button class="item-action-btn delete" onclick="window.techDoc.deleteEndpoint(${endpoint.id})">Delete</button>
                    </div>
                </div>
                <div class="form-grid">
                    <select onchange="window.techDoc.updateEndpoint(${endpoint.id}, 'method', this.value)">
                        <option value="GET" ${endpoint.method === 'GET' ? 'selected' : ''}>GET</option>
                        <option value="POST" ${endpoint.method === 'POST' ? 'selected' : ''}>POST</option>
                        <option value="PUT" ${endpoint.method === 'PUT' ? 'selected' : ''}>PUT</option>
                        <option value="DELETE" ${endpoint.method === 'DELETE' ? 'selected' : ''}>DELETE</option>
                        <option value="PATCH" ${endpoint.method === 'PATCH' ? 'selected' : ''}>PATCH</option>
                    </select>
                    <input type="text" placeholder="Parameters" value="${endpoint.parameters}" onchange="window.techDoc.updateEndpoint(${endpoint.id}, 'parameters', this.value)">
                </div>
                <textarea placeholder="Description" onchange="window.techDoc.updateEndpoint(${endpoint.id}, 'description', this.value)">${endpoint.description}</textarea>
                <textarea placeholder="Success Response" onchange="window.techDoc.updateEndpoint(${endpoint.id}, 'successResponse', this.value)">${endpoint.successResponse}</textarea>
                <textarea placeholder="Error Response" onchange="window.techDoc.updateEndpoint(${endpoint.id}, 'errorResponse', this.value)">${endpoint.errorResponse}</textarea>
            </div>
        `).join('');
    }

    renderWorkflows() {
        const container = document.getElementById('workflowsContainer');
        if (!container) return;
        
        container.innerHTML = this.workflows.map(workflow => `
            <div class="workflow-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${workflow.name}" onchange="window.techDoc.updateWorkflow(${workflow.id}, 'name', this.value)">
                    <div class="item-actions">
                        <button class="item-action-btn delete" onclick="window.techDoc.deleteWorkflow(${workflow.id})">Delete</button>
                    </div>
                </div>
                <div class="form-grid">
                    <select onchange="window.techDoc.updateWorkflow(${workflow.id}, 'type', this.value)">
                        <option value="Business Process" ${workflow.type === 'Business Process' ? 'selected' : ''}>Business Process</option>
                        <option value="Data Flow" ${workflow.type === 'Data Flow' ? 'selected' : ''}>Data Flow</option>
                        <option value="User Journey" ${workflow.type === 'User Journey' ? 'selected' : ''}>User Journey</option>
                        <option value="System Process" ${workflow.type === 'System Process' ? 'selected' : ''}>System Process</option>
                    </select>
                </div>
                <textarea placeholder="Description" onchange="window.techDoc.updateWorkflow(${workflow.id}, 'description', this.value)">${workflow.description}</textarea>
                <textarea placeholder="Steps" onchange="window.techDoc.updateWorkflow(${workflow.id}, 'steps', this.value)">${workflow.steps}</textarea>
            </div>
        `).join('');
    }

    renderImplementations() {
        const container = document.getElementById('implementationContainer');
        if (!container) return;
        
        container.innerHTML = this.implementations.map(impl => `
            <div class="implementation-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${impl.name}" onchange="window.techDoc.updateImplementation(${impl.id}, 'name', this.value)">
                    <div class="item-actions">
                        <button class="item-action-btn delete" onclick="window.techDoc.deleteImplementation(${impl.id})">Delete</button>
                    </div>
                </div>
                <div class="form-grid">
                    <select onchange="window.techDoc.updateImplementation(${impl.id}, 'type', this.value)">
                        <option value="Module" ${impl.type === 'Module' ? 'selected' : ''}>Module</option>
                        <option value="Class" ${impl.type === 'Class' ? 'selected' : ''}>Class</option>
                        <option value="Function" ${impl.type === 'Function' ? 'selected' : ''}>Function</option>
                        <option value="Configuration" ${impl.type === 'Configuration' ? 'selected' : ''}>Configuration</option>
                        <option value="Integration" ${impl.type === 'Integration' ? 'selected' : ''}>Integration</option>
                    </select>
                </div>
                <textarea placeholder="Description" onchange="window.techDoc.updateImplementation(${impl.id}, 'description', this.value)">${impl.description}</textarea>
                <textarea placeholder="Implementation Notes" onchange="window.techDoc.updateImplementation(${impl.id}, 'notes', this.value)">${impl.notes}</textarea>
            </div>
        `).join('');
    }

    // Update methods
    updateComponent(id, field, value) {
        const component = this.components.find(c => c.id === id);
        if (component) {
            component[field] = value;
            this.autoSave();
        }
    }

    updateDataModel(id, field, value) {
        const model = this.dataModels.find(m => m.id === id);
        if (model) {
            model[field] = value;
            this.autoSave();
        }
    }

    updateEndpoint(id, field, value) {
        const endpoint = this.endpoints.find(e => e.id === id);
        if (endpoint) {
            endpoint[field] = value;
            if (field === 'method') {
                this.renderEndpoints(); // Re-render to update method badge
            }
            this.autoSave();
        }
    }

    updateWorkflow(id, field, value) {
        const workflow = this.workflows.find(w => w.id === id);
        if (workflow) {
            workflow[field] = value;
            this.autoSave();
        }
    }

    updateImplementation(id, field, value) {
        const impl = this.implementations.find(i => i.id === id);
        if (impl) {
            impl[field] = value;
            this.autoSave();
        }
    }

    // Delete methods
    deleteComponent(id) {
        this.components = this.components.filter(c => c.id !== id);
        this.renderComponents();
        this.autoSave();
    }

    deleteDataModel(id) {
        this.dataModels = this.dataModels.filter(m => m.id !== id);
        this.renderDataModels();
        this.autoSave();
    }

    deleteEndpoint(id) {
        this.endpoints = this.endpoints.filter(e => e.id !== id);
        this.renderEndpoints();
        this.autoSave();
    }

    deleteWorkflow(id) {
        this.workflows = this.workflows.filter(w => w.id !== id);
        this.renderWorkflows();
        this.autoSave();
    }

    deleteImplementation(id) {
        this.implementations = this.implementations.filter(i => i.id !== id);
        this.renderImplementations();
        this.autoSave();
    }

    displayDocument(documentHTML) {
        const outputSection = document.getElementById('outputSection');
        const documentContent = document.getElementById('documentContent');
        
        if (outputSection && documentContent) {
            documentContent.innerHTML = documentHTML;
            outputSection.style.display = 'block';
            outputSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Export functions
    exportToText() {
        const content = document.getElementById('documentContent');
        if (!content) {
            this.showToast('No document to export', 'error');
            return;
        }
        
        const textContent = content.innerText;
        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `technical-design-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Document exported as text file', 'success');
    }

    exportToHTML() {
        const content = document.getElementById('documentContent');
        if (!content) {
            this.showToast('No document to export', 'error');
            return;
        }
        
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Technical Design Document</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
                    h1, h2, h3 { color: #333; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { padding: 12px; border: 1px solid #ddd; text-align: left; }
                    th { background-color: #f2f2f2; }
                    code { background: #f5f5f5; padding: 2px 4px; border-radius: 3px; }
                    .method-badge, .status-badge, .priority-badge { padding: 2px 6px; border-radius: 3px; font-size: 0.8em; }
                </style>
            </head>
            <body>
                ${content.innerHTML}
            </body>
            </html>
        `;
        
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `technical-design-${Date.now()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Document exported as HTML file', 'success');
    }

    exportToPDF() {
        this.showToast('PDF export feature coming soon', 'info');
    }

    printDocument() {
        const content = document.getElementById('documentContent');
        if (!content) {
            this.showToast('No document to print', 'error');
            return;
        }
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Technical Design Document</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
                    h1, h2, h3 { color: #333; page-break-after: avoid; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { padding: 8px; border: 1px solid #ddd; text-align: left; }
                    th { background-color: #f2f2f2; }
                    @media print { body { margin: 20px; } }
                </style>
            </head>
            <body>
                ${content.innerHTML}
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
        
        this.showToast('Print dialog opened', 'info');
    }

    // Save and load functions
    autoSave() {
        const data = {
            type: this.currentType,
            components: this.components,
            dataModels: this.dataModels,
            endpoints: this.endpoints,
            workflows: this.workflows,
            implementations: this.implementations
        };
        localStorage.setItem('techDocData', JSON.stringify(data));
    }

    saveDocument() {
        this.autoSave();
        this.showToast('Technical design document saved locally', 'success');
    }

    loadSavedData() {
        const savedData = localStorage.getItem('techDocData');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.currentType = data.type || 'system';
                this.components = data.components || [];
                this.dataModels = data.dataModels || [];
                this.endpoints = data.endpoints || [];
                this.workflows = data.workflows || [];
                this.implementations = data.implementations || [];
                
                // Update UI
                this.switchType(this.currentType);
                this.renderComponents();
                this.renderDataModels();
                this.renderEndpoints();
                this.renderWorkflows();
                this.renderImplementations();
                
                this.showToast('Saved data loaded', 'info');
            } catch (e) {
                console.error('Error loading saved data:', e);
            }
        }
    }

    // Toast notification system
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Global functions for HTML onclick handlers
window.addComponent = () => window.techDoc.addComponent();
window.addDataModel = () => window.techDoc.addDataModel();
window.addEndpoint = () => window.techDoc.addEndpoint();
window.addWorkflow = () => window.techDoc.addWorkflow();
window.addImplementation = () => window.techDoc.addImplementation();

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.techDoc = new TechnicalDesignDocument();
});
