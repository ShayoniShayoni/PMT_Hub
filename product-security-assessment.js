// Product Security Assessment JavaScript
class ProductSecurityAssessment {
    constructor() {
        this.currentType = 'comprehensive';
        this.assessmentData = {};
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
        const generateBtn = document.getElementById('generateAssessment');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateAssessment());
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

        // Save button
        const saveBtn = document.getElementById('saveAssessment');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveAssessment());
        }

        // Print button
        const printBtn = document.getElementById('printAssessment');
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printAssessment());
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
        this.showToast('Assessment type changed', 'info');
    }

    updateUIForType(type) {
        // Hide all sections first
        document.querySelectorAll('.assessment-section').forEach(section => {
            section.style.display = 'none';
        });

        // Show sections based on type
        if (type === 'comprehensive') {
            document.querySelectorAll('.assessment-section').forEach(section => {
                section.style.display = 'block';
            });
        } else if (type === 'quick') {
            document.getElementById('productInfo').style.display = 'block';
            document.getElementById('technicalArchitecture').style.display = 'block';
            document.getElementById('authentication').style.display = 'block';
            document.getElementById('dataProtection').style.display = 'block';
        } else if (type === 'compliance') {
            document.getElementById('productInfo').style.display = 'block';
            document.getElementById('compliance').style.display = 'block';
            document.getElementById('dataProtection').style.display = 'block';
            document.getElementById('monitoring').style.display = 'block';
        }
    }

    collectFormData() {
        const data = {
            type: this.currentType,
            timestamp: new Date().toISOString(),
            productInfo: {},
            assessment: {}
        };

        // Collect product information
        const productForm = document.getElementById('productForm');
        if (productForm) {
            const formData = new FormData(productForm);
            for (let [key, value] of formData.entries()) {
                data.productInfo[key] = value;
            }
        }

        // Collect assessment data from visible sections
        const visibleSections = document.querySelectorAll('.assessment-section[style*="block"], .assessment-section:not([style*="none"])');
        visibleSections.forEach(section => {
            const sectionId = section.id;
            if (sectionId && sectionId !== 'productInfo') {
                data.assessment[sectionId] = {};
                
                const inputs = section.querySelectorAll('input, select, textarea');
                inputs.forEach(input => {
                    if (input.type === 'checkbox') {
                        data.assessment[sectionId][input.name] = input.checked;
                    } else if (input.type === 'radio') {
                        if (input.checked) {
                            data.assessment[sectionId][input.name] = input.value;
                        }
                    } else if (input.multiple) {
                        const selectedOptions = Array.from(input.selectedOptions).map(option => option.value);
                        data.assessment[sectionId][input.name] = selectedOptions;
                    } else {
                        data.assessment[sectionId][input.name] = input.value;
                    }
                });
            }
        });

        return data;
    }

    generateAssessment() {
        const data = this.collectFormData();
        
        if (!data.productInfo.productName) {
            this.showToast('Please enter a product name', 'error');
            return;
        }

        const generateBtn = document.getElementById('generateAssessment');
        generateBtn.innerHTML = '<div class="btn-loading"><div class="spinner"></div><span>Generating Assessment...</span></div>';
        generateBtn.disabled = true;

        // Simulate processing time
        setTimeout(() => {
            const assessment = this.createAssessmentDocument(data);
            this.displayAssessment(assessment);
            
            generateBtn.innerHTML = '<i class="fas fa-shield-alt"></i> Generate Security Assessment';
            generateBtn.disabled = false;
            
            this.showToast('Security assessment generated successfully!', 'success');
        }, 2000);
    }

    createAssessmentDocument(data) {
        const { productInfo, assessment } = data;
        const timestamp = new Date().toLocaleString();
        
        let html = `
            <div class="assessment-document">
                <h1>Product Security Assessment Report</h1>
                
                <div style="text-align: center; margin-bottom: 32px; color: #94a3b8;">
                    <p><strong>Product:</strong> ${productInfo.productName || 'N/A'}</p>
                    <p><strong>Version:</strong> ${productInfo.productVersion || 'N/A'}</p>
                    <p><strong>Assessment Type:</strong> ${this.currentType.charAt(0).toUpperCase() + this.currentType.slice(1)}</p>
                    <p><strong>Generated:</strong> ${timestamp}</p>
                </div>

                <h2><i class="fas fa-info-circle"></i> Executive Summary</h2>
                <p>This security assessment evaluates the security posture of <strong>${productInfo.productName}</strong> across multiple dimensions including technical architecture, authentication mechanisms, data protection, network security, application security, monitoring capabilities, and regulatory compliance.</p>
                
                ${this.generateProductOverview(productInfo)}
                ${this.generateSecurityAnalysis(assessment)}
                ${this.generateRiskAssessment(assessment)}
                ${this.generateComplianceStatus(assessment)}
                ${this.generateRecommendations(assessment)}
                ${this.generateSecurityChecklist(assessment)}
                ${this.generateConclusion(data)}
            </div>
        `;

        return html;
    }

    generateProductOverview(productInfo) {
        return `
            <h2><i class="fas fa-cube"></i> Product Overview</h2>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; margin: 16px 0;">
                <h3>Basic Information</h3>
                <ul>
                    <li><strong>Product Name:</strong> ${productInfo.productName || 'N/A'}</li>
                    <li><strong>Version:</strong> ${productInfo.productVersion || 'N/A'}</li>
                    <li><strong>Product Type:</strong> ${productInfo.productType || 'N/A'}</li>
                    <li><strong>Environment:</strong> ${productInfo.environment || 'N/A'}</li>
                    <li><strong>Description:</strong> ${productInfo.productDescription || 'No description provided'}</li>
                </ul>
            </div>
        `;
    }

    generateSecurityAnalysis(assessment) {
        let analysis = `<h2><i class="fas fa-search"></i> Security Analysis</h2>`;
        
        if (assessment.technicalArchitecture) {
            analysis += this.generateArchitectureAnalysis(assessment.technicalArchitecture);
        }
        
        if (assessment.authentication) {
            analysis += this.generateAuthenticationAnalysis(assessment.authentication);
        }
        
        if (assessment.dataProtection) {
            analysis += this.generateDataProtectionAnalysis(assessment.dataProtection);
        }
        
        if (assessment.networkSecurity) {
            analysis += this.generateNetworkSecurityAnalysis(assessment.networkSecurity);
        }
        
        if (assessment.applicationSecurity) {
            analysis += this.generateApplicationSecurityAnalysis(assessment.applicationSecurity);
        }
        
        if (assessment.monitoring) {
            analysis += this.generateMonitoringAnalysis(assessment.monitoring);
        }

        return analysis;
    }

    generateArchitectureAnalysis(arch) {
        const deploymentModel = arch.deploymentModel || 'Not specified';
        const architecture = arch.architecture || 'Not specified';
        const securityFramework = arch.securityFramework || 'Not specified';
        
        let securityLevel = this.calculateSecurityLevel([deploymentModel, architecture, securityFramework]);
        
        return `
            <h3><i class="fas fa-sitemap"></i> Technical Architecture</h3>
            <div class="security-analysis-section">
                <p><strong>Deployment Model:</strong> ${deploymentModel}</p>
                <p><strong>Architecture Type:</strong> ${architecture}</p>
                <p><strong>Security Framework:</strong> ${securityFramework}</p>
                <p><strong>Security Level:</strong> <span class="security-level ${securityLevel.class}">${securityLevel.text}</span></p>
                <div class="recommendations">
                    <h4>Architecture Recommendations:</h4>
                    <ul>
                        <li>Implement zero-trust architecture principles</li>
                        <li>Use secure-by-design patterns</li>
                        <li>Regular architecture security reviews</li>
                    </ul>
                </div>
            </div>
        `;
    }

    generateAuthenticationAnalysis(auth) {
        const authMethods = auth.authMethods || [];
        const mfaEnabled = auth.mfaEnabled === 'yes';
        const ssoIntegration = auth.ssoIntegration || 'Not specified';
        
        let securityScore = 0;
        if (authMethods.includes('oauth2') || authMethods.includes('saml')) securityScore += 30;
        if (mfaEnabled) securityScore += 40;
        if (ssoIntegration !== 'none') securityScore += 20;
        if (authMethods.includes('biometric')) securityScore += 10;
        
        let securityLevel = this.getSecurityLevelFromScore(securityScore);
        
        return `
            <h3><i class="fas fa-key"></i> Authentication & Authorization</h3>
            <div class="security-analysis-section">
                <p><strong>Authentication Methods:</strong> ${authMethods.join(', ') || 'Not specified'}</p>
                <p><strong>Multi-Factor Authentication:</strong> ${mfaEnabled ? 'Enabled' : 'Disabled'}</p>
                <p><strong>SSO Integration:</strong> ${ssoIntegration}</p>
                <p><strong>Security Score:</strong> ${securityScore}/100</p>
                <p><strong>Security Level:</strong> <span class="security-level ${securityLevel.class}">${securityLevel.text}</span></p>
                <div class="recommendations">
                    <h4>Authentication Recommendations:</h4>
                    <ul>
                        <li>${!mfaEnabled ? 'Implement Multi-Factor Authentication' : 'MFA is properly configured'}</li>
                        <li>Use strong password policies</li>
                        <li>Implement session management best practices</li>
                        <li>Regular access reviews</li>
                    </ul>
                </div>
            </div>
        `;
    }

    generateDataProtectionAnalysis(data) {
        const encryptionAtRest = data.encryptionAtRest === 'yes';
        const encryptionInTransit = data.encryptionInTransit === 'yes';
        const dataClassification = data.dataClassification || 'Not specified';
        const backupStrategy = data.backupStrategy || 'Not specified';
        
        let securityScore = 0;
        if (encryptionAtRest) securityScore += 35;
        if (encryptionInTransit) securityScore += 35;
        if (dataClassification !== 'none') securityScore += 20;
        if (backupStrategy !== 'none') securityScore += 10;
        
        let securityLevel = this.getSecurityLevelFromScore(securityScore);
        
        return `
            <h3><i class="fas fa-shield-alt"></i> Data Protection</h3>
            <div class="security-analysis-section">
                <p><strong>Encryption at Rest:</strong> ${encryptionAtRest ? 'Implemented' : 'Not Implemented'}</p>
                <p><strong>Encryption in Transit:</strong> ${encryptionInTransit ? 'Implemented' : 'Not Implemented'}</p>
                <p><strong>Data Classification:</strong> ${dataClassification}</p>
                <p><strong>Backup Strategy:</strong> ${backupStrategy}</p>
                <p><strong>Security Score:</strong> ${securityScore}/100</p>
                <p><strong>Security Level:</strong> <span class="security-level ${securityLevel.class}">${securityLevel.text}</span></p>
                <div class="recommendations">
                    <h4>Data Protection Recommendations:</h4>
                    <ul>
                        <li>${!encryptionAtRest ? 'Implement encryption at rest' : 'Encryption at rest is properly configured'}</li>
                        <li>${!encryptionInTransit ? 'Implement encryption in transit' : 'Encryption in transit is properly configured'}</li>
                        <li>Implement data loss prevention (DLP) controls</li>
                        <li>Regular data backup testing</li>
                    </ul>
                </div>
            </div>
        `;
    }

    generateNetworkSecurityAnalysis(network) {
        const firewallConfig = network.firewallConfig === 'yes';
        const networkSegmentation = network.networkSegmentation === 'yes';
        const vpnAccess = network.vpnAccess === 'yes';
        const ddosProtection = network.ddosProtection === 'yes';
        
        let securityScore = 0;
        if (firewallConfig) securityScore += 25;
        if (networkSegmentation) securityScore += 30;
        if (vpnAccess) securityScore += 25;
        if (ddosProtection) securityScore += 20;
        
        let securityLevel = this.getSecurityLevelFromScore(securityScore);
        
        return `
            <h3><i class="fas fa-network-wired"></i> Network Security</h3>
            <div class="security-analysis-section">
                <p><strong>Firewall Configuration:</strong> ${firewallConfig ? 'Configured' : 'Not Configured'}</p>
                <p><strong>Network Segmentation:</strong> ${networkSegmentation ? 'Implemented' : 'Not Implemented'}</p>
                <p><strong>VPN Access:</strong> ${vpnAccess ? 'Available' : 'Not Available'}</p>
                <p><strong>DDoS Protection:</strong> ${ddosProtection ? 'Enabled' : 'Disabled'}</p>
                <p><strong>Security Score:</strong> ${securityScore}/100</p>
                <p><strong>Security Level:</strong> <span class="security-level ${securityLevel.class}">${securityLevel.text}</span></p>
            </div>
        `;
    }

    generateApplicationSecurityAnalysis(app) {
        const secureCodeReview = app.secureCodeReview === 'yes';
        const vulnerabilityScanning = app.vulnerabilityScanning === 'yes';
        const securityTesting = app.securityTesting === 'yes';
        const dependencyManagement = app.dependencyManagement === 'yes';
        
        let securityScore = 0;
        if (secureCodeReview) securityScore += 25;
        if (vulnerabilityScanning) securityScore += 25;
        if (securityTesting) securityScore += 25;
        if (dependencyManagement) securityScore += 25;
        
        let securityLevel = this.getSecurityLevelFromScore(securityScore);
        
        return `
            <h3><i class="fas fa-code"></i> Application Security</h3>
            <div class="security-analysis-section">
                <p><strong>Secure Code Review:</strong> ${secureCodeReview ? 'Implemented' : 'Not Implemented'}</p>
                <p><strong>Vulnerability Scanning:</strong> ${vulnerabilityScanning ? 'Enabled' : 'Disabled'}</p>
                <p><strong>Security Testing:</strong> ${securityTesting ? 'Performed' : 'Not Performed'}</p>
                <p><strong>Dependency Management:</strong> ${dependencyManagement ? 'Managed' : 'Not Managed'}</p>
                <p><strong>Security Score:</strong> ${securityScore}/100</p>
                <p><strong>Security Level:</strong> <span class="security-level ${securityLevel.class}">${securityLevel.text}</span></p>
            </div>
        `;
    }

    generateMonitoringAnalysis(monitoring) {
        const loggingEnabled = monitoring.loggingEnabled === 'yes';
        const alertingSystem = monitoring.alertingSystem === 'yes';
        const incidentResponse = monitoring.incidentResponse === 'yes';
        const securityMetrics = monitoring.securityMetrics === 'yes';
        
        let securityScore = 0;
        if (loggingEnabled) securityScore += 25;
        if (alertingSystem) securityScore += 25;
        if (incidentResponse) securityScore += 25;
        if (securityMetrics) securityScore += 25;
        
        let securityLevel = this.getSecurityLevelFromScore(securityScore);
        
        return `
            <h3><i class="fas fa-chart-line"></i> Monitoring & Logging</h3>
            <div class="security-analysis-section">
                <p><strong>Security Logging:</strong> ${loggingEnabled ? 'Enabled' : 'Disabled'}</p>
                <p><strong>Alerting System:</strong> ${alertingSystem ? 'Configured' : 'Not Configured'}</p>
                <p><strong>Incident Response:</strong> ${incidentResponse ? 'Established' : 'Not Established'}</p>
                <p><strong>Security Metrics:</strong> ${securityMetrics ? 'Tracked' : 'Not Tracked'}</p>
                <p><strong>Security Score:</strong> ${securityScore}/100</p>
                <p><strong>Security Level:</strong> <span class="security-level ${securityLevel.class}">${securityLevel.text}</span></p>
            </div>
        `;
    }

    generateRiskAssessment(assessment) {
        const risks = this.identifySecurityRisks(assessment);
        
        let riskMatrix = '<div class="risk-matrix">';
        risks.forEach(risk => {
            riskMatrix += `
                <div class="risk-item">
                    <h4>${risk.name} <span class="security-level ${risk.level}">${risk.level}</span></h4>
                    <p>${risk.description}</p>
                </div>
            `;
        });
        riskMatrix += '</div>';
        
        return `
            <h2><i class="fas fa-exclamation-triangle"></i> Risk Assessment</h2>
            <p>The following security risks have been identified based on the assessment data:</p>
            ${riskMatrix}
        `;
    }

    generateComplianceStatus(assessment) {
        const compliance = assessment.compliance || {};
        const standards = ['gdpr', 'hipaa', 'pciDss', 'sox', 'iso27001'];
        
        let complianceHtml = `
            <h2><i class="fas fa-clipboard-check"></i> Compliance Status</h2>
            <div class="compliance-status">
        `;
        
        standards.forEach(standard => {
            const status = compliance[standard] || 'unknown';
            const statusClass = status === 'compliant' ? 'compliant' : 
                              status === 'partial' ? 'partial' : 'non-compliant';
            const statusText = status.charAt(0).toUpperCase() + status.slice(1);
            
            complianceHtml += `
                <div class="compliance-item">
                    <span class="compliance-name">${standard.toUpperCase()}</span>
                    <span class="compliance-score ${statusClass}">${statusText}</span>
                </div>
            `;
        });
        
        complianceHtml += '</div>';
        return complianceHtml;
    }

    generateRecommendations(assessment) {
        const recommendations = this.generateSecurityRecommendations(assessment);
        
        let recHtml = `
            <h2><i class="fas fa-lightbulb"></i> Security Recommendations</h2>
            <div class="recommendations">
                <h3>Priority Actions</h3>
        `;
        
        recommendations.forEach(rec => {
            recHtml += `
                <div class="recommendation-item">
                    <div class="recommendation-priority ${rec.priority}">${rec.priority} Priority</div>
                    <strong>${rec.title}</strong>
                    <p>${rec.description}</p>
                </div>
            `;
        });
        
        recHtml += '</div>';
        return recHtml;
    }

    generateSecurityChecklist(assessment) {
        const checklist = this.createSecurityChecklist(assessment);
        
        let checklistHtml = `
            <h2><i class="fas fa-tasks"></i> Security Checklist</h2>
            <div class="security-checklist">
        `;
        
        checklist.forEach(item => {
            checklistHtml += `
                <div class="checklist-item">
                    <div class="checklist-status ${item.status}">${item.status === 'pass' ? '✓' : item.status === 'fail' ? '✗' : '?'}</div>
                    <span>${item.description}</span>
                </div>
            `;
        });
        
        checklistHtml += '</div>';
        return checklistHtml;
    }

    generateConclusion(data) {
        const overallScore = this.calculateOverallSecurityScore(data.assessment);
        const level = this.getSecurityLevelFromScore(overallScore);
        
        return `
            <h2><i class="fas fa-flag-checkered"></i> Conclusion</h2>
            <div style="background: rgba(15, 23, 42, 0.8); padding: 20px; border-radius: 8px; border-left: 4px solid #60a5fa;">
                <p><strong>Overall Security Score:</strong> ${overallScore}/100</p>
                <p><strong>Security Level:</strong> <span class="security-level ${level.class}">${level.text}</span></p>
                <p>This assessment provides a comprehensive overview of the current security posture. 
                Follow the recommendations to improve security and ensure compliance with relevant standards.</p>
                <p><strong>Next Steps:</strong></p>
                <ul>
                    <li>Address high-priority security recommendations</li>
                    <li>Implement missing security controls</li>
                    <li>Schedule regular security assessments</li>
                    <li>Update security documentation</li>
                </ul>
            </div>
        `;
    }

    // Helper Methods
    calculateSecurityLevel(factors) {
        const score = factors.filter(f => f && f !== 'Not specified' && f !== 'none').length / factors.length * 100;
        return this.getSecurityLevelFromScore(score);
    }

    getSecurityLevelFromScore(score) {
        if (score >= 80) return { class: 'high', text: 'High' };
        if (score >= 60) return { class: 'medium', text: 'Medium' };
        if (score >= 40) return { class: 'low', text: 'Low' };
        return { class: 'critical', text: 'Critical' };
    }

    calculateOverallSecurityScore(assessment) {
        let totalScore = 0;
        let categories = 0;
        
        Object.keys(assessment).forEach(category => {
            if (category !== 'compliance') {
                const categoryData = assessment[category];
                let categoryScore = 0;
                let factors = 0;
                
                Object.values(categoryData).forEach(value => {
                    if (typeof value === 'boolean') {
                        categoryScore += value ? 20 : 0;
                        factors++;
                    } else if (value === 'yes') {
                        categoryScore += 20;
                        factors++;
                    } else if (value && value !== 'none' && value !== 'Not specified') {
                        categoryScore += 10;
                        factors++;
                    }
                });
                
                if (factors > 0) {
                    totalScore += (categoryScore / factors) * 20;
                    categories++;
                }
            }
        });
        
        return categories > 0 ? Math.round(totalScore / categories) : 0;
    }

    identifySecurityRisks(assessment) {
        const risks = [];
        
        // Authentication risks
        const auth = assessment.authentication || {};
        if (auth.mfaEnabled !== 'yes') {
            risks.push({
                name: 'Weak Authentication',
                level: 'high',
                description: 'Multi-factor authentication is not enabled, increasing risk of unauthorized access.'
            });
        }
        
        // Data protection risks
        const data = assessment.dataProtection || {};
        if (data.encryptionAtRest !== 'yes') {
            risks.push({
                name: 'Data Exposure',
                level: 'high',
                description: 'Data at rest is not encrypted, posing risk of data breach if storage is compromised.'
            });
        }
        
        // Network security risks
        const network = assessment.networkSecurity || {};
        if (network.firewallConfig !== 'yes') {
            risks.push({
                name: 'Network Vulnerability',
                level: 'medium',
                description: 'Firewall is not properly configured, potentially allowing unauthorized network access.'
            });
        }
        
        // Application security risks
        const app = assessment.applicationSecurity || {};
        if (app.vulnerabilityScanning !== 'yes') {
            risks.push({
                name: 'Undetected Vulnerabilities',
                level: 'medium',
                description: 'Regular vulnerability scanning is not performed, potentially leaving security gaps undetected.'
            });
        }
        
        return risks;
    }

    generateSecurityRecommendations(assessment) {
        const recommendations = [];
        
        // High priority recommendations
        const auth = assessment.authentication || {};
        if (auth.mfaEnabled !== 'yes') {
            recommendations.push({
                priority: 'high',
                title: 'Implement Multi-Factor Authentication',
                description: 'Enable MFA for all user accounts to significantly reduce the risk of unauthorized access.'
            });
        }
        
        const data = assessment.dataProtection || {};
        if (data.encryptionAtRest !== 'yes') {
            recommendations.push({
                priority: 'high',
                title: 'Enable Encryption at Rest',
                description: 'Implement encryption for all data stored in databases and file systems.'
            });
        }
        
        // Medium priority recommendations
        const network = assessment.networkSecurity || {};
        if (network.networkSegmentation !== 'yes') {
            recommendations.push({
                priority: 'medium',
                title: 'Implement Network Segmentation',
                description: 'Segment the network to limit the scope of potential security breaches.'
            });
        }
        
        // Low priority recommendations
        const monitoring = assessment.monitoring || {};
        if (monitoring.securityMetrics !== 'yes') {
            recommendations.push({
                priority: 'low',
                title: 'Establish Security Metrics',
                description: 'Implement security metrics tracking to monitor and improve security posture over time.'
            });
        }
        
        return recommendations;
    }

    createSecurityChecklist(assessment) {
        const checklist = [
            {
                description: 'Multi-factor authentication enabled',
                status: (assessment.authentication?.mfaEnabled === 'yes') ? 'pass' : 'fail'
            },
            {
                description: 'Data encryption at rest implemented',
                status: (assessment.dataProtection?.encryptionAtRest === 'yes') ? 'pass' : 'fail'
            },
            {
                description: 'Data encryption in transit implemented',
                status: (assessment.dataProtection?.encryptionInTransit === 'yes') ? 'pass' : 'fail'
            },
            {
                description: 'Firewall properly configured',
                status: (assessment.networkSecurity?.firewallConfig === 'yes') ? 'pass' : 'fail'
            },
            {
                description: 'Regular vulnerability scanning performed',
                status: (assessment.applicationSecurity?.vulnerabilityScanning === 'yes') ? 'pass' : 'fail'
            },
            {
                description: 'Security logging enabled',
                status: (assessment.monitoring?.loggingEnabled === 'yes') ? 'pass' : 'fail'
            },
            {
                description: 'Incident response plan established',
                status: (assessment.monitoring?.incidentResponse === 'yes') ? 'pass' : 'fail'
            }
        ];
        
        return checklist;
    }

    displayAssessment(assessmentHTML) {
        const outputSection = document.getElementById('outputSection');
        const assessmentContent = document.getElementById('assessmentContent');
        
        if (outputSection && assessmentContent) {
            assessmentContent.innerHTML = assessmentHTML;
            outputSection.style.display = 'block';
            outputSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Export Functions
    exportToText() {
        const content = document.getElementById('assessmentContent');
        if (!content) {
            this.showToast('No assessment to export', 'error');
            return;
        }
        
        const textContent = content.innerText;
        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `security-assessment-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Assessment exported as text file', 'success');
    }

    exportToHTML() {
        const content = document.getElementById('assessmentContent');
        if (!content) {
            this.showToast('No assessment to export', 'error');
            return;
        }
        
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Security Assessment Report</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
                    h1, h2, h3 { color: #333; }
                    .security-level { padding: 4px 8px; border-radius: 4px; font-weight: bold; }
                    .security-level.high { background: #d4edda; color: #155724; }
                    .security-level.medium { background: #fff3cd; color: #856404; }
                    .security-level.low { background: #f8d7da; color: #721c24; }
                    .security-level.critical { background: #f5c6cb; color: #491217; }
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
        a.download = `security-assessment-${Date.now()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Assessment exported as HTML file', 'success');
    }

    exportToPDF() {
        this.showToast('PDF export feature coming soon', 'info');
    }

    printAssessment() {
        const content = document.getElementById('assessmentContent');
        if (!content) {
            this.showToast('No assessment to print', 'error');
            return;
        }
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Security Assessment Report</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
                    h1, h2, h3 { color: #333; page-break-after: avoid; }
                    .security-level { padding: 2px 6px; border-radius: 3px; font-weight: bold; }
                    .security-level.high { background: #d4edda; color: #155724; }
                    .security-level.medium { background: #fff3cd; color: #856404; }
                    .security-level.low { background: #f8d7da; color: #721c24; }
                    .security-level.critical { background: #f5c6cb; color: #491217; }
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

    // Save and Load Functions
    autoSave() {
        const data = this.collectFormData();
        localStorage.setItem('securityAssessmentData', JSON.stringify(data));
    }

    saveAssessment() {
        const data = this.collectFormData();
        localStorage.setItem('securityAssessmentData', JSON.stringify(data));
        this.showToast('Assessment data saved locally', 'success');
    }

    loadSavedData() {
        const savedData = localStorage.getItem('securityAssessmentData');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.populateForm(data);
                this.showToast('Saved data loaded', 'info');
            } catch (e) {
                console.error('Error loading saved data:', e);
            }
        }
    }

    populateForm(data) {
        // Populate product information
        if (data.productInfo) {
            Object.keys(data.productInfo).forEach(key => {
                const input = document.querySelector(`[name="${key}"]`);
                if (input) {
                    input.value = data.productInfo[key];
                }
            });
        }
        
        // Populate assessment data
        if (data.assessment) {
            Object.keys(data.assessment).forEach(sectionId => {
                const sectionData = data.assessment[sectionId];
                Object.keys(sectionData).forEach(fieldName => {
                    const input = document.querySelector(`[name="${fieldName}"]`);
                    if (input) {
                        if (input.type === 'checkbox') {
                            input.checked = sectionData[fieldName];
                        } else if (input.type === 'radio') {
                            if (input.value === sectionData[fieldName]) {
                                input.checked = true;
                            }
                        } else if (input.multiple) {
                            const values = sectionData[fieldName];
                            if (Array.isArray(values)) {
                                Array.from(input.options).forEach(option => {
                                    option.selected = values.includes(option.value);
                                });
                            }
                        } else {
                            input.value = sectionData[fieldName];
                        }
                    }
                });
            });
        }
        
        // Set the assessment type
        if (data.type) {
            this.switchType(data.type);
        }
    }

    // Toast Notification System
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

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new ProductSecurityAssessment();
});
