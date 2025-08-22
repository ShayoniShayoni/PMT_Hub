// Simple but functional Work Item Generator
console.log('Work Item Generator loading...');

class WorkItemGenerator {
    constructor() {
        console.log('Initializing Work Item Generator...');
        this.initializeElements();
        this.bindEvents();
        console.log('Work Item Generator ready!');
    }

    initializeElements() {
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

        console.log('Elements found:', {
            form: !!this.form,
            generateBtn: !!this.generateBtn,
            workItemType: !!this.workItemType,
            ideaDescription: !!this.ideaDescription
        });
    }

    bindEvents() {
        console.log('Binding events...');

        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Form submitted!');
                this.handleGenerate();
            });
        }

        if (this.ideaDescription) {
            this.ideaDescription.addEventListener('input', () => {
                this.updateCharCount();
            });
        }

        if (this.copyBtn) {
            this.copyBtn.addEventListener('click', () => {
                this.copyToClipboard();
            });
        }

        if (this.regenerateBtn) {
            this.regenerateBtn.addEventListener('click', () => {
                this.handleGenerate();
            });
        }

        // Template cards
        document.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('click', () => {
                this.loadTemplate(card.dataset.template);
            });
        });

        // Initial char count
        this.updateCharCount();
    }

    updateCharCount() {
        if (this.ideaDescription && this.charCount) {
            const count = this.ideaDescription.value.length;
            this.charCount.textContent = count;
        }
    }

    handleGenerate() {
        console.log('Generate button clicked!');
        
        const formData = this.getFormData();
        console.log('Form data:', formData);

        if (!this.validateForm(formData)) {
            console.log('Validation failed');
            return;
        }

        this.setLoading(true);
        
        // Simulate work item generation
        setTimeout(() => {
            const workItems = this.generateWorkItems(formData);
            this.displayWorkItems(workItems);
            this.setLoading(false);
        }, 1000);
    }

    getFormData() {
        return {
            workItemType: this.workItemType?.value || '',
            description: this.ideaDescription?.value?.trim() || '',
            productDomain: document.getElementById('product-domain')?.value || 'E-commerce',
            targetUser: document.getElementById('target-user')?.value?.trim() || '',
            businessValue: document.getElementById('business-value')?.value?.trim() || '',
            successMetrics: document.getElementById('success-metrics')?.value?.trim() || ''
        };
    }

    validateForm(formData) {
        if (!formData.workItemType) {
            alert('Please select a work item type.');
            return false;
        }

        if (formData.description.length < 10) {
            alert('Please provide at least 10 characters in the description.');
            return false;
        }

        return true;
    }

    generateWorkItems(formData) {
        console.log('Generating work items for:', formData.workItemType);

        switch (formData.workItemType) {
            case 'epic':
                return this.generateEpic(formData);
            case 'feature':
                return this.generateFeature(formData);
            case 'scenario':
                return this.generateScenario(formData);
            case 'user-story':
                return this.generateUserStory(formData);
            case 'comprehensive':
                return this.generateComprehensive(formData);
            default:
                return this.generateUserStory(formData);
        }
    }

    generateEpic(formData) {
        const epicTitle = this.generateSpecificEpicTitle(formData);
        const enhancedDescription = this.enhanceDescriptionWithContext(formData);
        
        return {
            type: 'epic',
            title: epicTitle,
            description: enhancedDescription,
            businessValue: formData.businessValue || this.generateContextualBusinessValue(formData),
            successMetrics: formData.successMetrics || this.generateContextualSuccessMetrics(formData),
            acceptanceCriteria: this.generateContextualEpicAcceptanceCriteria(formData)
        };
    }

    generateFeature(formData) {
        const specificTitle = this.generateSpecificFeatureTitle(formData);
        const detailedDescription = this.enhanceDescriptionWithContext(formData);
        
        return {
            type: 'feature',
            title: specificTitle,
            description: detailedDescription,
            userValue: this.generateSpecificUserValue(formData),
            acceptanceCriteria: this.generateContextualFeatureAcceptanceCriteria(formData),
            dependencies: this.generateContextualDependencies(formData)
        };
    }

    generateScenario(formData) {
        const userRole = formData.targetUser || 'user';
        const action = this.extractMainAction(formData.description);
        
        return {
            type: 'scenario',
            title: `User ${action} Successfully`,
            given: `The ${userRole} is on the ${formData.productDomain.toLowerCase()} platform`,
            when: `They want to ${action.toLowerCase()}`,
            then: `They should be able to complete the task successfully`,
            context: formData.description
        };
    }

    generateUserStory(formData) {
        const userRole = formData.targetUser || this.getContextualUserRole(formData);
        const specificAction = this.extractSpecificAction(formData);
        const contextualBenefit = this.generateContextualBenefit(formData);
        const specificTitle = this.generateSpecificTitle(formData);

        return {
            type: 'user-story',
            title: specificTitle,
            role: userRole,
            action: specificAction,
            benefit: contextualBenefit,
            story: `As a ${userRole}, I want to ${specificAction} so that ${contextualBenefit}.`,
            priority: this.determinePriority(formData),
            acceptanceCriteria: this.generateContextualAcceptanceCriteria(formData),
            dependencies: this.generateContextualDependencies(formData),
            epicContext: this.generateContextualEpicContext(formData)
        };
    }

    generateComprehensive(formData) {
        const epic = this.generateEpic(formData);
        const feature = this.generateFeature(formData);
        const userStory = this.generateUserStory(formData);

        return {
            type: 'comprehensive',
            epic: epic,
            features: [feature],
            userStories: [userStory]
        };
    }

    // New specific generation methods
    generateSpecificTitle(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        // Domain-specific title patterns
        const titlePatterns = {
            'Healthcare': {
                'delivery': 'Medicine Delivery Tracking and Management',
                'appointment': 'Patient Appointment Scheduling System',
                'record': 'Electronic Health Record Access',
                'prescription': 'Digital Prescription Management',
                'medication': 'Medication Reminder and Tracking'
            },
            'E-commerce': {
                'search': 'Product Search and Discovery',
                'payment': 'Secure Payment Processing',
                'cart': 'Shopping Cart Management',
                'recommendation': 'Personalized Product Recommendations',
                'review': 'Product Review and Rating System'
            },
            'SaaS': {
                'dashboard': 'Real-time Analytics Dashboard',
                'reporting': 'Automated Report Generation',
                'integration': 'Third-party API Integration',
                'user': 'User Management and Permissions',
                'notification': 'Smart Notification System'
            },
            'FinTech': {
                'transaction': 'Secure Transaction Processing',
                'account': 'Account Management Dashboard',
                'payment': 'Digital Payment Gateway',
                'analytics': 'Financial Analytics and Insights',
                'compliance': 'Regulatory Compliance Monitoring'
            }
        };

        const patterns = titlePatterns[domain] || {};
        
        for (const [keyword, title] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return title;
            }
        }
        
        // Fallback to more specific generic title
        const mainAction = this.extractMainAction(formData.description);
        return `${mainAction} System for ${domain}`;
    }

    generateSpecificFeatureTitle(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const featureTitlePatterns = {
            'Healthcare': {
                'delivery': 'Real-time Medicine Delivery Tracking',
                'appointment': 'Smart Appointment Scheduling',
                'record': 'Secure Health Record Management',
                'prescription': 'Digital Prescription Processing'
            },
            'E-commerce': {
                'search': 'Advanced Product Search Engine',
                'payment': 'Multi-payment Gateway Integration',
                'cart': 'Intelligent Shopping Cart',
                'recommendation': 'AI-powered Product Recommendations'
            },
            'SaaS': {
                'dashboard': 'Customizable Analytics Dashboard',
                'reporting': 'Automated Report Builder',
                'integration': 'Universal API Connector',
                'notification': 'Multi-channel Notification Engine'
            }
        };

        const patterns = featureTitlePatterns[domain] || {};
        
        for (const [keyword, title] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return title;
            }
        }
        
        return `${this.extractMainAction(formData.description)} Feature`;
    }

    generateSpecificEpicTitle(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const epicTitlePatterns = {
            'Healthcare': {
                'delivery': 'Comprehensive Medicine Delivery Platform',
                'appointment': 'Digital Patient Care Ecosystem',
                'record': 'Integrated Health Information System',
                'prescription': 'Digital Healthcare Workflow'
            },
            'E-commerce': {
                'search': 'Intelligent Commerce Discovery Platform',
                'payment': 'Unified Payment and Checkout Experience',
                'cart': 'Seamless Shopping Journey',
                'recommendation': 'Personalized Commerce Engine'
            },
            'SaaS': {
                'dashboard': 'Business Intelligence Platform',
                'reporting': 'Enterprise Reporting Suite',
                'integration': 'Universal Platform Connectivity',
                'notification': 'Omnichannel Communication Hub'
            }
        };

        const patterns = epicTitlePatterns[domain] || {};
        
        for (const [keyword, title] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return title;
            }
        }
        
        return `${domain} Platform Enhancement Initiative`;
    }

    extractSpecificAction(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const actionPatterns = {
            'Healthcare': {
                'delivery': 'track my medicine delivery in real-time and receive updates',
                'appointment': 'schedule and manage medical appointments easily',
                'record': 'access and update my health records securely',
                'prescription': 'manage my prescriptions and refills digitally'
            },
            'E-commerce': {
                'search': 'find products quickly using advanced search filters',
                'payment': 'complete purchases securely with multiple payment options',
                'cart': 'manage my shopping cart and save items for later',
                'recommendation': 'discover relevant products based on my preferences'
            },
            'SaaS': {
                'dashboard': 'view and analyze business metrics in real-time',
                'reporting': 'generate and share automated reports',
                'integration': 'connect with external tools and services',
                'notification': 'receive and manage smart notifications'
            }
        };

        const patterns = actionPatterns[domain] || {};
        
        for (const [keyword, action] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return action;
            }
        }
        
        return `efficiently use ${formData.description.substring(0, 30)}...`;
    }

    generateContextualBenefit(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const benefitPatterns = {
            'Healthcare': {
                'delivery': 'I can ensure timely medication adherence and better health outcomes',
                'appointment': 'I can receive timely care and manage my health proactively',
                'record': 'I can make informed health decisions and coordinate care',
                'prescription': 'I can maintain proper medication management and avoid errors'
            },
            'E-commerce': {
                'search': 'I can find exactly what I need and make informed purchase decisions',
                'payment': 'I can complete transactions quickly and securely',
                'cart': 'I can have a seamless shopping experience',
                'recommendation': 'I can discover products that match my needs and preferences'
            },
            'SaaS': {
                'dashboard': 'I can make data-driven decisions and track performance',
                'reporting': 'I can save time and provide accurate insights to stakeholders',
                'integration': 'I can streamline workflows and improve productivity',
                'notification': 'I can stay informed and respond to important updates promptly'
            }
        };

        const patterns = benefitPatterns[domain] || {};
        
        for (const [keyword, benefit] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return benefit;
            }
        }
        
        return formData.businessValue || 'I can achieve my goals more effectively';
    }

    generateContextualAcceptanceCriteria(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const criteriaPatterns = {
            'Healthcare': {
                'delivery': [
                    'User can track delivery status from pharmacy to doorstep',
                    'Real-time notifications are sent for delivery updates',
                    'Delivery person contact information is accessible',
                    'Estimated delivery time is accurate within 30 minutes',
                    'User can reschedule delivery if not available'
                ],
                'appointment': [
                    'User can view available appointment slots by specialty',
                    'Appointment confirmation is sent via email and SMS',
                    'User can reschedule appointments up to 24 hours in advance',
                    'Provider information and location details are displayed',
                    'Calendar integration syncs appointments automatically'
                ]
            },
            'E-commerce': {
                'search': [
                    'Search results are relevant and ranked by popularity',
                    'Filters work correctly for price, brand, and category',
                    'Search autocomplete suggests relevant products',
                    'Results load within 2 seconds',
                    'Out-of-stock items are clearly marked'
                ],
                'payment': [
                    'Multiple payment methods are supported (card, digital wallet)',
                    'Payment processing is secure with encryption',
                    'Payment confirmation is immediate',
                    'Failed payments show clear error messages',
                    'Payment history is accessible in user account'
                ]
            },
            'SaaS': {
                'dashboard': [
                    'Key metrics update in real-time',
                    'Charts and graphs are interactive and responsive',
                    'Users can customize dashboard layout',
                    'Data exports to common formats (PDF, Excel)',
                    'Dashboard loads within 3 seconds'
                ],
                'reporting': [
                    'Reports can be scheduled for automatic generation',
                    'Custom date ranges are supported',
                    'Reports include relevant charts and visualizations',
                    'Sharing via email and links is available',
                    'Report templates are customizable'
                ]
            }
        };

        const patterns = criteriaPatterns[domain] || {};
        
        for (const [keyword, criteria] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return criteria;
            }
        }
        
        // Generic fallback
        return [
            'User can successfully complete the intended action',
            'Appropriate feedback is provided to the user',
            'Error states are handled gracefully',
            'Action completes within acceptable time limits'
        ];
    }

    generateContextualFeatureAcceptanceCriteria(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const featureCriteriaPatterns = {
            'Healthcare': {
                'delivery': [
                    'Integration with pharmacy systems for real-time inventory',
                    'GPS tracking works accurately for delivery routes',
                    'Notification system handles delivery status updates',
                    'Patient privacy and HIPAA compliance maintained',
                    'Emergency contact features for delivery issues'
                ]
            },
            'E-commerce': {
                'search': [
                    'Search index updates within 5 minutes of product changes',
                    'Advanced filtering supports multiple criteria combinations',
                    'Search performance maintained with high traffic',
                    'Mobile search interface is fully responsive',
                    'Search analytics capture user behavior data'
                ]
            },
            'SaaS': {
                'dashboard': [
                    'Real-time data refresh without full page reload',
                    'Dashboard widgets are drag-and-drop configurable',
                    'Data visualization supports multiple chart types',
                    'Export functionality works for all data views',
                    'Dashboard performance optimized for large datasets'
                ]
            }
        };

        const patterns = featureCriteriaPatterns[domain] || {};
        
        for (const [keyword, criteria] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return criteria;
            }
        }
        
        return this.generateContextualAcceptanceCriteria(formData);
    }

    generateContextualDependencies(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const dependencyPatterns = {
            'Healthcare': {
                'delivery': ['Pharmacy inventory system', 'GPS tracking service', 'SMS/Email notification service', 'Payment gateway'],
                'appointment': ['Provider calendar system', 'Patient management system', 'Notification service', 'Video conferencing platform']
            },
            'E-commerce': {
                'search': ['Product catalog database', 'Search engine (Elasticsearch)', 'Image processing service', 'Analytics tracking'],
                'payment': ['Payment processor API', 'Fraud detection service', 'Customer authentication', 'Order management system']
            },
            'SaaS': {
                'dashboard': ['Data warehouse', 'Analytics engine', 'Chart rendering library', 'User authentication'],
                'reporting': ['Report generator service', 'Data export service', 'Email service', 'Template engine']
            }
        };

        const patterns = dependencyPatterns[domain] || {};
        
        for (const [keyword, deps] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return deps;
            }
        }
        
        return ['User authentication', 'Database integration', 'API services'];
    }

    getContextualUserRole(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const rolePatterns = {
            'Healthcare': {
                'delivery': 'patient',
                'appointment': 'patient',
                'record': 'healthcare provider',
                'prescription': 'patient'
            },
            'E-commerce': {
                'search': 'online shopper',
                'payment': 'customer',
                'cart': 'buyer',
                'recommendation': 'customer'
            },
            'SaaS': {
                'dashboard': 'business analyst',
                'reporting': 'manager',
                'integration': 'system administrator',
                'notification': 'team member'
            }
        };

        const patterns = rolePatterns[domain] || {};
        
        for (const [keyword, role] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return role;
            }
        }
        
        return 'user';
    }

    enhanceDescriptionWithContext(formData) {
        const domain = formData.productDomain;
        const baseDescription = formData.description;
        
        const contextEnhancements = {
            'Healthcare': `In the healthcare domain, ${baseDescription}. This system must comply with HIPAA regulations and ensure patient data privacy while providing seamless care delivery.`,
            'E-commerce': `For the e-commerce platform, ${baseDescription}. This feature should enhance the shopping experience while driving conversion rates and customer satisfaction.`,
            'SaaS': `Within the SaaS platform, ${baseDescription}. This capability should improve user productivity and provide valuable business insights.`,
            'FinTech': `In the financial technology space, ${baseDescription}. This feature must ensure security compliance and provide transparent financial operations.`
        };
        
        return contextEnhancements[domain] || baseDescription;
    }

    generateSpecificUserValue(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const userValuePatterns = {
            'Healthcare': {
                'delivery': 'Enable patients to receive medications reliably and track delivery progress, improving medication adherence and health outcomes',
                'appointment': 'Streamline healthcare access by allowing patients to easily schedule and manage medical appointments',
                'record': 'Provide secure access to health information for better care coordination and informed decision-making'
            },
            'E-commerce': {
                'search': 'Help customers find desired products quickly and efficiently, increasing satisfaction and conversion rates',
                'payment': 'Provide secure and convenient payment options that build customer trust and reduce cart abandonment',
                'cart': 'Create a seamless shopping experience that encourages purchase completion'
            },
            'SaaS': {
                'dashboard': 'Enable data-driven decision making through real-time insights and customizable analytics',
                'reporting': 'Save time and improve accuracy in business reporting and stakeholder communication',
                'integration': 'Streamline workflows by connecting disparate systems and reducing manual data entry'
            }
        };

        const patterns = userValuePatterns[domain] || {};
        
        for (const [keyword, value] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return value;
            }
        }
        
        return formData.businessValue || 'Enable users to accomplish their tasks more efficiently and effectively';
    }

    generateContextualBusinessValue(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const businessValuePatterns = {
            'Healthcare': {
                'delivery': 'Improve patient medication adherence rates, reduce hospital readmissions, and enhance overall care quality',
                'appointment': 'Increase healthcare provider efficiency, reduce no-shows, and improve patient satisfaction scores'
            },
            'E-commerce': {
                'search': 'Increase product discovery, improve conversion rates, and enhance customer satisfaction',
                'payment': 'Reduce cart abandonment, increase transaction completion rates, and build customer trust'
            },
            'SaaS': {
                'dashboard': 'Enable faster decision-making, improve operational efficiency, and drive business growth',
                'reporting': 'Reduce manual reporting effort, improve data accuracy, and enhance stakeholder communication'
            }
        };

        const patterns = businessValuePatterns[domain] || {};
        
        for (const [keyword, value] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return value;
            }
        }
        
        return 'Improve user experience and drive business outcomes through enhanced functionality';
    }

    generateContextualSuccessMetrics(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const metricsPatterns = {
            'Healthcare': {
                'delivery': '95% on-time delivery rate, 90% patient satisfaction score, 25% reduction in medication adherence issues',
                'appointment': '40% reduction in no-show rates, 85% patient satisfaction with scheduling, 30% increase in appointment availability'
            },
            'E-commerce': {
                'search': '20% increase in search-to-purchase conversion, 15% improvement in search relevancy score, 30% reduction in zero-result searches',
                'payment': '25% reduction in cart abandonment, 99.9% payment processing uptime, 95% customer satisfaction with payment experience'
            },
            'SaaS': {
                'dashboard': '50% reduction in time to insights, 30% increase in user engagement, 90% user adoption rate',
                'reporting': '75% reduction in manual report generation time, 95% report accuracy rate, 85% stakeholder satisfaction'
            }
        };

        const patterns = metricsPatterns[domain] || {};
        
        for (const [keyword, metrics] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return metrics;
            }
        }
        
        return '20% improvement in user satisfaction and 15% increase in platform engagement';
    }

    generateContextualEpicAcceptanceCriteria(formData) {
        const domain = formData.productDomain;
        const description = formData.description.toLowerCase();
        
        const epicCriteriaPatterns = {
            'Healthcare': {
                'delivery': [
                    'Full integration with major pharmacy systems and delivery networks',
                    'HIPAA-compliant data handling and patient privacy protection',
                    'Real-time tracking capabilities with GPS integration',
                    'Comprehensive notification system for all stakeholders',
                    'Emergency contact and support features for delivery issues'
                ]
            },
            'E-commerce': {
                'search': [
                    'Advanced search algorithm with machine learning capabilities',
                    'Comprehensive filtering and sorting options',
                    'Mobile-responsive search interface',
                    'Search analytics and performance monitoring',
                    'Integration with inventory and pricing systems'
                ]
            },
            'SaaS': {
                'dashboard': [
                    'Real-time data processing and visualization capabilities',
                    'Customizable dashboard layouts and widgets',
                    'Export and sharing functionality',
                    'Mobile and desktop responsive design',
                    'Performance optimization for large datasets'
                ]
            }
        };

        const patterns = epicCriteriaPatterns[domain] || {};
        
        for (const [keyword, criteria] of Object.entries(patterns)) {
            if (description.includes(keyword)) {
                return criteria;
            }
        }
        
        return [
            'All core functionality is implemented and tested',
            'User experience meets quality standards',
            'Performance requirements are satisfied',
            'Integration with existing systems is successful',
            'Security and compliance requirements are met'
        ];
    }

    generateContextualEpicContext(formData) {
        const domain = formData.productDomain;
        return `This story is part of the ${domain} platform enhancement initiative, designed to improve user experience and drive business value through innovative technology solutions.`;
    }

    determinePriority(formData) {
        const description = formData.description.toLowerCase();
        
        // High priority keywords
        if (description.includes('urgent') || description.includes('critical') || description.includes('emergency')) {
            return 'Critical';
        }
        
        // Medium priority keywords
        if (description.includes('important') || description.includes('soon') || description.includes('needed')) {
            return 'High';
        }
        
        return 'Medium';
    }

    extractMainAction(description) {
        const actionWords = ['search', 'filter', 'manage', 'create', 'update', 'delete', 'view', 'process', 'analyze', 'track', 'monitor'];
        const lowerDesc = description.toLowerCase();
        
        for (const word of actionWords) {
            if (lowerDesc.includes(word)) {
                return word.charAt(0).toUpperCase() + word.slice(1);
            }
        }
        return 'Feature';
    }

    displayWorkItems(workItems) {
        console.log('Displaying work items:', workItems);
        
        this.outputPlaceholder.style.display = 'none';
        this.outputContent.style.display = 'block';
        this.copyBtn.style.display = 'inline-flex';
        this.regenerateBtn.style.display = 'inline-flex';

        let html = '';

        if (workItems.type === 'comprehensive') {
            html += this.formatEpic(workItems.epic);
            workItems.features.forEach(feature => {
                html += this.formatFeature(feature);
            });
            workItems.userStories.forEach(story => {
                html += this.formatUserStory(story);
            });
        } else {
            html = this.formatWorkItem(workItems);
        }

        this.workItemOutput.innerHTML = html;
    }

    formatWorkItem(item) {
        switch (item.type) {
            case 'epic':
                return this.formatEpic(item);
            case 'feature':
                return this.formatFeature(item);
            case 'scenario':
                return this.formatScenario(item);
            case 'user-story':
                return this.formatUserStory(item);
            default:
                return '<p>Unknown work item type</p>';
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
                ${feature.dependencies ? `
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
                    <strong>Context:</strong><br>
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
                    ${story.story}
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
                ${story.dependencies ? `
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

    setLoading(isLoading) {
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
                alert('Work items copied to clipboard!');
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
            alert('Work items copied to clipboard!');
        } catch (err) {
            alert('Failed to copy. Please copy manually.');
        }
        document.body.removeChild(textarea);
    }

    loadTemplate(templateKey) {
        const templates = {
            'ecommerce': {
                description: 'A comprehensive search and filter system that allows customers to quickly find products by category, price range, brand, ratings, and availability.',
                domain: 'E-commerce',
                user: 'Online shopper',
                businessValue: 'Increase conversion rate and reduce bounce rate',
                successMetrics: '25% increase in product discovery, 15% increase in conversion rate'
            },
            'dashboard': {
                description: 'A comprehensive analytics dashboard that displays key performance indicators, user engagement metrics, and business insights with real-time data visualization.',
                domain: 'SaaS',
                user: 'Business manager',
                businessValue: 'Enable data-driven decision making',
                successMetrics: '50% faster reporting, 30% increase in data usage'
            },
            'notifications': {
                description: 'A smart notification system that sends personalized, timely alerts to users about relevant updates based on their preferences and behavior.',
                domain: 'Productivity',
                user: 'Mobile app user',
                businessValue: 'Improve user engagement and retention',
                successMetrics: '40% increase in app engagement'
            },
            'onboarding': {
                description: 'An interactive onboarding flow that guides new users through account setup, feature discovery, and initial configuration.',
                domain: 'SaaS',
                user: 'New user',
                businessValue: 'Increase user activation and reduce churn',
                successMetrics: '60% increase in feature adoption'
            }
        };

        const template = templates[templateKey];
        if (template) {
            this.ideaDescription.value = template.description;
            document.getElementById('product-domain').value = template.domain;
            document.getElementById('target-user').value = template.user;
            document.getElementById('business-value').value = template.businessValue;
            document.getElementById('success-metrics').value = template.successMetrics;
            this.updateCharCount();
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Work Item Generator...');
    try {
        new WorkItemGenerator();
    } catch (error) {
        console.error('Error initializing Work Item Generator:', error);
    }
});
