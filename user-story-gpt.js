class WorkItemGenerator {
    constructor() {
        console.log('WorkItemGenerator initializing...');
        
        // Check if elements exist before assigning
        this.form = document.getElementById('work-item-form');
        this.workItemType = document.getElementById('work-item-type');
        this.ideaDescription = document.getElementById('idea-description');
        this.charCount = document.getElementById('char-count');
        this.generateBtn = document.getElementById('generate-btn');
        this.outputPlaceholder = document.getElementById('output-placeholder');
        this.outputContent = document.getElementById('output-content');
        this.workItemOutput = document.getElementById('work-item-output');
        this.copyBtn = document.getElementById('copy-btn');
        this.regenerateBtn = document.getElementById('regenerate-btn');
        
        // Debug element existence
        console.log('Form found:', !!this.form);
        console.log('Generate button found:', !!this.generateBtn);
        console.log('Work item type found:', !!this.workItemType);
        
        if (!this.form || !this.generateBtn) {
            console.error('Critical elements not found!');
            return;
        }
        
        this.templates = {
            'ecommerce': {
                idea: 'A comprehensive search and filter system that allows customers to quickly find products by category, price range, brand, ratings, availability, and other relevant attributes to improve shopping experience and increase conversion rates.',
                domain: 'E-commerce',
                user: 'Online shopper',
                businessValue: 'Increase conversion rate and reduce bounce rate',
                successMetrics: '25% increase in product discovery, 15% increase in conversion rate'
            },
            'dashboard': {
                idea: 'A comprehensive analytics dashboard that displays key performance indicators, user engagement metrics, revenue data, and business insights with real-time data visualization, customizable widgets, and export capabilities.',
                domain: 'SaaS',
                user: 'Business manager',
                businessValue: 'Enable data-driven decision making',
                successMetrics: '50% faster reporting, 30% increase in data usage'
            },
            'notifications': {
                idea: 'A smart notification system that sends personalized, timely alerts to users about relevant updates, promotions, security alerts, or important information based on their preferences, behavior patterns, and location.',
                domain: 'Productivity',
                user: 'Mobile app user',
                businessValue: 'Improve user engagement and retention',
                successMetrics: '40% increase in app engagement, 25% reduction in churn'
            },
            'onboarding': {
                idea: 'An interactive onboarding flow that guides new users through account setup, feature discovery, initial configuration, and first successful task completion to ensure successful product adoption and reduce time-to-value.',
                domain: 'SaaS',
                user: 'New user',
                businessValue: 'Increase user activation and reduce churn',
                successMetrics: '60% increase in feature adoption, 50% reduction in time-to-first-value'
            }
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateCharacterCount();
    }
    
    bindEvents() {
        console.log('Binding events...');
        
        // Character count
        if (this.ideaDescription) {
            this.ideaDescription.addEventListener('input', () => {
                this.updateCharacterCount();
            });
        }
        
        // Form submission
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                console.log('Form submitted!');
                e.preventDefault();
                this.generateWorkItems();
            });
        }
        
        // Copy button
        if (this.copyBtn) {
            this.copyBtn.addEventListener('click', () => {
                this.copyToClipboard();
            });
        }
        
        // Regenerate button
        if (this.regenerateBtn) {
            this.regenerateBtn.addEventListener('click', () => {
                this.generateWorkItems();
            });
        }
        
        // Template cards
        document.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('click', () => {
                const template = card.dataset.template;
                this.loadTemplate(template);
            });
        });
        
        console.log('Events bound successfully');
    }
    
    updateCharacterCount() {
        const count = this.ideaDescription.value.length;
        this.charCount.textContent = count;
        
        // Update character count color
        this.charCount.className = '';
        if (count >= 100) {
            this.charCount.classList.add('valid');
        } else if (count >= 50) {
            this.charCount.classList.add('warning');
        }
    }
    
    loadTemplate(templateKey) {
        const template = this.templates[templateKey];
        if (template) {
            this.ideaDescription.value = template.idea;
            document.getElementById('product-domain').value = template.domain;
            document.getElementById('target-user').value = template.user;
            document.getElementById('business-value').value = template.businessValue;
            document.getElementById('success-metrics').value = template.successMetrics;
            this.updateCharacterCount();
        }
    }
    
    async generateWorkItems() {
        console.log('generateWorkItems called');
        
        try {
            const formData = this.gatherFormData();
            console.log('Form data:', formData);
            
            if (!this.validateForm(formData)) {
                console.log('Form validation failed');
                return;
            }
            
            this.setLoadingState(true);
            
            let workItems;
            
            if (formData.workItemType === 'comprehensive') {
                workItems = this.generateComprehensiveWorkItems(formData);
            } else {
                workItems = this.generateSingleWorkItem(formData);
            }
            
            console.log('Generated work items:', workItems);
            this.displayWorkItems(workItems, formData.workItemType);
            
        } catch (error) {
            console.error('Error in generateWorkItems:', error);
            this.showToast('Error generating work items. Please try again.', 'error');
        } finally {
            this.setLoadingState(false);
        }
    }
    
    gatherFormData() {
        return {
            workItemType: this.workItemType.value,
            ideaDescription: this.ideaDescription.value.trim(),
            productDomain: document.getElementById('product-domain').value,
            targetUser: document.getElementById('target-user').value.trim(),
            businessValue: document.getElementById('business-value').value.trim(),
            successMetrics: document.getElementById('success-metrics').value.trim()
        };
    }
    
    validateForm(formData) {
        if (!formData.workItemType) {
            this.showToast('Please select a work item type.', 'error');
            return false;
        }
        
        if (formData.ideaDescription.length < 50) {
            this.showToast('Please provide at least 50 characters in the description.', 'error');
            return false;
        }
        
        return true;
    }
    
    generateComprehensiveWorkItems(formData) {
        const epic = this.generateEpic(formData);
        const features = this.generateFeatures(formData);
        const userStories = this.generateUserStories(formData, features);
        
        return {
            epic,
            features,
            userStories
        };
    }
    
    generateSingleWorkItem(formData) {
        switch (formData.workItemType) {
            case 'epic':
                return this.generateEpic(formData);
            case 'feature':
                return this.generateFeature(formData);
            case 'scenario':
                return this.generateScenario(formData);
            case 'user-story':
                return this.generateUserStory(formData);
            default:
                throw new Error('Invalid work item type');
        }
    }
    
    generateEpic(formData) {
        const title = this.generateEpicTitle(formData);
        const businessValue = formData.businessValue || this.generateBusinessValue(formData);
        const successMetrics = formData.successMetrics || this.generateSuccessMetrics(formData);
        
        return {
            type: 'epic',
            title: title,
            description: this.enhanceDescription(formData.ideaDescription, 'epic'),
            businessValue: businessValue,
            successMetrics: successMetrics,
            acceptanceCriteria: this.generateEpicAcceptanceCriteria(formData)
        };
    }
    
    generateFeature(formData) {
        const title = this.generateFeatureTitle(formData);
        
        return {
            type: 'feature',
            title: title,
            description: this.enhanceDescription(formData.ideaDescription, 'feature'),
            userValue: this.generateUserValue(formData),
            acceptanceCriteria: this.generateFeatureAcceptanceCriteria(formData),
            dependencies: this.generateDependencies(formData)
        };
    }
    
    generateFeatures(formData) {
        // Break down the idea into 2-3 main features
        const featureAreas = this.identifyFeatureAreas(formData);
        return featureAreas.map(area => ({
            type: 'feature',
            title: area.title,
            description: area.description,
            userValue: area.userValue,
            acceptanceCriteria: area.acceptanceCriteria,
            dependencies: area.dependencies || []
        }));
    }
    
    generateScenario(formData) {
        const scenario = this.createScenarioSteps(formData);
        
        return {
            type: 'scenario',
            title: this.generateScenarioTitle(formData),
            given: scenario.given,
            when: scenario.when,
            then: scenario.then,
            context: this.enhanceDescription(formData.ideaDescription, 'scenario')
        };
    }
    
    generateUserStory(formData) {
        const userRole = formData.targetUser || this.extractUserRole(formData);
        const userAction = this.extractUserAction(formData);
        const userBenefit = this.extractUserBenefit(formData);
        const priority = this.determinePriority(formData);
        
        return {
            type: 'user-story',
            title: this.generateUserStoryTitle(formData),
            role: userRole,
            action: userAction,
            benefit: userBenefit,
            priority: priority,
            acceptanceCriteria: this.generateUserStoryAcceptanceCriteria(formData),
            dependencies: this.generateDependencies(formData),
            epicContext: this.generateEpicContext(formData)
        };
    }
    
    generateUserStories(formData, features) {
        // Generate 2-3 user stories for each feature
        const stories = [];
        features.forEach(feature => {
            const featureStories = this.generateStoriesForFeature(formData, feature);
            stories.push(...featureStories);
        });
        return stories;
    }
    
    // Title generation methods
    generateEpicTitle(formData) {
        const domain = formData.productDomain;
        const action = this.extractMainAction(formData.ideaDescription);
        return `Enhanced ${action} for ${domain} Platform`;
    }
    
    generateFeatureTitle(formData) {
        const action = this.extractMainAction(formData.ideaDescription);
        return `${action} Implementation`;
    }
    
    generateScenarioTitle(formData) {
        const action = this.extractMainAction(formData.ideaDescription);
        return `User ${action} Successfully`;
    }
    
    generateUserStoryTitle(formData) {
        const action = this.extractMainAction(formData.ideaDescription);
        return `${action} Capability`;
    }
    
    // Helper methods for content generation
    extractMainAction(description) {
        // Simple keyword extraction for main action
        const actionWords = ['search', 'filter', 'analyze', 'dashboard', 'notification', 'onboard', 'manage', 'track', 'monitor', 'create', 'generate', 'process'];
        const lowerDesc = description.toLowerCase();
        
        for (const word of actionWords) {
            if (lowerDesc.includes(word)) {
                return word.charAt(0).toUpperCase() + word.slice(1);
            }
        }
        return 'Feature';
    }
    
    enhanceDescription(description, type) {
        const enhancements = {
            epic: 'This epic encompasses a comprehensive solution that will ',
            feature: 'This feature will provide users with the ability to ',
            scenario: 'This scenario covers the user workflow where ',
            'user-story': 'This story focuses on enabling '
        };
        
        return enhancements[type] + description.toLowerCase();
    }
    
    identifyFeatureAreas(formData) {
        // This is a simplified version - in reality, you'd use more sophisticated analysis
        const baseFeatures = [
            {
                title: 'Core Functionality',
                description: `Primary ${this.extractMainAction(formData.ideaDescription).toLowerCase()} capabilities`,
                userValue: 'Enable users to accomplish their main task efficiently',
                acceptanceCriteria: [
                    'Core functionality works as expected',
                    'Performance meets acceptable standards',
                    'Error handling is implemented'
                ]
            },
            {
                title: 'User Interface',
                description: 'Intuitive and responsive user interface design',
                userValue: 'Provide an easy-to-use interface that enhances user experience',
                acceptanceCriteria: [
                    'Interface is intuitive and user-friendly',
                    'Responsive design works on all devices',
                    'Accessibility standards are met'
                ]
            }
        ];
        
        return baseFeatures.slice(0, 2); // Return 2 main features
    }
    
    generateStoriesForFeature(formData, feature) {
        const userRole = formData.targetUser || this.extractUserRole(formData);
        
        return [
            {
                type: 'user-story',
                title: `${feature.title} - Basic Functionality`,
                role: userRole,
                action: `use ${feature.title.toLowerCase()}`,
                benefit: feature.userValue,
                priority: 'High',
                acceptanceCriteria: feature.acceptanceCriteria,
                dependencies: feature.dependencies || [],
                epicContext: `Part of the larger ${this.generateEpicTitle(formData)} epic`
            }
        ];
    }
    
    createScenarioSteps(formData) {
        return {
            given: `The user is on the ${formData.productDomain.toLowerCase()} platform`,
            when: `They want to ${this.extractUserAction(formData)}`,
            then: `They should be able to ${this.extractUserBenefit(formData)}`
        };
    }
    
    // Acceptance criteria generation
    generateEpicAcceptanceCriteria(formData) {
        return [
            `All core features of the ${this.extractMainAction(formData.ideaDescription).toLowerCase()} system are implemented`,
            'User experience meets quality standards',
            'Performance requirements are satisfied',
            'Security and compliance requirements are met',
            'Integration with existing systems is successful'
        ];
    }
    
    generateFeatureAcceptanceCriteria(formData) {
        return [
            'Feature functions according to specifications',
            'User interface is intuitive and responsive',
            'Error handling and edge cases are covered',
            'Performance meets acceptable thresholds',
            'Feature integrates properly with existing functionality'
        ];
    }
    
    generateUserStoryAcceptanceCriteria(formData) {
        return [
            'User can successfully complete the intended action',
            'Appropriate feedback is provided to the user',
            'Error states are handled gracefully',
            'Action completes within acceptable time limits',
            'User experience is smooth and intuitive'
        ];
    }
    
    // Other generation methods (simplified versions)
    generateBusinessValue(formData) {
        const domain = formData.productDomain;
        const valueMap = {
            'E-commerce': 'Increase sales conversion and customer satisfaction',
            'SaaS': 'Improve user productivity and platform adoption',
            'Healthcare': 'Enhance patient care and operational efficiency',
            'FinTech': 'Increase user engagement and transaction volume',
            'Education': 'Improve learning outcomes and user engagement'
        };
        
        return valueMap[domain] || 'Improve user experience and business outcomes';
    }
    
    generateSuccessMetrics(formData) {
        return [
            '20% improvement in user task completion rate',
            '15% increase in user satisfaction scores',
            '30% reduction in support tickets related to this area'
        ].join(', ');
    }
    
    generateUserValue(formData) {
        return `Enable users to ${this.extractUserAction(formData)} more efficiently and effectively`;
    }
    
    generateDependencies(formData) {
        return [
            'User authentication system',
            'Database infrastructure',
            'UI component library',
            'API integration layer'
        ];
    }
    
    extractUserRole(formData) {
        if (formData.targetUser) return formData.targetUser;
        
        const roleMap = {
            'E-commerce': 'customer',
            'SaaS': 'business user',
            'Healthcare': 'healthcare provider',
            'FinTech': 'account holder',
            'Education': 'learner'
        };
        
        return roleMap[formData.productDomain] || 'user';
    }
    
    extractUserAction(formData) {
        const action = this.extractMainAction(formData.ideaDescription);
        return `${action.toLowerCase()} effectively`;
    }
    
    extractUserBenefit(formData) {
        return formData.businessValue || 'accomplish their goals more efficiently';
    }
    
    determinePriority(formData) {
        const priorityKeywords = {
            'Critical': ['security', 'payment', 'login', 'authentication'],
            'High': ['core', 'main', 'primary', 'essential'],
            'Medium': ['enhancement', 'improvement', 'optimization'],
            'Low': ['nice to have', 'future', 'optional']
        };
        
        const description = formData.ideaDescription.toLowerCase();
        
        for (const [priority, keywords] of Object.entries(priorityKeywords)) {
            if (keywords.some(keyword => description.includes(keyword))) {
                return priority;
            }
        }
        
        return 'Medium';
    }
    
    generateEpicContext(formData) {
        const domain = formData.productDomain;
        const epicContexts = {
            'E-commerce': 'This user story is part of the "Enhanced Shopping Experience" epic, aimed at improving customer satisfaction and conversion rates.',
            'SaaS': 'This user story belongs to the "Platform Enhancement" epic, focused on improving user productivity and adoption.',
            'Healthcare': 'This user story is part of the "Patient Care Optimization" epic, designed to improve outcomes through better technology.',
            'FinTech': 'This user story contributes to the "Digital Financial Services" epic, aimed at providing comprehensive financial tools.',
            'Education': 'This user story is part of the "Personalized Learning Platform" epic, focused on improving educational outcomes.'
        };
        
        return epicContexts[domain] || 'This user story is part of a larger initiative to improve user experience and platform capabilities.';
    }
    
    // Display methods
    displayWorkItems(workItems, type) {
        this.outputPlaceholder.style.display = 'none';
        this.outputContent.style.display = 'block';
        this.copyBtn.style.display = 'inline-flex';
        this.regenerateBtn.style.display = 'inline-flex';
        
        let html = '';
        
        if (type === 'comprehensive') {
            html = this.formatComprehensiveWorkItems(workItems);
        } else {
            html = this.formatSingleWorkItem(workItems);
        }
        
        this.workItemOutput.innerHTML = html;
    }
    
    formatComprehensiveWorkItems(workItems) {
        let html = '';
        
        // Epic section
        if (workItems.epic) {
            html += this.formatEpic(workItems.epic);
        }
        
        // Features section
        if (workItems.features && workItems.features.length > 0) {
            html += '<div class="section-divider"></div>';
            workItems.features.forEach(feature => {
                html += this.formatFeature(feature);
            });
        }
        
        // User stories section
        if (workItems.userStories && workItems.userStories.length > 0) {
            html += '<div class="section-divider"></div>';
            workItems.userStories.forEach(story => {
                html += this.formatUserStory(story);
            });
        }
        
        return html;
    }
    
    formatSingleWorkItem(workItem) {
        switch (workItem.type) {
            case 'epic':
                return this.formatEpic(workItem);
            case 'feature':
                return this.formatFeature(workItem);
            case 'scenario':
                return this.formatScenario(workItem);
            case 'user-story':
                return this.formatUserStory(workItem);
            default:
                return '<p>Invalid work item type</p>';
        }
    }
    
    formatEpic(epic) {
        return `
            <div class="epic-section">
                <div class="work-item-title">Epic: ${epic.title}</div>
                <div class="work-item-content">
                    <strong>Description:</strong><br>
                    ${epic.description}
                </div>
                <div class="work-item-content">
                    <strong>Business Value:</strong><br>
                    ${epic.businessValue}
                </div>
                <div class="work-item-content">
                    <strong>Success Metrics:</strong><br>
                    ${epic.successMetrics}
                </div>
                <div class="acceptance-criteria">
                    <div class="criteria-title">Epic Acceptance Criteria:</div>
                    <ul class="criteria-list">
                        ${epic.acceptanceCriteria.map(criteria => `<li>${criteria}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }
    
    formatFeature(feature) {
        return `
            <div class="feature-section">
                <div class="work-item-title">Feature: ${feature.title}</div>
                <div class="work-item-content">
                    <strong>Description:</strong><br>
                    ${feature.description}
                </div>
                <div class="work-item-content">
                    <strong>User Value:</strong><br>
                    ${feature.userValue}
                </div>
                <div class="acceptance-criteria">
                    <div class="criteria-title">Acceptance Criteria:</div>
                    <ul class="criteria-list">
                        ${feature.acceptanceCriteria.map(criteria => `<li>${criteria}</li>`).join('')}
                    </ul>
                </div>
                ${feature.dependencies && feature.dependencies.length > 0 ? `
                    <div class="dependencies">
                        <strong>Dependencies:</strong> ${feature.dependencies.join(', ')}
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    formatScenario(scenario) {
        return `
            <div class="story-section">
                <div class="work-item-title">Scenario: ${scenario.title}</div>
                <div class="work-item-content">
                    <strong>Given:</strong> ${scenario.given}<br>
                    <strong>When:</strong> ${scenario.when}<br>
                    <strong>Then:</strong> ${scenario.then}
                </div>
                <div class="work-item-content">
                    <strong>Additional Context:</strong><br>
                    ${scenario.context}
                </div>
            </div>
        `;
    }
    
    formatUserStory(story) {
        return `
            <div class="story-section">
                <div class="work-item-title">User Story: ${story.title}</div>
                <div class="work-item-content">
                    As a <strong>${story.role}</strong>, I want to <strong>${story.action}</strong> so that <strong>${story.benefit}</strong>.
                </div>
                <div class="acceptance-criteria">
                    <div class="criteria-title">Acceptance Criteria:</div>
                    <ul class="criteria-list">
                        ${story.acceptanceCriteria.map(criteria => `<li>${criteria}</li>`).join('')}
                    </ul>
                </div>
                <div class="priority-level">
                    <strong>Priority:</strong> ${story.priority}
                </div>
                ${story.dependencies && story.dependencies.length > 0 ? `
                    <div class="dependencies">
                        <strong>Dependencies:</strong> ${story.dependencies.join(', ')}
                    </div>
                ` : ''}
                ${story.epicContext ? `
                    <div class="work-item-content">
                        <strong>Epic Context:</strong><br>
                        ${story.epicContext}
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    // Utility methods
    setLoadingState(isLoading) {
        const btnText = this.generateBtn.querySelector('.btn-text');
        const btnLoading = this.generateBtn.querySelector('.btn-loading');
        
        if (isLoading) {
            btnText.style.display = 'none';
            btnLoading.style.display = 'flex';
            this.generateBtn.disabled = true;
        } else {
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            this.generateBtn.disabled = false;
        }
    }
    
    copyToClipboard() {
        const text = this.workItemOutput.textContent;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Work items copied to clipboard!');
            }).catch(() => {
                this.fallbackCopy(text);
            });
        } else {
            this.fallbackCopy(text);
        }
    }
    
    fallbackCopy(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            this.showToast('Work items copied to clipboard!');
        } catch (err) {
            this.showToast('Failed to copy. Please copy manually.', 'error');
        }
        document.body.removeChild(textarea);
    }
    
    showToast(message, type = 'success') {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Hide toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Initialize the Work Item Generator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Work Item Generator...');
    try {
        new WorkItemGenerator();
        console.log('Work Item Generator initialized successfully');
    } catch (error) {
        console.error('Error initializing Work Item Generator:', error);
    }
});
            this.charCount.classList.add('warning');
        }
    }
    
    loadTemplate(templateKey) {
        const template = this.templates[templateKey];
        if (!template) return;
        
        // Fill form with template data
        document.getElementById('idea-description').value = template.idea;
        document.getElementById('website-domain').value = template.website;
        document.getElementById('product-domain').value = template.domain;
        document.getElementById('target-user').value = template.user;
        
        this.updateCharacterCount();
        this.showToast('Template loaded successfully!');
    }
    
    generateUserStory() {
        const formData = this.getFormData();
        
        if (!this.validateForm(formData)) {
            return;
        }
        
        this.setLoadingState(true);
        
        // Simulate API call with realistic delay
        setTimeout(() => {
            const userStory = this.createUserStory(formData);
            this.displayUserStory(userStory);
            this.setLoadingState(false);
        }, 1500 + Math.random() * 1000);
    }
    
    getFormData() {
        return {
            ideaDescription: document.getElementById('idea-description').value.trim(),
            websiteDomain: document.getElementById('website-domain').value.trim(),
            additionalContext: document.getElementById('additional-context').value.trim(),
            productDomain: document.getElementById('product-domain').value,
            targetUser: document.getElementById('target-user').value.trim(),
            priorityLevel: document.getElementById('priority-level').value,
            includeAcceptanceCriteria: document.getElementById('include-acceptance-criteria').checked,
            includeDependencies: document.getElementById('include-dependencies').checked,
            includeEpicContext: document.getElementById('include-epic-context').checked
        };
    }
    
    validateForm(formData) {
        if (formData.ideaDescription.length < 100) {
            this.showToast('Please provide at least 100 characters in the idea description.', 'error');
            return false;
        }
        
        if (!formData.productDomain) {
            this.showToast('Please select a product domain.', 'error');
            return false;
        }
        
        return true;
    }
    
    createUserStory(formData) {
        const userRole = this.extractUserRole(formData);
        const userAction = this.extractUserAction(formData);
        const userBenefit = this.extractUserBenefit(formData);
        const priority = this.determinePriority(formData);
        
        const template = this.userStoryTemplates[Math.floor(Math.random() * this.userStoryTemplates.length)];
        const mainStory = template
            .replace('{role}', userRole)
            .replace('{action}', userAction)
            .replace('{benefit}', userBenefit);
        
        const userStory = {
            title: this.generateTitle(formData),
            story: mainStory,
            priority: priority,
            acceptanceCriteria: formData.includeAcceptanceCriteria ? this.generateAcceptanceCriteria(formData) : null,
            dependencies: formData.includeDependencies ? this.generateDependencies(formData) : null,
            epicContext: formData.includeEpicContext ? this.generateEpicContext(formData) : null
        };
        
        return userStory;
    }
    
    extractUserRole(formData) {
        const roles = {
            'E-commerce': ['customer', 'shopper', 'buyer', 'online shopper'],
            'SaaS': ['user', 'business owner', 'team member', 'administrator'],
            'Healthcare': ['patient', 'healthcare provider', 'doctor', 'nurse'],
            'Education': ['student', 'teacher', 'learner', 'instructor'],
            'FinTech': ['investor', 'account holder', 'financial advisor', 'customer'],
            'Entertainment': ['viewer', 'user', 'content consumer', 'subscriber'],
            'Productivity': ['team member', 'project manager', 'professional', 'user'],
            'Social Media': ['user', 'content creator', 'social media user', 'member'],
            'Travel': ['traveler', 'booking agent', 'customer', 'trip planner'],
            'Food & Delivery': ['customer', 'food ordering user', 'diner', 'hungry customer']
        };
        
        const domainRoles = roles[formData.productDomain] || ['user'];
        
        // Try to extract role from target user description
        const userDesc = formData.targetUser.toLowerCase();
        for (const role of domainRoles) {
            if (userDesc.includes(role)) {
                return role;
            }
        }
        
        // Return random role from domain
        return domainRoles[Math.floor(Math.random() * domainRoles.length)];
    }
    
    extractUserAction(formData) {
        const idea = formData.ideaDescription.toLowerCase();
        
        // Common action patterns
        const actionPatterns = [
            { pattern: /search|find|look|discover/, action: 'search for and find relevant information' },
            { pattern: /track|monitor|follow|watch/, action: 'track and monitor progress' },
            { pattern: /update|modify|change|edit/, action: 'update and modify my information' },
            { pattern: /view|see|display|show/, action: 'view and access important information' },
            { pattern: /receive|get|obtain/, action: 'receive timely updates and notifications' },
            { pattern: /create|add|make|generate/, action: 'create and manage new content' },
            { pattern: /share|send|distribute/, action: 'share information with others' },
            { pattern: /filter|sort|organize/, action: 'filter and organize content effectively' },
            { pattern: /compare|evaluate|analyze/, action: 'compare and evaluate different options' },
            { pattern: /save|store|bookmark/, action: 'save and store important information' }
        ];
        
        for (const { pattern, action } of actionPatterns) {
            if (pattern.test(idea)) {
                return action;
            }
        }
        
        // Fallback based on product domain
        const domainActions = {
            'E-commerce': 'browse and purchase products easily',
            'SaaS': 'access and utilize platform features',
            'Healthcare': 'manage my health information',
            'Education': 'learn and track my progress',
            'FinTech': 'manage my financial activities',
            'Entertainment': 'discover and enjoy content',
            'Productivity': 'organize and complete my tasks',
            'Social Media': 'connect and share with others',
            'Travel': 'plan and book my trips',
            'Food & Delivery': 'order food conveniently'
        };
        
        return domainActions[formData.productDomain] || 'accomplish my goals efficiently';
    }
    
    extractUserBenefit(formData) {
        const idea = formData.ideaDescription.toLowerCase();
        
        // Benefit patterns
        const benefitPatterns = [
            { pattern: /save time|quickly|faster|efficient/, benefit: 'I can save time and be more efficient' },
            { pattern: /informed|update|notify|alert/, benefit: 'I stay informed about important changes' },
            { pattern: /convenient|easy|simple/, benefit: 'I can accomplish tasks more conveniently' },
            { pattern: /accurate|precise|correct/, benefit: 'I get accurate and reliable information' },
            { pattern: /secure|safe|protected/, benefit: 'my information remains secure and protected' },
            { pattern: /personalized|customized|tailored/, benefit: 'I receive personalized experiences' },
            { pattern: /organize|manage|control/, benefit: 'I can better organize and manage my activities' },
            { pattern: /discover|find|explore/, benefit: 'I can easily discover what I need' },
            { pattern: /collaborate|share|team/, benefit: 'I can collaborate effectively with others' },
            { pattern: /track|monitor|measure/, benefit: 'I can track my progress and performance' }
        ];
        
        for (const { pattern, benefit } of benefitPatterns) {
            if (pattern.test(idea)) {
                return benefit;
            }
        }
        
        // Fallback based on product domain
        const domainBenefits = {
            'E-commerce': 'I can make better purchasing decisions',
            'SaaS': 'I can improve my productivity and results',
            'Healthcare': 'I can maintain better health outcomes',
            'Education': 'I can achieve my learning objectives',
            'FinTech': 'I can make informed financial decisions',
            'Entertainment': 'I can enjoy personalized entertainment',
            'Productivity': 'I can accomplish more in less time',
            'Social Media': 'I can build meaningful connections',
            'Travel': 'I can have better travel experiences',
            'Food & Delivery': 'I can satisfy my dining preferences'
        };
        
        return domainBenefits[formData.productDomain] || 'I can achieve my desired outcomes';
    }
    
    determinePriority(formData) {
        if (formData.priorityLevel) {
            return formData.priorityLevel;
        }
        
        const idea = formData.ideaDescription.toLowerCase();
        
        for (const [priority, keywords] of Object.entries(this.priorityWeights)) {
            for (const keyword of keywords) {
                if (idea.includes(keyword)) {
                    return priority;
                }
            }
        }
        
        // Default priority based on domain
        const domainPriorities = {
            'Healthcare': 'High',
            'FinTech': 'High',
            'E-commerce': 'Medium',
            'Education': 'Medium',
            'Entertainment': 'Low'
        };
        
        return domainPriorities[formData.productDomain] || 'Medium';
    }
    
    generateTitle(formData) {
        const domain = formData.productDomain;
        const idea = formData.ideaDescription;
        
        // Extract key feature from idea
        const words = idea.split(' ').slice(0, 6);
        let title = words.join(' ');
        
        if (title.length > 50) {
            title = title.substring(0, 47) + '...';
        }
        
        return `${domain}: ${title}`;
    }
    
    generateAcceptanceCriteria(formData) {
        const domain = formData.productDomain;
        const baseCriteria = [
            'Given I am on the platform',
            'When I interact with the feature',
            'Then the system should respond appropriately',
            'And the user interface should be intuitive and accessible',
            'And the feature should work across different devices and browsers'
        ];
        
        // Domain-specific criteria
        const domainCriteria = {
            'E-commerce': [
                'And product information should be accurate and up-to-date',
                'And the checkout process should be secure',
                'And payment processing should be reliable'
            ],
            'Healthcare': [
                'And patient data should be handled securely',
                'And medical information should be accurate',
                'And HIPAA compliance should be maintained'
            ],
            'FinTech': [
                'And financial data should be encrypted and secure',
                'And transactions should be processed accurately',
                'And regulatory compliance should be maintained'
            ],
            'SaaS': [
                'And data should be synchronized across all user sessions',
                'And the feature should handle concurrent users',
                'And performance should meet acceptable standards'
            ]
        };\n        \n        const criteria = [...baseCriteria];\n        const additional = domainCriteria[domain];\n        if (additional) {\n            criteria.push(...additional);\n        }\n        \n        return criteria;\n    }\n    \n    generateDependencies(formData) {\n        const commonDependencies = [\n            'User authentication system must be implemented',\n            'Database schema updates may be required',\n            'Third-party API integrations need to be tested'\n        ];\n        \n        const domainDependencies = {\n            'E-commerce': [\n                'Payment gateway integration must be completed',\n                'Inventory management system must be updated',\n                'Product catalog structure needs to be finalized'\n            ],\n            'Healthcare': [\n                'HIPAA compliance review must be completed',\n                'Medical data validation rules need implementation',\n                'Healthcare provider integrations must be tested'\n            ],\n            'FinTech': [\n                'Financial institution APIs must be integrated',\n                'Regulatory compliance checks need implementation',\n                'Security audit must be completed'\n            ],\n            'SaaS': [\n                'Multi-tenant architecture must support the feature',\n                'Analytics tracking needs to be implemented',\n                'User permission system may need updates'\n            ]\n        };\n        \n        const dependencies = [...commonDependencies];\n        const additional = domainDependencies[formData.productDomain];\n        if (additional) {\n            dependencies.push(...additional.slice(0, 2));\n        }\n        \n        return dependencies;\n    }\n    \n    generateEpicContext(formData) {\n        const domain = formData.productDomain;\n        \n        const epicContexts = {\n            'E-commerce': 'This user story is part of the \"Enhanced Shopping Experience\" epic, which aims to improve customer satisfaction and increase conversion rates through better product discovery and purchasing flows.',\n            'Healthcare': 'This user story belongs to the \"Patient Care Optimization\" epic, focused on improving patient outcomes through better data management and care coordination.',\n            'FinTech': 'This user story is part of the \"Digital Financial Services\" epic, designed to provide comprehensive financial management tools for modern consumers.',\n            'Education': 'This user story contributes to the \"Personalized Learning Platform\" epic, aimed at improving educational outcomes through adaptive learning technologies.',\n            'SaaS': 'This user story is part of the \"Platform Enhancement\" epic, focused on improving user productivity and platform adoption.',\n            'Entertainment': 'This user story belongs to the \"Content Discovery\" epic, aimed at helping users find and enjoy relevant content more effectively.',\n            'Productivity': 'This user story contributes to the \"Workflow Optimization\" epic, designed to help users accomplish more with less effort.',\n            'Social Media': 'This user story is part of the \"Community Engagement\" epic, focused on building stronger connections between users.',\n            'Travel': 'This user story belongs to the \"Seamless Travel Experience\" epic, aimed at simplifying the travel planning and booking process.',\n            'Food & Delivery': 'This user story contributes to the \"Enhanced Dining Experience\" epic, focused on making food ordering more convenient and enjoyable.'\n        };\n        \n        return epicContexts[domain] || 'This user story is part of a larger initiative to improve overall user experience and platform capabilities.';\n    }\n    \n    displayUserStory(userStory) {\n        this.outputPlaceholder.style.display = 'none';\n        this.outputContent.style.display = 'block';\n        \n        let html = `\n            <div class=\"user-story-title\">${userStory.title}</div>\n            <div class=\"user-story-content\">${userStory.story}</div>\n            <div class=\"priority-level\">Priority: <span class=\"priority-${userStory.priority.toLowerCase()}\">${userStory.priority}</span></div>\n        `;\n        \n        if (userStory.acceptanceCriteria) {\n            html += `\n                <div class=\"acceptance-criteria\">\n                    <div class=\"section-title\">Acceptance Criteria:</div>\n                    <ul class=\"criteria-list\">\n                        ${userStory.acceptanceCriteria.map(criteria => `<li>${criteria}</li>`).join('')}\n                    </ul>\n                </div>\n            `;\n        }\n        \n        if (userStory.dependencies) {\n            html += `\n                <div class=\"dependencies\">\n                    <div class=\"section-title\">Dependencies & Blockers:</div>\n                    <ul class=\"dependencies-list\">\n                        ${userStory.dependencies.map(dep => `<li>${dep}</li>`).join('')}\n                    </ul>\n                </div>\n            `;\n        }\n        \n        if (userStory.epicContext) {\n            html += `\n                <div class=\"epic-context\">\n                    <div class=\"section-title\">Epic Context:</div>\n                    <div>${userStory.epicContext}</div>\n                </div>\n            `;\n        }\n        \n        this.userStoryOutput.innerHTML = html;\n        this.userStoryOutput.classList.add('fade-in');\n        \n        // Remove animation class after animation completes\n        setTimeout(() => {\n            this.userStoryOutput.classList.remove('fade-in');\n        }, 600);\n    }\n    \n    setLoadingState(loading) {\n        const btnText = this.generateBtn.querySelector('.btn-text');\n        const btnLoading = this.generateBtn.querySelector('.btn-loading');\n        \n        if (loading) {\n            btnText.style.display = 'none';\n            btnLoading.style.display = 'flex';\n            this.generateBtn.disabled = true;\n        } else {\n            btnText.style.display = 'inline';\n            btnLoading.style.display = 'none';\n            this.generateBtn.disabled = false;\n        }\n    }\n    \n    copyToClipboard() {\n        const text = this.userStoryOutput.textContent;\n        \n        if (navigator.clipboard) {\n            navigator.clipboard.writeText(text).then(() => {\n                this.showToast('User story copied to clipboard!');\n            }).catch(() => {\n                this.fallbackCopy(text);\n            });\n        } else {\n            this.fallbackCopy(text);\n        }\n    }\n    \n    fallbackCopy(text) {\n        const textarea = document.createElement('textarea');\n        textarea.value = text;\n        document.body.appendChild(textarea);\n        textarea.select();\n        try {\n            document.execCommand('copy');\n            this.showToast('User story copied to clipboard!');\n        } catch (err) {\n            this.showToast('Failed to copy. Please copy manually.', 'error');\n        }\n        document.body.removeChild(textarea);\n    }\n    \n    showToast(message, type = 'success') {\n        // Remove existing toast\n        const existingToast = document.querySelector('.toast');\n        if (existingToast) {\n            existingToast.remove();\n        }\n        \n        const toast = document.createElement('div');\n        toast.className = `toast ${type}`;\n        toast.textContent = message;\n        \n        document.body.appendChild(toast);\n        \n        // Show toast\n        setTimeout(() => {\n            toast.classList.add('show');\n        }, 100);\n        \n        // Hide toast\n        setTimeout(() => {\n            toast.classList.remove('show');\n            setTimeout(() => {\n                if (toast.parentNode) {\n                    toast.parentNode.removeChild(toast);\n                }\n            }, 300);\n        }, 3000);\n    }\n}\n\n// Initialize the application\ndocument.addEventListener('DOMContentLoaded', () => {\n    new UserStoryGenerator();\n});
