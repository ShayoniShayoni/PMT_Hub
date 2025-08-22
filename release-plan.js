// Release Plan JavaScript
class ReleasePlan {
    constructor() {
        this.currentType = 'major';
        this.milestones = [];
        this.features = [];
        this.dependencies = [];
        this.team = [];
        this.communications = [];
        this.risks = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSavedData();
        this.addDefaultMilestones();
        this.updateRiskCounts();
    }

    setupEventListeners() {
        // Type selector buttons
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                this.switchType(type);
            });
        });

        // View toggle buttons
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.switchView(view);
            });
        });

        // Generate button
        const generateBtn = document.getElementById('generatePlan');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generatePlan());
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
        const saveBtn = document.getElementById('savePlan');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.savePlan());
        }

        const printBtn = document.getElementById('printPlan');
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printPlan());
        }

        // Form inputs for auto-save
        document.addEventListener('change', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
                this.autoSave();
            }
        });

        // Filter controls
        const priorityFilter = document.getElementById('priorityFilter');
        const statusFilter = document.getElementById('statusFilter');
        if (priorityFilter) priorityFilter.addEventListener('change', () => this.filterFeatures());
        if (statusFilter) statusFilter.addEventListener('change', () => this.filterFeatures());

        // Dependency type filters
        document.querySelectorAll('.dep-type-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                this.filterDependencies(type);
            });
        });
    }

    switchType(type) {
        this.currentType = type;
        
        // Update active button
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-type="${type}"]`).classList.add('active');

        this.showToast(`Switched to ${type} release type`, 'info');
    }

    switchView(view) {
        // Update active button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        // Show/hide views
        const listView = document.getElementById('milestonesContainer');
        const timelineView = document.getElementById('timelineView');

        if (view === 'timeline') {
            listView.style.display = 'none';
            timelineView.style.display = 'block';
            this.renderTimeline();
        } else {
            listView.style.display = 'block';
            timelineView.style.display = 'none';
        }
    }

    addDefaultMilestones() {
        if (this.milestones.length === 0) {
            const defaultMilestones = [
                { name: 'Project Kickoff', date: '', description: 'Project initiation and team alignment', status: 'not-started' },
                { name: 'Development Start', date: '', description: 'Begin development work', status: 'not-started' },
                { name: 'Code Freeze', date: '', description: 'No new features, bug fixes only', status: 'not-started' },
                { name: 'Testing Complete', date: '', description: 'All testing phases completed', status: 'not-started' },
                { name: 'Release', date: '', description: 'Product release to production', status: 'not-started' }
            ];
            this.milestones = defaultMilestones;
            this.renderMilestones();
        }
    }

    generatePlan() {
        const data = this.collectFormData();
        
        if (!data.releaseName) {
            this.showToast('Please enter a release name', 'error');
            return;
        }

        const generateBtn = document.getElementById('generatePlan');
        generateBtn.innerHTML = '<div class="btn-loading"><div class="spinner"></div><span>Generating Plan...</span></div>';
        generateBtn.disabled = true;

        setTimeout(() => {
            const plan = this.createPlanDocument(data);
            this.displayPlan(plan);
            
            generateBtn.innerHTML = '<i class="fas fa-file-alt"></i> Generate Release Plan';
            generateBtn.disabled = false;
            
            this.showToast('Release plan generated successfully!', 'success');
        }, 2000);
    }

    collectFormData() {
        const form = document.getElementById('releaseForm');
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        data.type = this.currentType;
        data.milestones = this.milestones;
        data.features = this.features;
        data.dependencies = this.dependencies;
        data.team = this.team;
        data.communications = this.communications;
        data.risks = this.risks;
        data.timestamp = new Date().toISOString();
        
        return data;
    }

    createPlanDocument(data) {
        const timestamp = new Date().toLocaleString();
        
        return `
            <div class="plan-document">
                <h1>Release Plan: ${data.releaseName}</h1>
                
                <div style="text-align: center; margin-bottom: 32px; color: #94a3b8;">
                    <p><strong>Version:</strong> ${data.releaseVersion}</p>
                    <p><strong>Release Type:</strong> ${this.currentType.charAt(0).toUpperCase() + this.currentType.slice(1)}</p>
                    <p><strong>Target Date:</strong> ${data.releaseDate}</p>
                    <p><strong>Generated:</strong> ${timestamp}</p>
                </div>

                ${this.generateExecutiveSummary(data)}
                ${this.generateReleaseOverview(data)}
                ${this.generateMilestonesSection(data)}
                ${this.generateFeaturesSection(data)}
                ${this.generateDependenciesSection(data)}
                ${this.generateTeamSection(data)}
                ${this.generateCommunicationSection(data)}
                ${this.generateRiskSection(data)}
                ${this.generateConclusion(data)}
            </div>
        `;
    }

    generateExecutiveSummary(data) {
        return `
            <h2><i class="fas fa-chart-line"></i> Executive Summary</h2>
            <p>This document outlines the release plan for <strong>${data.releaseName}</strong>, a ${this.currentType} release targeting ${data.releaseDate}. The release includes ${this.features.length} features, ${this.milestones.length} key milestones, and involves ${this.team.length} team members across multiple disciplines.</p>
            
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <h3>Key Metrics</h3>
                <ul>
                    <li><strong>Features Planned:</strong> ${this.features.length}</li>
                    <li><strong>High Priority Features:</strong> ${this.features.filter(f => f.priority === 'critical' || f.priority === 'high').length}</li>
                    <li><strong>Team Size:</strong> ${this.team.length} members</li>
                    <li><strong>Dependencies:</strong> ${this.dependencies.length}</li>
                    <li><strong>Risk Items:</strong> ${this.risks.length}</li>
                </ul>
            </div>
        `;
    }

    generateReleaseOverview(data) {
        return `
            <h2><i class="fas fa-info-circle"></i> Release Overview</h2>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <table>
                    <tr><td><strong>Release Name</strong></td><td>${data.releaseName}</td></tr>
                    <tr><td><strong>Version</strong></td><td>${data.releaseVersion}</td></tr>
                    <tr><td><strong>Product/Platform</strong></td><td>${data.product}</td></tr>
                    <tr><td><strong>Release Owner</strong></td><td>${data.releaseOwner}</td></tr>
                    <tr><td><strong>Target Release Date</strong></td><td>${data.releaseDate}</td></tr>
                    <tr><td><strong>Code Freeze Date</strong></td><td>${data.codeFreeze || 'TBD'}</td></tr>
                </table>
                <p><strong>Description:</strong> ${data.releaseDescription || 'No description provided'}</p>
            </div>
        `;
    }

    generateMilestonesSection(data) {
        let html = `<h2><i class="fas fa-calendar-alt"></i> Timeline & Milestones</h2>`;
        
        if (this.milestones.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            html += `<table><tr><th>Milestone</th><th>Date</th><th>Status</th><th>Description</th></tr>`;
            
            this.milestones.forEach(milestone => {
                const statusClass = milestone.status || 'not-started';
                html += `
                    <tr>
                        <td><strong>${milestone.name}</strong></td>
                        <td>${milestone.date || 'TBD'}</td>
                        <td><span class="status-badge ${statusClass}">${statusClass.replace('-', ' ')}</span></td>
                        <td>${milestone.description || ''}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        } else {
            html += `<p>No milestones defined.</p>`;
        }
        
        return html;
    }

    generateFeaturesSection(data) {
        let html = `<h2><i class="fas fa-puzzle-piece"></i> Features & Requirements</h2>`;
        
        if (this.features.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            html += `<table><tr><th>Feature</th><th>Priority</th><th>Status</th><th>Owner</th><th>Description</th></tr>`;
            
            this.features.forEach(feature => {
                const priorityClass = feature.priority || 'medium';
                const statusClass = feature.status || 'not-started';
                html += `
                    <tr>
                        <td><strong>${feature.name}</strong></td>
                        <td><span class="priority-badge ${priorityClass}">${priorityClass}</span></td>
                        <td><span class="status-badge ${statusClass}">${statusClass.replace('-', ' ')}</span></td>
                        <td>${feature.owner || 'Unassigned'}</td>
                        <td>${feature.description || ''}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        } else {
            html += `<p>No features defined.</p>`;
        }
        
        return html;
    }

    generateDependenciesSection(data) {
        let html = `<h2><i class="fas fa-project-diagram"></i> Dependencies</h2>`;
        
        if (this.dependencies.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            html += `<table><tr><th>Dependency</th><th>Type</th><th>Status</th><th>Owner</th><th>Description</th></tr>`;
            
            this.dependencies.forEach(dep => {
                html += `
                    <tr>
                        <td><strong>${dep.name}</strong></td>
                        <td>${dep.type || 'Internal'}</td>
                        <td><span class="status-badge ${dep.status || 'not-started'}">${(dep.status || 'not-started').replace('-', ' ')}</span></td>
                        <td>${dep.owner || 'Unassigned'}</td>
                        <td>${dep.description || ''}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        } else {
            html += `<p>No dependencies identified.</p>`;
        }
        
        return html;
    }

    generateTeamSection(data) {
        let html = `<h2><i class="fas fa-users"></i> Team & Resources</h2>`;
        
        if (this.team.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            html += `<table><tr><th>Name</th><th>Role</th><th>Responsibility</th><th>Allocation</th></tr>`;
            
            this.team.forEach(member => {
                html += `
                    <tr>
                        <td><strong>${member.name}</strong></td>
                        <td>${member.role || 'Team Member'}</td>
                        <td>${member.responsibility || ''}</td>
                        <td>${member.allocation || '100%'}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        } else {
            html += `<p>No team members assigned.</p>`;
        }
        
        return html;
    }

    generateCommunicationSection(data) {
        let html = `<h2><i class="fas fa-bullhorn"></i> Communication Plan</h2>`;
        
        if (this.communications.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            html += `<table><tr><th>Communication</th><th>Audience</th><th>Frequency</th><th>Owner</th><th>Channel</th></tr>`;
            
            this.communications.forEach(comm => {
                html += `
                    <tr>
                        <td><strong>${comm.type}</strong></td>
                        <td>${comm.audience || ''}</td>
                        <td>${comm.frequency || ''}</td>
                        <td>${comm.owner || ''}</td>
                        <td>${comm.channel || ''}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        } else {
            html += `<p>No communication plan defined.</p>`;
        }
        
        return html;
    }

    generateRiskSection(data) {
        let html = `<h2><i class="fas fa-exclamation-triangle"></i> Risk Assessment</h2>`;
        
        if (this.risks.length > 0) {
            html += `<div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">`;
            html += `<table><tr><th>Risk</th><th>Level</th><th>Impact</th><th>Mitigation</th><th>Owner</th></tr>`;
            
            this.risks.forEach(risk => {
                const levelClass = risk.level || 'medium';
                html += `
                    <tr>
                        <td><strong>${risk.name}</strong></td>
                        <td><span class="risk-badge ${levelClass}">${levelClass}</span></td>
                        <td>${risk.impact || ''}</td>
                        <td>${risk.mitigation || ''}</td>
                        <td>${risk.owner || ''}</td>
                    </tr>
                `;
            });
            
            html += `</table></div>`;
        } else {
            html += `<p>No risks identified.</p>`;
        }
        
        return html;
    }

    generateConclusion(data) {
        return `
            <h2><i class="fas fa-flag-checkered"></i> Conclusion</h2>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; border-left: 4px solid #6366f1;">
                <p>This release plan provides a comprehensive roadmap for delivering <strong>${data.releaseName}</strong> on schedule. Regular monitoring of milestones, features, and risks will ensure successful delivery.</p>
                <p><strong>Next Steps:</strong></p>
                <ul>
                    <li>Review and approve the release plan with stakeholders</li>
                    <li>Begin execution according to the defined timeline</li>
                    <li>Monitor progress and update the plan as needed</li>
                    <li>Conduct regular check-ins with the team</li>
                </ul>
            </div>
        `;
    }

    // Dynamic item management methods
    addMilestone() {
        const milestone = {
            id: Date.now(),
            name: 'New Milestone',
            date: '',
            description: '',
            status: 'not-started'
        };
        this.milestones.push(milestone);
        this.renderMilestones();
        this.autoSave();
    }

    addFeature() {
        const feature = {
            id: Date.now(),
            name: 'New Feature',
            description: '',
            priority: 'medium',
            status: 'not-started',
            owner: ''
        };
        this.features.push(feature);
        this.renderFeatures();
        this.autoSave();
    }

    addDependency() {
        const dependency = {
            id: Date.now(),
            name: 'New Dependency',
            type: 'internal',
            status: 'not-started',
            owner: '',
            description: ''
        };
        this.dependencies.push(dependency);
        this.renderDependencies();
        this.autoSave();
    }

    addTeamMember() {
        const member = {
            id: Date.now(),
            name: 'Team Member',
            role: '',
            responsibility: '',
            allocation: '100%'
        };
        this.team.push(member);
        this.renderTeam();
        this.autoSave();
    }

    addCommunication() {
        const communication = {
            id: Date.now(),
            type: 'Status Update',
            audience: '',
            frequency: 'Weekly',
            owner: '',
            channel: 'Email'
        };
        this.communications.push(communication);
        this.renderCommunications();
        this.autoSave();
    }

    addRisk() {
        const risk = {
            id: Date.now(),
            name: 'New Risk',
            level: 'medium',
            impact: '',
            mitigation: '',
            owner: ''
        };
        this.risks.push(risk);
        this.renderRisks();
        this.updateRiskCounts();
        this.autoSave();
    }

    // Render methods (simplified for brevity)
    renderMilestones() {
        const container = document.getElementById('milestonesContainer');
        container.innerHTML = this.milestones.map(milestone => `
            <div class="milestone-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${milestone.name}" onchange="window.releasePlan.updateMilestone(${milestone.id}, 'name', this.value)">
                    <div class="item-actions">
                        <button class="item-action-btn delete" onclick="window.releasePlan.deleteMilestone(${milestone.id})">Delete</button>
                    </div>
                </div>
                <div class="form-grid">
                    <input type="date" value="${milestone.date}" onchange="window.releasePlan.updateMilestone(${milestone.id}, 'date', this.value)">
                    <select onchange="window.releasePlan.updateMilestone(${milestone.id}, 'status', this.value)">
                        <option value="not-started" ${milestone.status === 'not-started' ? 'selected' : ''}>Not Started</option>
                        <option value="in-progress" ${milestone.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                        <option value="completed" ${milestone.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>
                <textarea placeholder="Description" onchange="window.releasePlan.updateMilestone(${milestone.id}, 'description', this.value)">${milestone.description}</textarea>
            </div>
        `).join('');
    }

    renderFeatures() {
        const container = document.getElementById('featuresContainer');
        container.innerHTML = this.features.map(feature => `
            <div class="feature-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${feature.name}" onchange="window.releasePlan.updateFeature(${feature.id}, 'name', this.value)">
                    <span class="priority-badge ${feature.priority}">${feature.priority}</span>
                    <button class="item-action-btn delete" onclick="window.releasePlan.deleteFeature(${feature.id})">Delete</button>
                </div>
                <div class="form-grid">
                    <select onchange="window.releasePlan.updateFeature(${feature.id}, 'priority', this.value)">
                        <option value="critical" ${feature.priority === 'critical' ? 'selected' : ''}>Critical</option>
                        <option value="high" ${feature.priority === 'high' ? 'selected' : ''}>High</option>
                        <option value="medium" ${feature.priority === 'medium' ? 'selected' : ''}>Medium</option>
                        <option value="low" ${feature.priority === 'low' ? 'selected' : ''}>Low</option>
                    </select>
                    <select onchange="window.releasePlan.updateFeature(${feature.id}, 'status', this.value)">
                        <option value="not-started" ${feature.status === 'not-started' ? 'selected' : ''}>Not Started</option>
                        <option value="in-progress" ${feature.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                        <option value="completed" ${feature.status === 'completed' ? 'selected' : ''}>Completed</option>
                        <option value="blocked" ${feature.status === 'blocked' ? 'selected' : ''}>Blocked</option>
                    </select>
                    <input type="text" placeholder="Owner" value="${feature.owner}" onchange="window.releasePlan.updateFeature(${feature.id}, 'owner', this.value)">
                </div>
                <textarea placeholder="Description" onchange="window.releasePlan.updateFeature(${feature.id}, 'description', this.value)">${feature.description}</textarea>
            </div>
        `).join('');
    }

    renderDependencies() {
        const container = document.getElementById('dependenciesContainer');
        container.innerHTML = this.dependencies.map(dep => `
            <div class="dependency-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${dep.name}" onchange="window.releasePlan.updateDependency(${dep.id}, 'name', this.value)">
                    <button class="item-action-btn delete" onclick="window.releasePlan.deleteDependency(${dep.id})">Delete</button>
                </div>
                <div class="form-grid">
                    <select onchange="window.releasePlan.updateDependency(${dep.id}, 'type', this.value)">
                        <option value="internal" ${dep.type === 'internal' ? 'selected' : ''}>Internal</option>
                        <option value="external" ${dep.type === 'external' ? 'selected' : ''}>External</option>
                        <option value="blocker" ${dep.type === 'blocker' ? 'selected' : ''}>Blocker</option>
                    </select>
                    <select onchange="window.releasePlan.updateDependency(${dep.id}, 'status', this.value)">
                        <option value="not-started" ${dep.status === 'not-started' ? 'selected' : ''}>Not Started</option>
                        <option value="in-progress" ${dep.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                        <option value="completed" ${dep.status === 'completed' ? 'selected' : ''}>Completed</option>
                        <option value="blocked" ${dep.status === 'blocked' ? 'selected' : ''}>Blocked</option>
                    </select>
                    <input type="text" placeholder="Owner" value="${dep.owner}" onchange="window.releasePlan.updateDependency(${dep.id}, 'owner', this.value)">
                </div>
                <textarea placeholder="Description" onchange="window.releasePlan.updateDependency(${dep.id}, 'description', this.value)">${dep.description}</textarea>
            </div>
        `).join('');
    }

    renderTeam() {
        const container = document.getElementById('teamContainer');
        container.innerHTML = this.team.map(member => `
            <div class="team-member-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${member.name}" onchange="window.releasePlan.updateTeamMember(${member.id}, 'name', this.value)">
                    <button class="item-action-btn delete" onclick="window.releasePlan.deleteTeamMember(${member.id})">Delete</button>
                </div>
                <div class="form-grid">
                    <input type="text" placeholder="Role" value="${member.role}" onchange="window.releasePlan.updateTeamMember(${member.id}, 'role', this.value)">
                    <input type="text" placeholder="Allocation" value="${member.allocation}" onchange="window.releasePlan.updateTeamMember(${member.id}, 'allocation', this.value)">
                </div>
                <textarea placeholder="Responsibility" onchange="window.releasePlan.updateTeamMember(${member.id}, 'responsibility', this.value)">${member.responsibility}</textarea>
            </div>
        `).join('');
    }

    renderCommunications() {
        const container = document.getElementById('communicationContainer');
        container.innerHTML = this.communications.map(comm => `
            <div class="communication-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${comm.type}" onchange="window.releasePlan.updateCommunication(${comm.id}, 'type', this.value)">
                    <button class="item-action-btn delete" onclick="window.releasePlan.deleteCommunication(${comm.id})">Delete</button>
                </div>
                <div class="form-grid">
                    <input type="text" placeholder="Audience" value="${comm.audience}" onchange="window.releasePlan.updateCommunication(${comm.id}, 'audience', this.value)">
                    <input type="text" placeholder="Frequency" value="${comm.frequency}" onchange="window.releasePlan.updateCommunication(${comm.id}, 'frequency', this.value)">
                    <input type="text" placeholder="Owner" value="${comm.owner}" onchange="window.releasePlan.updateCommunication(${comm.id}, 'owner', this.value)">
                    <input type="text" placeholder="Channel" value="${comm.channel}" onchange="window.releasePlan.updateCommunication(${comm.id}, 'channel', this.value)">
                </div>
            </div>
        `).join('');
    }

    renderRisks() {
        const container = document.getElementById('risksContainer');
        container.innerHTML = this.risks.map(risk => `
            <div class="risk-item">
                <div class="item-header">
                    <input type="text" class="item-title" value="${risk.name}" onchange="window.releasePlan.updateRisk(${risk.id}, 'name', this.value)">
                    <span class="risk-badge ${risk.level}">${risk.level}</span>
                    <button class="item-action-btn delete" onclick="window.releasePlan.deleteRisk(${risk.id})">Delete</button>
                </div>
                <div class="form-grid">
                    <select onchange="window.releasePlan.updateRisk(${risk.id}, 'level', this.value)">
                        <option value="low" ${risk.level === 'low' ? 'selected' : ''}>Low</option>
                        <option value="medium" ${risk.level === 'medium' ? 'selected' : ''}>Medium</option>
                        <option value="high" ${risk.level === 'high' ? 'selected' : ''}>High</option>
                    </select>
                    <input type="text" placeholder="Owner" value="${risk.owner}" onchange="window.releasePlan.updateRisk(${risk.id}, 'owner', this.value)">
                </div>
                <textarea placeholder="Impact" onchange="window.releasePlan.updateRisk(${risk.id}, 'impact', this.value)">${risk.impact}</textarea>
                <textarea placeholder="Mitigation" onchange="window.releasePlan.updateRisk(${risk.id}, 'mitigation', this.value)">${risk.mitigation}</textarea>
            </div>
        `).join('');
    }

    renderTimeline() {
        const canvas = document.getElementById('timelineCanvas');
        canvas.innerHTML = '<div class="timeline-bar"></div>';
        // Timeline rendering logic would go here
    }

    // Update methods
    updateMilestone(id, field, value) {
        const milestone = this.milestones.find(m => m.id === id);
        if (milestone) {
            milestone[field] = value;
            this.autoSave();
        }
    }

    updateFeature(id, field, value) {
        const feature = this.features.find(f => f.id === id);
        if (feature) {
            feature[field] = value;
            this.autoSave();
        }
    }

    updateDependency(id, field, value) {
        const dependency = this.dependencies.find(d => d.id === id);
        if (dependency) {
            dependency[field] = value;
            this.autoSave();
        }
    }

    updateTeamMember(id, field, value) {
        const member = this.team.find(m => m.id === id);
        if (member) {
            member[field] = value;
            this.autoSave();
        }
    }

    updateCommunication(id, field, value) {
        const comm = this.communications.find(c => c.id === id);
        if (comm) {
            comm[field] = value;
            this.autoSave();
        }
    }

    updateRisk(id, field, value) {
        const risk = this.risks.find(r => r.id === id);
        if (risk) {
            risk[field] = value;
            if (field === 'level') {
                this.updateRiskCounts();
                this.renderRisks();
            }
            this.autoSave();
        }
    }

    // Delete methods
    deleteMilestone(id) {
        this.milestones = this.milestones.filter(m => m.id !== id);
        this.renderMilestones();
        this.autoSave();
    }

    deleteFeature(id) {
        this.features = this.features.filter(f => f.id !== id);
        this.renderFeatures();
        this.autoSave();
    }

    deleteDependency(id) {
        this.dependencies = this.dependencies.filter(d => d.id !== id);
        this.renderDependencies();
        this.autoSave();
    }

    deleteTeamMember(id) {
        this.team = this.team.filter(m => m.id !== id);
        this.renderTeam();
        this.autoSave();
    }

    deleteCommunication(id) {
        this.communications = this.communications.filter(c => c.id !== id);
        this.renderCommunications();
        this.autoSave();
    }

    deleteRisk(id) {
        this.risks = this.risks.filter(r => r.id !== id);
        this.renderRisks();
        this.updateRiskCounts();
        this.autoSave();
    }

    // Filter methods
    filterFeatures() {
        const priorityFilter = document.getElementById('priorityFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;
        
        const items = document.querySelectorAll('.feature-item');
        items.forEach(item => {
            const priority = item.querySelector('.priority-badge').textContent;
            const status = item.querySelector('select:nth-of-type(2)').value;
            
            const showPriority = !priorityFilter || priority === priorityFilter;
            const showStatus = !statusFilter || status === statusFilter;
            
            item.style.display = (showPriority && showStatus) ? 'block' : 'none';
        });
    }

    filterDependencies(type) {
        // Update active button
        document.querySelectorAll('.dep-type-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-type="${type}"]`).classList.add('active');

        const items = document.querySelectorAll('.dependency-item');
        items.forEach(item => {
            const depType = item.querySelector('select').value;
            const show = type === 'all' || 
                       (type === 'blocker' && depType === 'blocker') ||
                       (type === 'external' && depType === 'external') ||
                       (type === 'internal' && depType === 'internal');
            
            item.style.display = show ? 'block' : 'none';
        });
    }

    updateRiskCounts() {
        const counts = { high: 0, medium: 0, low: 0 };
        this.risks.forEach(risk => {
            counts[risk.level] = (counts[risk.level] || 0) + 1;
        });
        
        const riskCountsElement = document.getElementById('riskCounts');
        if (riskCountsElement) {
            riskCountsElement.innerHTML = `
                <span class="risk-badge high">High: ${counts.high}</span>
                <span class="risk-badge medium">Medium: ${counts.medium}</span>
                <span class="risk-badge low">Low: ${counts.low}</span>
            `;
        }
    }

    displayPlan(planHTML) {
        const outputSection = document.getElementById('outputSection');
        const planContent = document.getElementById('planContent');
        
        if (outputSection && planContent) {
            planContent.innerHTML = planHTML;
            outputSection.style.display = 'block';
            outputSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Export functions
    exportToText() {
        const content = document.getElementById('planContent');
        if (!content) {
            this.showToast('No plan to export', 'error');
            return;
        }
        
        const textContent = content.innerText;
        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `release-plan-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Plan exported as text file', 'success');
    }

    exportToHTML() {
        const content = document.getElementById('planContent');
        if (!content) {
            this.showToast('No plan to export', 'error');
            return;
        }
        
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Release Plan</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
                    h1, h2, h3 { color: #333; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { padding: 12px; border: 1px solid #ddd; text-align: left; }
                    th { background-color: #f2f2f2; }
                    .priority-badge, .status-badge, .risk-badge { padding: 2px 6px; border-radius: 3px; font-size: 0.8em; }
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
        a.download = `release-plan-${Date.now()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Plan exported as HTML file', 'success');
    }

    exportToPDF() {
        this.showToast('PDF export feature coming soon', 'info');
    }

    printPlan() {
        const content = document.getElementById('planContent');
        if (!content) {
            this.showToast('No plan to print', 'error');
            return;
        }
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Release Plan</title>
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
            milestones: this.milestones,
            features: this.features,
            dependencies: this.dependencies,
            team: this.team,
            communications: this.communications,
            risks: this.risks
        };
        localStorage.setItem('releasePlanData', JSON.stringify(data));
    }

    savePlan() {
        this.autoSave();
        this.showToast('Release plan saved locally', 'success');
    }

    loadSavedData() {
        const savedData = localStorage.getItem('releasePlanData');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.currentType = data.type || 'major';
                this.milestones = data.milestones || [];
                this.features = data.features || [];
                this.dependencies = data.dependencies || [];
                this.team = data.team || [];
                this.communications = data.communications || [];
                this.risks = data.risks || [];
                
                // Update UI
                this.switchType(this.currentType);
                this.renderMilestones();
                this.renderFeatures();
                this.renderDependencies();
                this.renderTeam();
                this.renderCommunications();
                this.renderRisks();
                this.updateRiskCounts();
                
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
window.addMilestone = () => window.releasePlan.addMilestone();
window.addFeature = () => window.releasePlan.addFeature();
window.addDependency = () => window.releasePlan.addDependency();
window.addTeamMember = () => window.releasePlan.addTeamMember();
window.addCommunication = () => window.releasePlan.addCommunication();
window.addRisk = () => window.releasePlan.addRisk();

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.releasePlan = new ReleasePlan();
});
