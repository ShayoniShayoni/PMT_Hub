// PRD Generator JavaScript

class PRDGenerator {
    constructor() {
        this.currentMode = 'form';
        this.init();
    }

    init() {
        this.setupModeSelector();
        this.setupFormListeners();
        this.setupPromptListeners();
        this.setupGenerateButton();
        this.setupExampleCards();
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
            this.showPromptMode();
        }
    }

    showFormMode() {
        document.getElementById('form-mode').style.display = 'block';
        const promptSection = document.getElementById('prompt-mode');
        if (promptSection) {
            promptSection.style.display = 'none';
        }
    }

    showPromptMode() {
        document.getElementById('form-mode').style.display = 'none';
        const promptSection = document.getElementById('prompt-mode');
        if (promptSection) {
            promptSection.style.display = 'block';
        }
    }

    setupFormListeners() {
        // Character count for text areas
        const textareas = document.querySelectorAll('textarea[maxlength]');
        textareas.forEach(textarea => {
            this.updateCharCount(textarea);
            textarea.addEventListener('input', () => this.updateCharCount(textarea));
        });

        // Feature checkboxes
        const featureItems = document.querySelectorAll('.feature-item');
        featureItems.forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    const checkbox = item.querySelector('input[type="checkbox"]');
                    checkbox.checked = !checkbox.checked;
                }
            });
        });

        // Focus area checkboxes
        const focusItems = document.querySelectorAll('.focus-item');
        focusItems.forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    const checkbox = item.querySelector('input[type="checkbox"]');
                    checkbox.checked = !checkbox.checked;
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

    setupPromptListeners() {
        const promptInput = document.getElementById('product-prompt');
        if (promptInput) {
            this.updatePromptCharCount(promptInput);
            promptInput.addEventListener('input', () => this.updatePromptCharCount(promptInput));
        }
    }

    updatePromptCharCount(textarea) {
        const current = textarea.value.length;
        const max = 2000; // Based on HTML
        const countElement = document.getElementById('prompt-char-count');
        if (countElement) {
            countElement.textContent = current;
        }
    }

    setupExampleCards() {
        const exampleCards = document.querySelectorAll('.example-card');
        exampleCards.forEach(card => {
            card.addEventListener('click', () => {
                const promptText = card.getAttribute('data-prompt');
                const promptInput = document.getElementById('prompt-input');
                if (promptInput && promptText) {
                    promptInput.value = promptText;
                    this.updateCharCount(promptInput);
                }
            });
        });
    }

    setupGenerateButton() {
        const formGenerateBtn = document.getElementById('generate-form-btn');
        const promptGenerateBtn = document.getElementById('generate-prompt-btn');
        
        if (formGenerateBtn) {
            formGenerateBtn.addEventListener('click', () => this.generatePRD('form'));
        }
        
        if (promptGenerateBtn) {
            promptGenerateBtn.addEventListener('click', () => this.generatePRD('prompt'));
        }
    }

    async generatePRD(mode = null) {
        // Determine which button and mode to use
        const currentMode = mode || this.currentMode;
        const generateBtn = currentMode === 'form' 
            ? document.getElementById('generate-form-btn')
            : document.getElementById('generate-prompt-btn');
            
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
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            let prdData;
            if (currentMode === 'form') {
                prdData = this.generateFromForm();
            } else {
                prdData = this.generateFromPrompt();
            }
            
            this.displayPRD(prdData);
            this.showToast('PRD generated successfully!', 'success');
            
        } catch (error) {
            console.error('Error generating PRD:', error);
            this.showToast('Error generating PRD. Please try again.', 'error');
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
            productName: document.getElementById('product-name')?.value || 'Product Name',
            version: '1.0', // No field for this, using default
            owner: 'Product Manager', // No field for this, using default
            type: document.getElementById('product-type')?.value || 'web-app',
            timeline: document.getElementById('timeline')?.value || '6 months',
            priority: 'high', // No field for this, using default
            overview: document.getElementById('product-description')?.value || '',
            problem: document.getElementById('market-problem')?.value || '',
            solution: '', // No specific field, will use overview
            goals: document.getElementById('primary-objectives')?.value || '',
            targetAudience: document.getElementById('target-users')?.value || '',
            targetMarket: document.getElementById('target-market')?.value || '',
            businessModel: document.getElementById('business-model')?.value || '',
            successMetrics: document.getElementById('success-metrics')?.value || '',
            userStories: document.getElementById('user-stories')?.value || '',
            platform: document.getElementById('platform')?.value || '',
            techStack: document.getElementById('tech-stack')?.value || '',
            performanceReq: document.getElementById('performance-req')?.value || '',
            securityReq: document.getElementById('security-req')?.value || '',
            budgetConstraints: document.getElementById('budget-constraints')?.value || '',
            technicalConstraints: document.getElementById('technical-constraints')?.value || '',
            dependencies: document.getElementById('dependencies')?.value || '',
            risks: '' // No field for this, using default
        };

        // Collect selected features
        const selectedFeatures = Array.from(document.querySelectorAll('.feature-item input:checked'))
            .map(cb => cb.value);

        // Collect focus areas
        const focusAreas = Array.from(document.querySelectorAll('.focus-item input:checked'))
            .map(cb => cb.value);

        return this.generatePRDContent(formData, selectedFeatures, focusAreas);
    }

    generateFromPrompt() {
        const prompt = document.getElementById('product-prompt')?.value || '';
        
        // Parse prompt and generate structured data
        const parsedData = this.parsePrompt(prompt);
        return this.generatePRDContent(parsedData, [], []);
    }

    parsePrompt(prompt) {
        // Simple prompt parsing - in a real implementation, this would use AI/NLP
        const lines = prompt.split('\n').filter(line => line.trim());
        
        return {
            productName: this.extractValue(prompt, ['product name', 'app name', 'project name']) || 'Generated Product',
            version: '1.0',
            owner: 'Product Manager',
            type: 'web-app',
            timeline: this.extractValue(prompt, ['timeline', 'duration', 'timeframe']) || '6 months',
            priority: 'high',
            overview: prompt.substring(0, 200) + '...',
            problem: this.extractSection(prompt, ['problem', 'challenge', 'issue']),
            solution: this.extractSection(prompt, ['solution', 'approach', 'how']),
            goals: this.extractSection(prompt, ['goals', 'objectives', 'aims']),
            targetAudience: this.extractSection(prompt, ['users', 'audience', 'customers']),
            successMetrics: this.extractSection(prompt, ['metrics', 'kpis', 'success']),
            acceptanceCriteria: this.extractSection(prompt, ['criteria', 'requirements', 'specs']),
            technicalRequirements: this.extractSection(prompt, ['technical', 'tech', 'architecture']),
            dependencies: this.extractSection(prompt, ['dependencies', 'integrations', 'third-party']),
            risks: this.extractSection(prompt, ['risks', 'challenges', 'concerns'])
        };
    }

    extractValue(text, keywords) {
        for (const keyword of keywords) {
            const regex = new RegExp(`${keyword}[:\-]?\\s*([^\\n\\.]+)`, 'i');
            const match = text.match(regex);
            if (match) return match[1].trim();
        }
        return null;
    }

    extractSection(text, keywords) {
        for (const keyword of keywords) {
            const regex = new RegExp(`${keyword}[:\-]?\\s*([^\\n]{50,200})`, 'i');
            const match = text.match(regex);
            if (match) return match[1].trim();
        }
        return 'To be defined based on requirements analysis.';
    }

    generatePRDContent(data, features, focusAreas) {
        const currentDate = new Date().toLocaleDateString();
        
        return {
            ...data,
            date: currentDate,
            features,
            focusAreas,
            userStories: this.generateUserStories(data, features),
            technicalSpecs: this.generateTechnicalSpecs(data),
            metrics: this.generateMetrics(data),
            riskMitigation: this.generateRiskMitigation(data.risks)
        };
    }

    generateUserStories(data, features) {
        const stories = [
            `As a ${data.targetAudience || 'user'}, I want to access the main features of ${data.productName} so that I can achieve my primary goals efficiently.`,
            `As a ${data.targetAudience || 'user'}, I want a intuitive user interface so that I can navigate the product without confusion.`,
            `As a ${data.targetAudience || 'user'}, I want reliable performance so that I can complete my tasks without interruption.`
        ];

        if (features.includes('analytics')) {
            stories.push(`As a ${data.targetAudience || 'user'}, I want to view analytics and insights so that I can make data-driven decisions.`);
        }

        if (features.includes('collaboration')) {
            stories.push(`As a ${data.targetAudience || 'user'}, I want to collaborate with team members so that we can work together effectively.`);
        }

        if (features.includes('automation')) {
            stories.push(`As a ${data.targetAudience || 'user'}, I want automated workflows so that I can save time on repetitive tasks.`);
        }

        return stories;
    }

    generateTechnicalSpecs(data) {
        const specs = [
            'Frontend: Modern web framework (React/Vue/Angular)',
            'Backend: RESTful API with proper authentication',
            'Database: Scalable database solution (PostgreSQL/MongoDB)',
            'Security: End-to-end encryption and secure data handling',
            'Performance: Sub-3 second load times and 99.9% uptime',
            'Compatibility: Cross-browser and mobile responsive design'
        ];

        if (data.type === 'mobile-app') {
            specs.push('Mobile: Native iOS and Android applications');
            specs.push('Offline: Offline functionality for core features');
        }

        if (data.type === 'web-app') {
            specs.push('PWA: Progressive Web App capabilities');
            specs.push('SEO: Search engine optimization');
        }

        return specs;
    }

    generateMetrics(data) {
        return [
            {
                name: 'User Adoption',
                target: '10,000 active users within 3 months',
                measurement: 'Monthly active users (MAU)'
            },
            {
                name: 'User Engagement',
                target: '70% daily active users',
                measurement: 'Daily usage frequency and session duration'
            },
            {
                name: 'User Satisfaction',
                target: 'NPS score of 50+',
                measurement: 'Net Promoter Score surveys'
            },
            {
                name: 'Performance',
                target: '< 3 second load time',
                measurement: 'Page load speed and response times'
            },
            {
                name: 'Conversion Rate',
                target: '15% conversion rate',
                measurement: 'Goal completion percentage'
            }
        ];
    }

    generateRiskMitigation(risks) {
        return [
            {
                risk: 'Technical complexity',
                mitigation: 'Implement iterative development with regular testing and code reviews'
            },
            {
                risk: 'User adoption challenges',
                mitigation: 'Conduct user research and implement feedback loops throughout development'
            },
            {
                risk: 'Timeline delays',
                mitigation: 'Build buffer time into milestones and maintain agile development practices'
            },
            {
                risk: 'Resource constraints',
                mitigation: 'Prioritize core features and maintain clear communication with stakeholders'
            }
        ];
    }

    displayPRD(prdData) {
        const outputSection = document.getElementById('prd-output');
        const prdDocument = document.getElementById('prd-document');
        
        prdDocument.innerHTML = this.generatePRDHTML(prdData);
        outputSection.style.display = 'block';
        
        // Scroll to output
        outputSection.scrollIntoView({ behavior: 'smooth' });
    }

    generatePRDHTML(data) {
        return `
            <div class="prd-section">
                <h3>📋 Product Overview</h3>
                <h4>Product Information</h4>
                <p><strong>Product Name:</strong> ${data.productName}</p>
                <p><strong>Version:</strong> ${data.version}</p>
                <p><strong>Product Owner:</strong> ${data.owner}</p>
                <p><strong>Document Date:</strong> ${data.date}</p>
                <p><strong>Priority:</strong> ${data.priority.toUpperCase()}</p>
                <p><strong>Estimated Timeline:</strong> ${data.timeline}</p>
                
                <h4>Product Description</h4>
                <p>${data.overview || 'This product aims to solve key user problems and deliver exceptional value through innovative features and user-centric design.'}</p>
            </div>

            <div class="prd-section">
                <h3>🎯 Problem Statement & Solution</h3>
                <h4>Problem Statement</h4>
                <p>${data.problem || 'Users currently face challenges that our product will address through targeted solutions and improved user experience.'}</p>
                
                <h4>Proposed Solution</h4>
                <p>${data.solution || 'Our solution provides a comprehensive approach to solving user problems while delivering measurable business value.'}</p>
            </div>

            <div class="prd-section">
                <h3>🎯 Goals & Objectives</h3>
                <p>${data.goals || 'Primary objectives include improving user satisfaction, increasing engagement, and delivering measurable business impact through innovative features and optimized user experience.'}</p>
                
                <h4>Target Audience</h4>
                <p>${data.targetAudience || 'Primary users include professionals and individuals seeking efficient solutions for their daily tasks and workflows.'}</p>
            </div>

            <div class="prd-section">
                <h3>✅ Success Metrics</h3>
                <div class="metrics-grid">
                    ${data.metrics.map(metric => `
                        <div class="metric-card">
                            <h5>${metric.name}</h5>
                            <p><strong>Target:</strong> ${metric.target}</p>
                            <p><strong>Measurement:</strong> ${metric.measurement}</p>
                        </div>
                    `).join('')}
                </div>
                
                <h4>Additional Success Criteria</h4>
                <p>${data.successMetrics || 'Success will be measured through user engagement, feature adoption, performance metrics, and overall user satisfaction scores.'}</p>
            </div>

            <div class="prd-section">
                <h3>📖 User Stories</h3>
                ${data.userStories.map(story => `
                    <div class="user-story">
                        <p>${story}</p>
                    </div>
                `).join('')}
            </div>

            <div class="prd-section">
                <h3>⚙️ Technical Requirements</h3>
                ${data.technicalSpecs.map(spec => `
                    <div class="technical-req">
                        <p>${spec}</p>
                    </div>
                `).join('')}
                
                <h4>Additional Technical Considerations</h4>
                <p>${data.technicalRequirements || 'The system must be scalable, secure, and maintainable with proper documentation and testing protocols.'}</p>
                
                <h4>Dependencies</h4>
                <p>${data.dependencies || 'Third-party integrations, API dependencies, and infrastructure requirements will be identified and managed throughout development.'}</p>
            </div>

            <div class="prd-section">
                <h3>✓ Acceptance Criteria</h3>
                <p>${data.acceptanceCriteria || 'All features must meet functional requirements, pass quality assurance testing, achieve performance benchmarks, and receive user acceptance validation before release.'}</p>
            </div>

            <div class="prd-section">
                <h3>⚠️ Risks & Mitigation</h3>
                ${data.riskMitigation.map(item => `
                    <div class="risk-item">
                        <p><strong>Risk:</strong> ${item.risk}</p>
                        <p><strong>Mitigation:</strong> ${item.mitigation}</p>
                    </div>
                `).join('')}
                
                <h4>Additional Risk Considerations</h4>
                <p>${data.risks || 'Ongoing risk assessment will be conducted throughout the development lifecycle with proactive mitigation strategies.'}</p>
            </div>
        `;
    }

    setupOutputActions() {
        // Use safer event delegation since these buttons are in the output section
        document.addEventListener('click', (e) => {
            if (e.target.id === 'export-btn') {
                this.exportPDF();
            } else if (e.target.id === 'share-btn') {
                this.copyContent();
            } else if (e.target.id === 'new-prd-btn') {
                this.startNewPRD();
            }
        });
    }

    exportPDF() {
        // In a real implementation, this would use a PDF library like jsPDF
        this.showToast('PDF export feature coming soon!', 'info');
    }

    exportWord() {
        // In a real implementation, this would use a library like docx
        this.showToast('Word export feature coming soon!', 'info');
    }

    copyContent() {
        const prdDocument = document.getElementById('prd-document');
        const content = prdDocument.innerText;
        
        navigator.clipboard.writeText(content).then(() => {
            this.showToast('PRD content copied to clipboard!', 'success');
        }).catch(() => {
            this.showToast('Failed to copy content', 'error');
        });
    }

    startNewPRD() {
        // Reset all form inputs
        const formInputs = document.querySelectorAll('#form-mode input, #form-mode select, #form-mode textarea');
        formInputs.forEach(input => {
            if (input.type === 'checkbox') {
                input.checked = false;
            } else {
                input.value = '';
            }
        });
        
        // Reset prompt input
        const promptInput = document.getElementById('product-prompt');
        if (promptInput) {
            promptInput.value = '';
        }
        
        // Hide output
        document.getElementById('prd-output').style.display = 'none';
        
        // Reset character counts
        const textareas = document.querySelectorAll('textarea[maxlength]');
        textareas.forEach(textarea => this.updateCharCount(textarea));
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        this.showToast('Ready to create a new PRD!', 'success');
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

// Initialize the PRD Generator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PRDGenerator();
});

// Export for potential external use
window.PRDGenerator = PRDGenerator;
