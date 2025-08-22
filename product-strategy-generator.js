// Product Strategy Generator JavaScript

class ProductStrategyGenerator {
    constructor() {
        this.currentMode = 'form';
        this.currentStep = 1;
        this.totalSteps = 6;
        this.init();
    }

    init() {
        this.setupModeSelector();
        this.setupFormListeners();
        this.setupWizardListeners();
        this.setupGenerateButtons();
        this.setupOutputActions();
        this.showFormMode();
    }

    setupModeSelector() {
        const modeBtns = document.querySelectorAll('.mode-btn');
        
        modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-mode');
                this.switchMode(mode);
            });
        });
    }

    switchMode(mode) {
        this.currentMode = mode;
        
        // Update button states
        const modeBtns = document.querySelectorAll('.mode-btn');
        modeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
        });
        
        // Show/hide sections
        if (mode === 'form') {
            this.showFormMode();
        } else {
            this.showGuidedMode();
        }
    }

    showFormMode() {
        document.getElementById('form-mode').style.display = 'block';
        document.getElementById('guided-mode').style.display = 'none';
    }

    showGuidedMode() {
        document.getElementById('form-mode').style.display = 'none';
        document.getElementById('guided-mode').style.display = 'block';
        this.updateWizardProgress();
    }

    setupFormListeners() {
        // Character count for text areas
        const textareas = document.querySelectorAll('textarea[maxlength]');
        textareas.forEach(textarea => {
            this.updateCharCount(textarea);
            textarea.addEventListener('input', () => this.updateCharCount(textarea));
        });

        // Initiative checkboxes
        const initiativeItems = document.querySelectorAll('.initiative-item');
        initiativeItems.forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    const checkbox = item.querySelector('input[type="checkbox"]');
                    checkbox.checked = !checkbox.checked;
                }
                this.enforceInitiativeLimit();
            });
        });

        // Positioning radio buttons
        const positioningItems = document.querySelectorAll('.positioning-item');
        positioningItems.forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.type !== 'radio') {
                    const radio = item.querySelector('input[type="radio"]');
                    radio.checked = true;
                }
            });
        });
    }

    updateCharCount(textarea) {
        const current = textarea.value.length;
        const max = textarea.getAttribute('maxlength');
        const countElement = textarea.parentNode.querySelector('.char-count');
        if (countElement) {
            countElement.textContent = `${current}/${max}`;
        }
    }

    enforceInitiativeLimit() {
        const checkboxes = document.querySelectorAll('.initiative-item input[type="checkbox"]');
        const checkedBoxes = document.querySelectorAll('.initiative-item input[type="checkbox"]:checked');
        
        if (checkedBoxes.length >= 5) {
            checkboxes.forEach(cb => {
                if (!cb.checked) {
                    cb.disabled = true;
                    cb.parentElement.style.opacity = '0.5';
                }
            });
        } else {
            checkboxes.forEach(cb => {
                cb.disabled = false;
                cb.parentElement.style.opacity = '1';
            });
        }
    }

    setupWizardListeners() {
        const nextBtn = document.getElementById('next-btn');
        const prevBtn = document.getElementById('prev-btn');

        nextBtn.addEventListener('click', () => this.nextStep());
        prevBtn.addEventListener('click', () => this.prevStep());
    }

    nextStep() {
        if (this.currentStep < this.totalSteps) {
            this.currentStep++;
            this.updateWizardStep();
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateWizardStep();
        }
    }

    updateWizardStep() {
        // Hide all steps
        document.querySelectorAll('.wizard-step').forEach(step => {
            step.classList.remove('active');
        });

        // Show current step
        document.querySelector(`[data-step="${this.currentStep}"]`).classList.add('active');

        // Update navigation buttons
        const nextBtn = document.getElementById('next-btn');
        const prevBtn = document.getElementById('prev-btn');
        const generateBtn = document.getElementById('generate-wizard-btn');

        prevBtn.style.display = this.currentStep > 1 ? 'block' : 'none';
        
        if (this.currentStep === this.totalSteps) {
            nextBtn.style.display = 'none';
            generateBtn.style.display = 'block';
        } else {
            nextBtn.style.display = 'block';
            generateBtn.style.display = 'none';
        }

        this.updateWizardProgress();
    }

    updateWizardProgress() {
        const progressFill = document.getElementById('progress-fill');
        const currentStepSpan = document.getElementById('current-step');
        const percentage = (this.currentStep / this.totalSteps) * 100;
        
        progressFill.style.width = `${percentage}%`;
        currentStepSpan.textContent = this.currentStep;
    }

    setupGenerateButtons() {
        const formGenerateBtn = document.getElementById('generate-form-btn');
        const wizardGenerateBtn = document.getElementById('generate-wizard-btn');
        
        if (formGenerateBtn) {
            formGenerateBtn.addEventListener('click', () => this.generateStrategy('form'));
        }
        
        if (wizardGenerateBtn) {
            wizardGenerateBtn.addEventListener('click', () => this.generateStrategy('guided'));
        }
    }

    async generateStrategy(mode = null) {
        const currentMode = mode || this.currentMode;
        const generateBtn = currentMode === 'form' 
            ? document.getElementById('generate-form-btn')
            : document.getElementById('generate-wizard-btn');
            
        if (!generateBtn) {
            console.error('Generate button not found');
            return;
        }
        
        const btnText = generateBtn.querySelector('.btn-text');
        const btnLoading = generateBtn.querySelector('.btn-loading');
        
        // Show loading state
        generateBtn.disabled = true;
        if (btnText) btnText.style.display = 'none';
        if (btnLoading) btnLoading.style.display = 'flex';

        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 2500));
            
            let strategyData;
            if (currentMode === 'form') {
                strategyData = this.generateFromForm();
            } else {
                strategyData = this.generateFromWizard();
            }
            
            this.displayStrategy(strategyData);
            this.showToast('Strategy document generated successfully!', 'success');
            
        } catch (error) {
            console.error('Error generating strategy:', error);
            this.showToast('Error generating strategy. Please try again.', 'error');
        } finally {
            // Reset button
            generateBtn.disabled = false;
            if (btnText) btnText.style.display = 'inline';
            if (btnLoading) btnLoading.style.display = 'none';
        }
    }

    generateFromForm() {
        // Collect form data
        const formData = {
            companyName: document.getElementById('company-name')?.value || 'Company Name',
            productName: document.getElementById('product-name')?.value || 'Product Name',
            industry: document.getElementById('industry')?.value || 'Technology',
            marketStage: document.getElementById('market-stage')?.value || 'Growth',
            productOverview: document.getElementById('product-overview')?.value || '',
            companyMission: document.getElementById('company-mission')?.value || '',
            productVision: document.getElementById('product-vision')?.value || '',
            visionTimeline: document.getElementById('vision-timeline')?.value || '3-years',
            strategicFocus: document.getElementById('strategic-focus')?.value || 'Growth',
            targetMarket: document.getElementById('target-market')?.value || '',
            marketSize: document.getElementById('market-size')?.value || '',
            customerPainPoints: document.getElementById('customer-pain-points')?.value || '',
            valueProposition: document.getElementById('value-proposition')?.value || '',
            mainCompetitors: document.getElementById('main-competitors')?.value || '',
            competitiveAdvantages: document.getElementById('competitive-advantages')?.value || '',
            competitiveThreats: document.getElementById('competitive-threats')?.value || '',
            positioning: document.querySelector('input[name="positioning"]:checked')?.value || 'differentiator',
            primaryGoals: document.getElementById('primary-goals')?.value || '',
            revenueTargets: document.getElementById('revenue-targets')?.value || '',
            userTargets: document.getElementById('user-targets')?.value || '',
            successMetrics: document.getElementById('success-metrics')?.value || '',
            initiativeDetails: document.getElementById('initiative-details')?.value || '',
            shortTermPriorities: document.getElementById('short-term-priorities')?.value || '',
            mediumTermPriorities: document.getElementById('medium-term-priorities')?.value || '',
            longTermPriorities: document.getElementById('long-term-priorities')?.value || ''
        };

        // Collect selected initiatives
        const selectedInitiatives = Array.from(document.querySelectorAll('.initiative-item input:checked'))
            .map(cb => cb.value);

        return this.generateStrategyContent(formData, selectedInitiatives);
    }

    generateFromWizard() {
        // Collect wizard data
        const wizardData = {
            companyName: document.getElementById('wizard-company')?.value || 'Company Name',
            productName: document.getElementById('wizard-product')?.value || 'Product Name',
            industry: 'Technology',
            marketStage: 'Growth',
            productOverview: document.getElementById('wizard-overview')?.value || '',
            companyMission: document.getElementById('wizard-mission')?.value || '',
            productVision: document.getElementById('wizard-vision')?.value || '',
            visionTimeline: '3-years',
            strategicFocus: 'Growth',
            targetMarket: document.getElementById('wizard-target-market')?.value || '',
            marketSize: '',
            customerPainPoints: document.getElementById('wizard-pain-points')?.value || '',
            valueProposition: document.getElementById('wizard-value-prop')?.value || '',
            mainCompetitors: document.getElementById('wizard-competitors')?.value || '',
            competitiveAdvantages: document.getElementById('wizard-advantages')?.value || '',
            competitiveThreats: document.getElementById('wizard-threats')?.value || '',
            positioning: 'differentiator',
            primaryGoals: document.getElementById('wizard-goals')?.value || '',
            revenueTargets: '',
            userTargets: '',
            successMetrics: document.getElementById('wizard-metrics')?.value || '',
            initiativeDetails: document.getElementById('wizard-initiatives')?.value || '',
            shortTermPriorities: document.getElementById('wizard-short-term')?.value || '',
            mediumTermPriorities: document.getElementById('wizard-medium-term')?.value || '',
            longTermPriorities: document.getElementById('wizard-long-term')?.value || ''
        };

        return this.generateStrategyContent(wizardData, []);
    }

    generateStrategyContent(data, initiatives) {
        const currentDate = new Date().toLocaleDateString();
        
        return {
            ...data,
            date: currentDate,
            initiatives,
            competitiveAnalysis: this.generateCompetitiveAnalysis(data),
            strategicGoals: this.generateStrategicGoals(data),
            roadmapItems: this.generateRoadmapItems(data),
            riskAssessment: this.generateRiskAssessment(data)
        };
    }

    generateCompetitiveAnalysis(data) {
        const competitors = data.mainCompetitors.split(',').map(comp => comp.trim()).filter(comp => comp);
        
        return competitors.slice(0, 5).map(competitor => ({
            name: competitor,
            strengths: this.generateCompetitorStrengths(),
            weaknesses: this.generateCompetitorWeaknesses(),
            marketShare: this.generateMarketShare()
        }));
    }

    generateCompetitorStrengths() {
        const strengths = [
            'Established brand recognition',
            'Large customer base',
            'Strong financial resources',
            'Advanced technology stack',
            'Market leadership position',
            'Extensive distribution network',
            'Strong partnerships'
        ];
        return strengths.slice(0, 2 + Math.floor(Math.random() * 2));
    }

    generateCompetitorWeaknesses() {
        const weaknesses = [
            'Legacy technology constraints',
            'High pricing',
            'Limited innovation',
            'Poor customer service',
            'Slow market adaptation',
            'Complex user experience',
            'Limited market presence'
        ];
        return weaknesses.slice(0, 1 + Math.floor(Math.random() * 2));
    }

    generateMarketShare() {
        return (Math.random() * 30 + 5).toFixed(1) + '%';
    }

    generateStrategicGoals(data) {
        const goals = [];
        
        if (data.revenueTargets) {
            goals.push({
                category: 'Revenue Growth',
                target: data.revenueTargets,
                timeline: '12 months',
                measurement: 'Monthly recurring revenue (MRR)'
            });
        }
        
        if (data.userTargets) {
            goals.push({
                category: 'User Acquisition',
                target: data.userTargets,
                timeline: '18 months',
                measurement: 'Monthly active users (MAU)'
            });
        }
        
        goals.push(
            {
                category: 'Market Positioning',
                target: 'Top 3 player in segment',
                timeline: data.visionTimeline,
                measurement: 'Market research rankings'
            },
            {
                category: 'Customer Satisfaction',
                target: 'NPS score of 70+',
                timeline: '24 months',
                measurement: 'Net Promoter Score surveys'
            }
        );
        
        return goals;
    }

    generateRoadmapItems(data) {
        return [
            {
                period: 'Short-term (3-6 months)',
                title: 'Foundation & Quick Wins',
                description: data.shortTermPriorities || 'Establish core capabilities and deliver immediate value to customers',
                initiatives: ['Core feature development', 'Initial market launch', 'Customer feedback integration']
            },
            {
                period: 'Medium-term (6-18 months)',
                title: 'Growth & Expansion',
                description: data.mediumTermPriorities || 'Scale operations and expand market presence',
                initiatives: ['Feature expansion', 'Market expansion', 'Partnership development']
            },
            {
                period: 'Long-term (18+ months)',
                title: 'Market Leadership',
                description: data.longTermPriorities || 'Establish market leadership and sustainable competitive advantages',
                initiatives: ['Innovation leadership', 'Global expansion', 'Platform ecosystem']
            }
        ];
    }

    generateRiskAssessment(data) {
        return [
            {
                risk: 'Competitive Response',
                impact: 'High',
                probability: 'Medium',
                mitigation: 'Continuous innovation and customer focus'
            },
            {
                risk: 'Market Changes',
                impact: 'Medium',
                probability: 'Medium',
                mitigation: 'Agile strategy adaptation and market monitoring'
            },
            {
                risk: 'Resource Constraints',
                impact: 'Medium',
                probability: 'Low',
                mitigation: 'Phased execution and funding diversification'
            },
            {
                risk: 'Technology Disruption',
                impact: 'High',
                probability: 'Low',
                mitigation: 'Technology partnerships and R&D investment'
            }
        ];
    }

    displayStrategy(strategyData) {
        const outputSection = document.getElementById('strategy-output');
        const strategyDocument = document.getElementById('strategy-document');
        
        strategyDocument.innerHTML = this.generateStrategyHTML(strategyData);
        outputSection.style.display = 'block';
        
        // Scroll to output
        outputSection.scrollIntoView({ behavior: 'smooth' });
    }

    generateStrategyHTML(data) {
        return `
            <div class="strategy-section">
                <h3>🏢 Executive Summary</h3>
                <h4>Company & Product Overview</h4>
                <p><strong>Company:</strong> ${data.companyName}</p>
                <p><strong>Product:</strong> ${data.productName}</p>
                <p><strong>Industry:</strong> ${data.industry}</p>
                <p><strong>Market Stage:</strong> ${data.marketStage}</p>
                <p><strong>Document Date:</strong> ${data.date}</p>
                
                <h4>Product Overview</h4>
                <p>${data.productOverview || 'This product strategy outlines our approach to achieving market leadership through customer-centric innovation and strategic execution.'}</p>
            </div>

            <div class="strategy-section">
                <h3>🎯 Vision & Mission</h3>
                ${data.companyMission ? `
                    <h4>Company Mission</h4>
                    <p>${data.companyMission}</p>
                ` : ''}
                
                <h4>Product Vision (${data.visionTimeline})</h4>
                <p>${data.productVision || 'Our vision is to become the leading solution in our market by delivering exceptional value to customers and driving innovation in our industry.'}</p>
                
                <h4>Strategic Focus</h4>
                <p>Primary focus area: <strong>${data.strategicFocus}</strong></p>
            </div>

            <div class="strategy-section">
                <h3>📊 Market Analysis</h3>
                <h4>Target Market</h4>
                <p>${data.targetMarket || 'Our target market consists of organizations and individuals seeking innovative solutions to improve their operations and outcomes.'}</p>
                
                ${data.marketSize ? `
                    <h4>Market Size</h4>
                    <p>${data.marketSize}</p>
                ` : ''}
                
                <h4>Customer Pain Points</h4>
                <p>${data.customerPainPoints || 'Customers face challenges with efficiency, scalability, and achieving their desired outcomes with current solutions.'}</p>
                
                <h4>Value Proposition</h4>
                <p>${data.valueProposition || 'We provide unique value through innovative features, superior user experience, and measurable business impact.'}</p>
            </div>

            <div class="strategy-section">
                <h3>🏆 Competitive Analysis</h3>
                <h4>Market Positioning</h4>
                <p>Competitive positioning strategy: <strong>${data.positioning.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</strong></p>
                
                ${data.mainCompetitors ? `
                    <h4>Main Competitors</h4>
                    <p>${data.mainCompetitors}</p>
                ` : ''}
                
                ${data.competitiveAnalysis.length > 0 ? `
                    <h4>Competitive Landscape</h4>
                    <table class="competitive-table">
                        <thead>
                            <tr>
                                <th>Competitor</th>
                                <th>Market Share</th>
                                <th>Key Strengths</th>
                                <th>Key Weaknesses</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.competitiveAnalysis.map(comp => `
                                <tr>
                                    <td>${comp.name}</td>
                                    <td>${comp.marketShare}</td>
                                    <td>${comp.strengths.slice(0, 2).join(', ')}</td>
                                    <td>${comp.weaknesses[0] || 'N/A'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : ''}
                
                <h4>Competitive Advantages</h4>
                <p>${data.competitiveAdvantages || 'Our competitive advantages include innovative technology, superior customer experience, and agile market response capabilities.'}</p>
                
                <h4>Competitive Threats</h4>
                <p>${data.competitiveThreats || 'Key threats include new market entrants, technology disruption, and changing customer preferences.'}</p>
            </div>

            <div class="strategy-section">
                <h3>🎯 Strategic Goals & Objectives</h3>
                <h4>Primary Strategic Goals</h4>
                <p>${data.primaryGoals || 'Our strategic goals focus on sustainable growth, market leadership, and customer success through innovative solutions and operational excellence.'}</p>
                
                <h4>Key Success Metrics</h4>
                <div class="strategy-cards">
                    ${data.strategicGoals.map(goal => `
                        <div class="strategy-card">
                            <h5>${goal.category}</h5>
                            <p><strong>Target:</strong> ${goal.target}</p>
                            <p><strong>Timeline:</strong> ${goal.timeline}</p>
                            <p><strong>Measurement:</strong> ${goal.measurement}</p>
                        </div>
                    `).join('')}
                </div>
                
                ${data.successMetrics ? `
                    <h4>Additional Success Metrics</h4>
                    <p>${data.successMetrics}</p>
                ` : ''}
            </div>

            ${data.initiatives.length > 0 ? `
                <div class="strategy-section">
                    <h3>⚡ Strategic Initiatives</h3>
                    <h4>Priority Initiatives</h4>
                    <ul>
                        ${data.initiatives.map(initiative => `
                            <li>${initiative.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</li>
                        `).join('')}
                    </ul>
                    
                    ${data.initiativeDetails ? `
                        <h4>Initiative Details</h4>
                        <p>${data.initiativeDetails}</p>
                    ` : ''}
                </div>
            ` : ''}

            <div class="strategy-section">
                <h3>🗺️ Strategic Roadmap</h3>
                <div class="timeline">
                    ${data.roadmapItems.map(item => `
                        <div class="timeline-item">
                            <div class="timeline-period">${item.period}</div>
                            <div class="timeline-content">
                                <h6>${item.title}</h6>
                                <p>${item.description}</p>
                                <ul>
                                    ${item.initiatives.map(init => `<li>${init}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="strategy-section">
                <h3>⚠️ Risk Assessment</h3>
                <h4>Strategic Risks & Mitigation</h4>
                <table class="competitive-table">
                    <thead>
                        <tr>
                            <th>Risk</th>
                            <th>Impact</th>
                            <th>Probability</th>
                            <th>Mitigation Strategy</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.riskAssessment.map(risk => `
                            <tr>
                                <td>${risk.risk}</td>
                                <td>${risk.impact}</td>
                                <td>${risk.probability}</td>
                                <td>${risk.mitigation}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="strategy-section">
                <h3>📈 Success Measurement</h3>
                <h4>Monitoring & Review</h4>
                <p>This strategy will be reviewed quarterly to ensure alignment with market conditions and business objectives. Key performance indicators will be tracked monthly, with strategic adjustments made as needed to maintain competitive advantage and achieve our vision.</p>
                
                <h4>Implementation Timeline</h4>
                <p>Implementation will follow a phased approach with regular milestone reviews and stakeholder communication to ensure successful execution and measurable results.</p>
            </div>
        `;
    }

    setupOutputActions() {
        document.addEventListener('click', (e) => {
            if (e.target.id === 'export-btn') {
                this.exportStrategy();
            } else if (e.target.id === 'share-btn') {
                this.shareStrategy();
            } else if (e.target.id === 'new-strategy-btn') {
                this.startNewStrategy();
            }
        });
    }

    exportStrategy() {
        this.showToast('Export functionality coming soon!', 'info');
    }

    shareStrategy() {
        const strategyDocument = document.getElementById('strategy-document');
        const content = strategyDocument.innerText;
        
        navigator.clipboard.writeText(content).then(() => {
            this.showToast('Strategy document copied to clipboard!', 'success');
        }).catch(() => {
            this.showToast('Failed to copy content', 'error');
        });
    }

    startNewStrategy() {
        // Reset form
        const formInputs = document.querySelectorAll('#form-mode input, #form-mode select, #form-mode textarea');
        formInputs.forEach(input => {
            if (input.type === 'checkbox' || input.type === 'radio') {
                input.checked = false;
            } else {
                input.value = '';
            }
        });
        
        // Reset wizard
        const wizardInputs = document.querySelectorAll('#guided-mode input, #guided-mode textarea');
        wizardInputs.forEach(input => {
            input.value = '';
        });
        
        // Reset wizard to first step
        this.currentStep = 1;
        this.updateWizardStep();
        
        // Hide output
        document.getElementById('strategy-output').style.display = 'none';
        
        // Reset character counts
        const textareas = document.querySelectorAll('textarea[maxlength]');
        textareas.forEach(textarea => this.updateCharCount(textarea));
        
        // Reset initiative limit
        this.enforceInitiativeLimit();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        this.showToast('Ready to create a new strategy document!', 'success');
    }

    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        toastContainer.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Initialize the Product Strategy Generator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ProductStrategyGenerator();
});

// Export for potential external use
window.ProductStrategyGenerator = ProductStrategyGenerator;
