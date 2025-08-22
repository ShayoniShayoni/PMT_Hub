// User Journey Mapper JavaScript
class UserJourneyMapper {
    constructor() {
        this.currentMode = 'form';
        this.journeyData = {};
        this.phases = [];
        this.currentView = 'visual';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupExamples();
        this.initializeDefaultPhases();
        this.setupCharacterCounters();
    }

    setupEventListeners() {
        // Mode toggle
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchMode(e.target.dataset.mode);
            });
        });

        // Form submission
        document.getElementById('journey-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmission();
        });

        document.getElementById('prompt-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handlePromptSubmission();
        });

        // Phase management
        document.getElementById('add-phase-btn').addEventListener('click', () => {
            this.addPhase();
        });

        // View switching
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchView(e.target.dataset.view);
            });
        });

        // Action buttons
        document.getElementById('export-journey-btn').addEventListener('click', () => {
            this.exportJourney();
        });

        document.getElementById('new-journey-btn').addEventListener('click', () => {
            this.resetForm();
        });

        // Journey type change
        document.getElementById('journey-type').addEventListener('change', (e) => {
            this.updatePhasesForJourneyType(e.target.value);
        });
    }

    setupExamples() {
        const examples = {
            ecommerce: {
                persona: "Maya is a 29-year-old fashion enthusiast working as a graphic designer in Bangalore. She's tech-savvy and values quality, unique designs, and sustainable fashion. Her primary goal is to find trendy, affordable clothing that matches her creative personality. She's comfortable shopping online but gets frustrated with poor return policies and sizing issues. Maya is motivated by self-expression, convenience, and supporting ethical brands.",
                journey: "Map Maya's complete journey from discovering our sustainable fashion e-commerce platform through Instagram ads to becoming a loyal customer who makes monthly purchases. Include her initial research phase, browsing products, reading reviews, first purchase experience, receiving and trying on items, potential returns, and factors that drive repeat purchases. Focus on touchpoints across mobile app, website, social media, customer service, delivery, and packaging experience."
            },
            banking: {
                persona: "Raj is a 35-year-old software engineer who recently moved to Mumbai for a new job. He's technically proficient but cautious about financial decisions. His primary goal is to open a comprehensive banking account with digital services for salary deposits, investments, and day-to-day transactions. He values security, transparency, and efficient customer service. His main concerns include hidden charges, complex processes, and poor digital experience.",
                journey: "Map Raj's journey from researching digital banking options to becoming an active user of our comprehensive banking platform. Include his research phase, account opening process, KYC verification, first login and setup, initial transactions, exploring investment options, using customer support, and ongoing relationship management. Focus on touchpoints across mobile app, website, branch visits, customer support, and documentation processes."
            },
            healthcare: {
                persona: "Priya is a 42-year-old working mother with two teenagers, living in Pune. She's moderately tech-savvy but prefers simple, intuitive interfaces. Her primary goal is to access convenient, reliable healthcare services for her family without long wait times or complex procedures. She's motivated by family well-being, time-saving, and cost-effective solutions. Her pain points include scheduling conflicts, long wait times, and lack of follow-up care.",
                journey: "Map Priya's journey from experiencing symptoms to receiving follow-up care through our telemedicine platform. Include her initial symptom research, finding our platform, registration and profile setup, booking appointment, consultation experience, receiving prescriptions, follow-up communications, and potential future bookings. Focus on touchpoints across mobile app, video consultation, pharmacy integration, and healthcare provider interactions."
            },
            education: {
                persona: "Arjun is a 26-year-old marketing executive looking to upskill in digital marketing and data analytics to advance his career. He's motivated, goal-oriented, and comfortable with technology. His primary goal is to gain practical, industry-relevant skills through flexible learning that fits his work schedule. He values hands-on projects, industry recognition, and career advancement opportunities. His challenges include time constraints and ensuring course quality.",
                journey: "Map Arjun's journey from discovering our online certification program to successfully completing the course and advancing his career. Include his research phase, comparing courses, enrollment process, onboarding, engaging with content, completing assignments, interacting with instructors and peers, certification completion, and applying learned skills. Focus on touchpoints across learning platform, mobile app, community forums, instructor interactions, and career services."
            }
        };

        document.querySelectorAll('.example-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const example = e.currentTarget.dataset.example;
                if (examples[example] && this.currentMode === 'prompt') {
                    document.getElementById('persona-prompt').value = examples[example].persona;
                    document.getElementById('journey-prompt').value = examples[example].journey;
                    this.updateCharacterCount('persona-prompt', 'persona-char-count', 1000);
                    this.updateCharacterCount('journey-prompt', 'journey-char-count', 1500);
                }
            });
        });
    }

    setupCharacterCounters() {
        const counters = [
            { input: 'design-prompt', counter: 'prompt-char-count', max: 500 },
            { input: 'persona-prompt', counter: 'persona-char-count', max: 1000 },
            { input: 'journey-prompt', counter: 'journey-char-count', max: 1500 }
        ];

        counters.forEach(({ input, counter, max }) => {
            const inputElement = document.getElementById(input);
            if (inputElement) {
                inputElement.addEventListener('input', () => {
                    this.updateCharacterCount(input, counter, max);
                });
            }
        });
    }

    updateCharacterCount(inputId, counterId, maxLength) {
        const input = document.getElementById(inputId);
        const counter = document.getElementById(counterId);
        if (input && counter) {
            const currentLength = input.value.length;
            counter.textContent = currentLength;
            
            if (currentLength > maxLength * 0.9) {
                counter.style.color = '#ef4444';
            } else if (currentLength > maxLength * 0.7) {
                counter.style.color = '#f59e0b';
            } else {
                counter.style.color = '#6b7280';
            }
        }
    }

    switchMode(mode) {
        this.currentMode = mode;
        
        // Update buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        // Show/hide sections
        document.getElementById('form-mode').style.display = mode === 'form' ? 'block' : 'none';
        document.getElementById('prompt-mode').style.display = mode === 'prompt' ? 'block' : 'none';
    }

    initializeDefaultPhases() {
        this.phases = [
            { name: 'Awareness', description: 'User becomes aware of need or problem' },
            { name: 'Consideration', description: 'User researches and evaluates options' },
            { name: 'Decision', description: 'User makes choice and takes action' },
            { name: 'Experience', description: 'User interacts with product/service' },
            { name: 'Advocacy', description: 'User shares experience and potentially returns' }
        ];
        this.renderPhases();
    }

    updatePhasesForJourneyType(journeyType) {
        const phaseTemplates = {
            'customer-acquisition': [
                { name: 'Discovery', description: 'User discovers your brand or product' },
                { name: 'Interest', description: 'User shows initial interest' },
                { name: 'Consideration', description: 'User evaluates your offering' },
                { name: 'Conversion', description: 'User becomes a customer' },
                { name: 'Onboarding', description: 'New customer gets started' }
            ],
            'onboarding': [
                { name: 'Welcome', description: 'User first accesses the product' },
                { name: 'Setup', description: 'User configures account and preferences' },
                { name: 'First Use', description: 'User completes first meaningful action' },
                { name: 'Value Discovery', description: 'User realizes product value' },
                { name: 'Habit Formation', description: 'User develops regular usage patterns' }
            ],
            'purchase': [
                { name: 'Need Recognition', description: 'User identifies a need or problem' },
                { name: 'Research', description: 'User gathers information about solutions' },
                { name: 'Evaluation', description: 'User compares options and makes decision' },
                { name: 'Purchase', description: 'User completes the transaction' },
                { name: 'Post-Purchase', description: 'User receives and evaluates purchase' }
            ],
            'support': [
                { name: 'Issue Recognition', description: 'User encounters a problem' },
                { name: 'Help Seeking', description: 'User looks for support options' },
                { name: 'Contact', description: 'User reaches out for help' },
                { name: 'Resolution', description: 'Issue is addressed and resolved' },
                { name: 'Follow-up', description: 'User evaluates support experience' }
            ],
            'retention': [
                { name: 'Regular Usage', description: 'User engages with product regularly' },
                { name: 'Value Realization', description: 'User experiences ongoing value' },
                { name: 'Engagement Decline', description: 'User activity decreases' },
                { name: 'Re-engagement', description: 'Efforts to bring user back' },
                { name: 'Loyalty', description: 'User becomes long-term advocate' }
            ]
        };

        if (phaseTemplates[journeyType]) {
            this.phases = [...phaseTemplates[journeyType]];
            this.renderPhases();
        }
    }

    addPhase() {
        this.phases.push({ name: '', description: '' });
        this.renderPhases();
    }

    removePhase(index) {
        this.phases.splice(index, 1);
        this.renderPhases();
    }

    renderPhases() {
        const container = document.getElementById('phases-container');
        container.innerHTML = '';

        this.phases.forEach((phase, index) => {
            const phaseElement = document.createElement('div');
            phaseElement.className = 'phase-item';
            phaseElement.innerHTML = `
                <div class="phase-number">${index + 1}</div>
                <input type="text" class="phase-input" placeholder="Phase name" 
                       value="${phase.name}" onchange="journeyMapper.updatePhase(${index}, 'name', this.value)">
                <input type="text" class="phase-input" placeholder="Phase description" 
                       value="${phase.description}" onchange="journeyMapper.updatePhase(${index}, 'description', this.value)">
                <button type="button" class="remove-phase-btn" onclick="journeyMapper.removePhase(${index})">Remove</button>
            `;
            container.appendChild(phaseElement);
        });
    }

    updatePhase(index, field, value) {
        if (this.phases[index]) {
            this.phases[index][field] = value;
        }
    }

    async handleFormSubmission() {
        const formData = this.collectFormData();
        if (!this.validateFormData(formData)) return;

        this.showLoading('generate-form-btn');
        
        try {
            await this.simulateProcessing(2000);
            this.journeyData = await this.generateJourneyFromForm(formData);
            this.displayJourneyMap();
        } catch (error) {
            console.error('Error generating journey:', error);
            alert('Error generating journey map. Please try again.');
        } finally {
            this.hideLoading('generate-form-btn');
        }
    }

    async handlePromptSubmission() {
        const promptData = this.collectPromptData();
        if (!this.validatePromptData(promptData)) return;

        this.showLoading('generate-prompt-btn');
        
        try {
            await this.simulateProcessing(2500);
            this.journeyData = await this.generateJourneyFromPrompt(promptData);
            this.displayJourneyMap();
        } catch (error) {
            console.error('Error generating journey:', error);
            alert('Error generating journey map. Please try again.');
        } finally {
            this.hideLoading('generate-prompt-btn');
        }
    }

    collectFormData() {
        return {
            persona: {
                name: document.getElementById('persona-name').value,
                ageRange: document.getElementById('age-range').value,
                location: document.getElementById('location').value,
                occupation: document.getElementById('occupation').value,
                techSavviness: document.getElementById('tech-savviness').value,
                incomeLevel: document.getElementById('income-level').value,
                primaryGoal: document.getElementById('primary-goal').value,
                secondaryGoals: document.getElementById('secondary-goals').value,
                motivations: Array.from(document.querySelectorAll('input[name="motivations"]:checked')).map(el => el.value),
                interests: document.getElementById('interests').value,
                preferredChannels: Array.from(document.getElementById('preferred-channels').selectedOptions).map(option => option.value),
                painPoints: document.getElementById('pain-points').value
            },
            journey: {
                type: document.getElementById('journey-type').value,
                scope: document.getElementById('journey-scope').value,
                description: document.getElementById('journey-description').value,
                phases: this.phases
            },
            context: {
                usageContext: document.getElementById('usage-context').value,
                deviceUsage: document.getElementById('device-usage').value,
                externalFactors: document.getElementById('external-factors').value
            }
        };
    }

    collectPromptData() {
        return {
            personaPrompt: document.getElementById('persona-prompt').value,
            journeyPrompt: document.getElementById('journey-prompt').value,
            focus: document.getElementById('journey-focus').value,
            detailLevel: document.getElementById('detail-level').value
        };
    }

    validateFormData(data) {
        if (!data.persona.name || !data.persona.primaryGoal || !data.journey.description) {
            alert('Please fill in all required fields.');
            return false;
        }
        return true;
    }

    validatePromptData(data) {
        if (!data.personaPrompt || !data.journeyPrompt) {
            alert('Please provide both persona and journey descriptions.');
            return false;
        }
        return true;
    }

    async generateJourneyFromForm(formData) {
        // Simulate AI processing and generate comprehensive journey map
        const generatedJourney = {
            persona: {
                name: formData.persona.name,
                demographics: `${formData.persona.ageRange} years old, ${formData.persona.occupation}, located in ${formData.persona.location}`,
                techLevel: formData.persona.techSavviness,
                primaryGoal: formData.persona.primaryGoal,
                motivations: formData.persona.motivations,
                painPoints: formData.persona.painPoints.split(',').map(p => p.trim()).filter(p => p)
            },
            overview: {
                type: formData.journey.type,
                scope: formData.journey.scope,
                description: formData.journey.description,
                context: formData.context.usageContext,
                device: formData.context.deviceUsage
            },
            phases: this.generateDetailedPhases(formData),
            insights: this.generateInsights(formData),
            painPoints: this.generateCriticalPainPoints(formData),
            opportunities: this.generateOpportunities(formData)
        };

        return generatedJourney;
    }

    async generateJourneyFromPrompt(promptData) {
        // Simulate AI processing of natural language prompts
        const parsedPersona = this.parsePersonaFromPrompt(promptData.personaPrompt);
        const parsedJourney = this.parseJourneyFromPrompt(promptData.journeyPrompt);

        const generatedJourney = {
            persona: parsedPersona,
            overview: {
                description: promptData.journeyPrompt.split('.')[0],
                focus: promptData.focus,
                detailLevel: promptData.detailLevel
            },
            phases: this.generatePhasesFromPrompt(promptData),
            insights: this.generateInsightsFromPrompt(promptData),
            painPoints: this.generatePainPointsFromPrompt(promptData),
            opportunities: this.generateOpportunitiesFromPrompt(promptData)
        };

        return generatedJourney;
    }

    parsePersonaFromPrompt(prompt) {
        // Extract key information from persona description
        const ageMatch = prompt.match(/(\d+)[-\s]year[-\s]old/i);
        const age = ageMatch ? ageMatch[1] : 'Not specified';
        
        const nameMatch = prompt.match(/^(\w+)\s+is/i);
        const name = nameMatch ? nameMatch[1] : 'User Persona';

        const occupationWords = ['manager', 'engineer', 'designer', 'analyst', 'executive', 'developer', 'specialist'];
        const occupation = occupationWords.find(word => prompt.toLowerCase().includes(word)) || 'Professional';

        return {
            name: name,
            demographics: `${age} years old, ${occupation}`,
            techLevel: prompt.toLowerCase().includes('tech-savvy') ? 'advanced' : 'intermediate',
            primaryGoal: this.extractGoal(prompt),
            motivations: this.extractMotivations(prompt),
            painPoints: this.extractPainPoints(prompt)
        };
    }

    extractGoal(text) {
        const goalKeywords = ['goal', 'wants', 'needs', 'looking for', 'seeking'];
        const sentences = text.split('.');
        for (let sentence of sentences) {
            for (let keyword of goalKeywords) {
                if (sentence.toLowerCase().includes(keyword)) {
                    return sentence.trim();
                }
            }
        }
        return 'Achieve primary objective';
    }

    extractMotivations(text) {
        const motivationKeywords = ['convenience', 'time-saving', 'cost', 'quality', 'efficiency', 'security'];
        return motivationKeywords.filter(keyword => text.toLowerCase().includes(keyword));
    }

    extractPainPoints(text) {
        const painKeywords = ['frustrated', 'problem', 'issue', 'difficulty', 'challenge', 'pain point'];
        const sentences = text.split('.');
        const painPoints = [];
        
        for (let sentence of sentences) {
            for (let keyword of painKeywords) {
                if (sentence.toLowerCase().includes(keyword)) {
                    painPoints.push(sentence.trim());
                    break;
                }
            }
        }
        return painPoints;
    }

    generateDetailedPhases(formData) {
        return this.phases.map((phase, index) => ({
            id: index + 1,
            name: phase.name,
            description: phase.description,
            touchpoints: this.generateTouchpoints(phase, formData),
            emotions: this.generateEmotions(phase, index),
            painPoints: this.generatePhasePainPoints(phase, formData),
            opportunities: this.generatePhaseOpportunities(phase, formData)
        }));
    }

    generatePhasesFromPrompt(promptData) {
        // Generate phases based on prompt analysis
        const commonPhases = [
            {
                id: 1,
                name: 'Discovery',
                description: 'Initial awareness and discovery',
                touchpoints: ['Social media', 'Search engines', 'Word of mouth', 'Advertising'],
                emotions: ['Curious', 'Hopeful', 'Uncertain'],
                painPoints: ['Information overload', 'Lack of trust', 'Too many options'],
                opportunities: ['Clear value proposition', 'Targeted messaging', 'Social proof']
            },
            {
                id: 2,
                name: 'Evaluation',
                description: 'Research and comparison phase',
                touchpoints: ['Website', 'Reviews', 'Comparison sites', 'Free trials'],
                emotions: ['Analytical', 'Cautious', 'Comparing'],
                painPoints: ['Complex pricing', 'Limited information', 'Difficult comparison'],
                opportunities: ['Transparent pricing', 'Detailed information', 'Easy comparison tools']
            },
            {
                id: 3,
                name: 'Decision',
                description: 'Making the final choice',
                touchpoints: ['Sales team', 'Demos', 'Testimonials', 'Pricing pages'],
                emotions: ['Confident', 'Excited', 'Anxious'],
                painPoints: ['High pressure sales', 'Hidden costs', 'Complex signup'],
                opportunities: ['Consultative approach', 'Clear pricing', 'Simple onboarding']
            },
            {
                id: 4,
                name: 'Onboarding',
                description: 'Getting started with the product',
                touchpoints: ['Welcome emails', 'Setup process', 'Tutorials', 'Support team'],
                emotions: ['Eager', 'Overwhelmed', 'Learning'],
                painPoints: ['Complex setup', 'Poor guidance', 'Technical issues'],
                opportunities: ['Guided setup', 'Progressive disclosure', 'Proactive support']
            },
            {
                id: 5,
                name: 'Usage',
                description: 'Regular interaction and value realization',
                touchpoints: ['Product interface', 'Mobile app', 'Support channels', 'Updates'],
                emotions: ['Satisfied', 'Productive', 'Habitual'],
                painPoints: ['Learning curve', 'Feature discovery', 'Performance issues'],
                opportunities: ['In-app guidance', 'Feature highlights', 'Performance optimization']
            }
        ];

        return commonPhases;
    }

    generateTouchpoints(phase, formData) {
        const touchpointMap = {
            'Awareness': ['Social media ads', 'Google search', 'Word of mouth', 'Content marketing'],
            'Consideration': ['Website', 'Product demos', 'Reviews', 'Comparison sites'],
            'Decision': ['Sales team', 'Pricing page', 'Free trial', 'Customer testimonials'],
            'Experience': ['Mobile app', 'Website', 'Customer support', 'Email notifications'],
            'Advocacy': ['Social media', 'Reviews platform', 'Referral program', 'Community forum']
        };

        return touchpointMap[phase.name] || ['Digital touchpoint', 'Human interaction', 'Self-service'];
    }

    generateEmotions(phase, index) {
        const emotionMap = [
            ['Curious', 'Hopeful', 'Uncertain'],
            ['Interested', 'Analytical', 'Comparing'],
            ['Confident', 'Excited', 'Committed'],
            ['Engaged', 'Learning', 'Satisfied'],
            ['Loyal', 'Advocate', 'Enthusiastic']
        ];

        return emotionMap[index] || ['Neutral', 'Engaged'];
    }

    generatePhasePainPoints(phase, formData) {
        const painPointMap = {
            'Awareness': ['Information overload', 'Unclear value proposition', 'Too many options'],
            'Consideration': ['Complex comparison', 'Limited trial options', 'Unclear pricing'],
            'Decision': ['High-pressure sales', 'Hidden costs', 'Long commitment'],
            'Experience': ['Steep learning curve', 'Poor user interface', 'Slow performance'],
            'Advocacy': ['Limited incentives', 'Difficult sharing', 'No recognition']
        };

        return painPointMap[phase.name] || ['Generic pain point'];
    }

    generatePhaseOpportunities(phase, formData) {
        const opportunityMap = {
            'Awareness': ['Clear messaging', 'Targeted advertising', 'Content marketing'],
            'Consideration': ['Interactive demos', 'Transparent pricing', 'Easy comparison'],
            'Decision': ['Consultative sales', 'Flexible pricing', 'Risk-free trial'],
            'Experience': ['Guided onboarding', 'Intuitive design', 'Performance optimization'],
            'Advocacy': ['Referral incentives', 'Easy sharing tools', 'Community building']
        };

        return opportunityMap[phase.name] || ['Improvement opportunity'];
    }

    generateInsights(formData) {
        return [
            {
                title: 'Primary User Motivation',
                description: `Users are primarily motivated by ${formData.persona.motivations.join(' and ')} when engaging with the product.`
            },
            {
                title: 'Critical Success Factor',
                description: `Success depends heavily on addressing the core goal: ${formData.persona.primaryGoal}`
            },
            {
                title: 'Device Usage Pattern',
                description: `Users primarily access through ${formData.context.deviceUsage} in ${formData.context.usageContext} context.`
            },
            {
                title: 'Journey Complexity',
                description: `This ${formData.journey.scope} journey requires ${this.phases.length} distinct phases for optimal user experience.`
            }
        ];
    }

    generateInsightsFromPrompt(promptData) {
        return [
            {
                title: 'Journey Focus',
                description: `This journey mapping focuses on ${promptData.focus} with ${promptData.detailLevel} level of detail.`
            },
            {
                title: 'User Context',
                description: 'Comprehensive user journey analysis based on provided persona and journey descriptions.'
            },
            {
                title: 'Key Opportunity Areas',
                description: 'Multiple touchpoint optimization opportunities identified across the journey.'
            }
        ];
    }

    generateCriticalPainPoints(formData) {
        return [
            {
                title: 'Information Overload',
                severity: 'high',
                description: 'Users struggle with too much information during decision-making phases.',
                impact: 'Leads to decision paralysis and abandonment'
            },
            {
                title: 'Complex Onboarding',
                severity: 'medium',
                description: 'Initial setup process is overwhelming for new users.',
                impact: 'Reduces time-to-value and increases churn'
            },
            {
                title: 'Lack of Guidance',
                severity: 'medium',
                description: 'Users need more contextual help throughout the journey.',
                impact: 'Increases support burden and user frustration'
            }
        ];
    }

    generatePainPointsFromPrompt(promptData) {
        return [
            {
                title: 'Expectation Mismatch',
                severity: 'high',
                description: 'User expectations may not align with actual experience.',
                impact: 'Can lead to disappointment and churn'
            },
            {
                title: 'Touchpoint Gaps',
                severity: 'medium',
                description: 'Potential gaps between different touchpoints in the journey.',
                impact: 'Creates friction and inconsistent experience'
            }
        ];
    }

    generateOpportunities(formData) {
        return [
            {
                title: 'Personalized Onboarding',
                impact: 'high',
                description: 'Create tailored onboarding flows based on user personas and goals.',
                effort: 'Medium implementation effort'
            },
            {
                title: 'Proactive Support',
                impact: 'high',
                description: 'Implement predictive support to address issues before they escalate.',
                effort: 'High implementation effort'
            },
            {
                title: 'Contextual Guidance',
                impact: 'medium',
                description: 'Add in-app guidance and tooltips for better user orientation.',
                effort: 'Low implementation effort'
            }
        ];
    }

    generateOpportunitiesFromPrompt(promptData) {
        return [
            {
                title: 'Experience Optimization',
                impact: 'high',
                description: 'Optimize key touchpoints identified in the journey analysis.',
                effort: 'Varies by touchpoint'
            },
            {
                title: 'Emotional Design',
                impact: 'medium',
                description: 'Design experiences that better match emotional states throughout the journey.',
                effort: 'Medium implementation effort'
            }
        ];
    }

    displayJourneyMap() {
        document.getElementById('input-section').style.display = 'none';
        document.getElementById('journey-output-section').style.display = 'block';
        
        this.renderPersonaSummary();
        this.renderJourneyOverview();
        this.renderVisualMap();
        this.renderDetailedView();
        this.renderInsightsView();
        
        // Scroll to output
        document.getElementById('journey-output-section').scrollIntoView({ behavior: 'smooth' });
    }

    renderPersonaSummary() {
        const container = document.getElementById('persona-summary');
        const persona = this.journeyData.persona;
        
        container.innerHTML = `
            <h4>👤 ${persona.name}</h4>
            <div class="persona-info">
                <div class="persona-detail">
                    <strong>Demographics:</strong> ${persona.demographics}
                </div>
                <div class="persona-detail">
                    <strong>Tech Level:</strong> ${persona.techLevel}
                </div>
                <div class="persona-detail">
                    <strong>Primary Goal:</strong> ${persona.primaryGoal}
                </div>
                <div class="persona-detail">
                    <strong>Motivations:</strong> ${Array.isArray(persona.motivations) ? persona.motivations.join(', ') : persona.motivations}
                </div>
            </div>
        `;
    }

    renderJourneyOverview() {
        const container = document.getElementById('journey-overview');
        const overview = this.journeyData.overview;
        
        container.innerHTML = `
            <h4>🛤️ Journey Overview</h4>
            <div class="journey-info">
                <div class="journey-detail">
                    <strong>Type:</strong> ${overview.type || 'Custom Journey'}
                </div>
                <div class="journey-detail">
                    <strong>Scope:</strong> ${overview.scope || 'Comprehensive'}
                </div>
                <div class="journey-detail">
                    <strong>Context:</strong> ${overview.context || 'Multi-context'}
                </div>
                <div class="journey-detail">
                    <strong>Primary Device:</strong> ${overview.device || 'Multi-device'}
                </div>
                <div class="journey-detail" style="margin-top: 10px;">
                    <strong>Description:</strong> ${overview.description}
                </div>
            </div>
        `;
    }

    renderVisualMap() {
        const container = document.getElementById('journey-map-canvas');
        const phases = this.journeyData.phases;
        
        let html = '';
        phases.forEach(phase => {
            html += `
                <div class="journey-phase">
                    <div class="phase-header">
                        <div class="phase-number-visual">${phase.id}</div>
                        <div class="phase-title">${phase.name}</div>
                    </div>
                    <div class="phase-content">
                        <div class="touchpoints">
                            <h5>🔗 Touchpoints</h5>
                            <div class="item-list">
                                ${phase.touchpoints.map(item => `<div class="item touchpoint-item">${item}</div>`).join('')}
                            </div>
                        </div>
                        <div class="emotions">
                            <h5>😊 Emotions</h5>
                            <div class="item-list">
                                ${phase.emotions.map(item => `<div class="item emotion-item">${item}</div>`).join('')}
                            </div>
                        </div>
                        <div class="pain-points">
                            <h5>😰 Pain Points</h5>
                            <div class="item-list">
                                ${phase.painPoints.map(item => `<div class="item pain-point-item">${item}</div>`).join('')}
                            </div>
                        </div>
                        <div class="opportunities">
                            <h5>🚀 Opportunities</h5>
                            <div class="item-list">
                                ${phase.opportunities.map(item => `<div class="item opportunity-item">${item}</div>`).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    renderDetailedView() {
        const container = document.getElementById('detailed-phases');
        const phases = this.journeyData.phases;
        
        let html = '<div class="detailed-content">';
        
        phases.forEach(phase => {
            html += `
                <div class="phase-detail-card">
                    <h4>Phase ${phase.id}: ${phase.name}</h4>
                    <p class="phase-description">${phase.description}</p>
                    
                    <div class="detail-sections">
                        <div class="detail-section">
                            <h5>Touchpoints</h5>
                            <ul>
                                ${phase.touchpoints.map(item => `<li>${item}</li>`).join('')}
                            </ul>
                        </div>
                        
                        <div class="detail-section">
                            <h5>Emotional State</h5>
                            <div class="emotion-tags">
                                ${phase.emotions.map(emotion => `<span class="emotion-tag">${emotion}</span>`).join('')}
                            </div>
                        </div>
                        
                        <div class="detail-section">
                            <h5>Pain Points</h5>
                            <ul class="pain-list">
                                ${phase.painPoints.map(item => `<li class="pain-item">${item}</li>`).join('')}
                            </ul>
                        </div>
                        
                        <div class="detail-section">
                            <h5>Opportunities</h5>
                            <ul class="opportunity-list">
                                ${phase.opportunities.map(item => `<li class="opportunity-item">${item}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }

    renderInsightsView() {
        // Render key insights
        const insightsContainer = document.getElementById('key-insights');
        insightsContainer.innerHTML = this.journeyData.insights.map(insight => `
            <div class="insight-card">
                <div class="insight-title">${insight.title}</div>
                <div class="insight-description">${insight.description}</div>
            </div>
        `).join('');

        // Render critical pain points
        const painPointsContainer = document.getElementById('critical-pain-points');
        painPointsContainer.innerHTML = this.journeyData.painPoints.map(point => `
            <div class="pain-point-card">
                <div class="card-header">
                    <h5>${point.title}</h5>
                    <span class="severity-badge severity-${point.severity}">${point.severity.toUpperCase()}</span>
                </div>
                <p>${point.description}</p>
                <div class="impact-note">
                    <strong>Impact:</strong> ${point.impact}
                </div>
            </div>
        `).join('');

        // Render opportunities
        const opportunitiesContainer = document.getElementById('improvement-opportunities');
        opportunitiesContainer.innerHTML = this.journeyData.opportunities.map(opp => `
            <div class="opportunity-card">
                <div class="card-header">
                    <h5>${opp.title}</h5>
                    <span class="impact-badge impact-${opp.impact}">${opp.impact.toUpperCase()} IMPACT</span>
                </div>
                <p>${opp.description}</p>
                <div class="effort-note">
                    <strong>Effort:</strong> ${opp.effort}
                </div>
            </div>
        `).join('');

        // Render emotional analysis
        const emotionalContainer = document.getElementById('emotional-analysis');
        emotionalContainer.innerHTML = `
            <div class="emotional-chart">
                <h5>Emotional Journey Visualization</h5>
                <div class="chart-container">
                    <p>Interactive emotional journey chart would be rendered here with user's emotional state progression through each phase.</p>
                </div>
            </div>
        `;
    }

    switchView(view) {
        this.currentView = view;
        
        // Update buttons
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        // Show/hide views
        document.getElementById('visual-view').style.display = view === 'visual' ? 'block' : 'none';
        document.getElementById('detailed-view').style.display = view === 'detailed' ? 'block' : 'none';
        document.getElementById('insights-view').style.display = view === 'insights' ? 'block' : 'none';
    }

    showLoading(buttonId) {
        const button = document.getElementById(buttonId);
        const btnText = button.querySelector('.btn-text');
        const btnLoading = button.querySelector('.btn-loading');
        
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        button.disabled = true;
    }

    hideLoading(buttonId) {
        const button = document.getElementById(buttonId);
        const btnText = button.querySelector('.btn-text');
        const btnLoading = button.querySelector('.btn-loading');
        
        btnText.style.display = 'block';
        btnLoading.style.display = 'none';
        button.disabled = false;
    }

    async simulateProcessing(duration) {
        return new Promise(resolve => setTimeout(resolve, duration));
    }

    exportJourney() {
        const exportData = {
            timestamp: new Date().toISOString(),
            journey: this.journeyData
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `user-journey-map-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    resetForm() {
        document.getElementById('input-section').style.display = 'block';
        document.getElementById('journey-output-section').style.display = 'none';
        
        // Reset forms
        document.getElementById('journey-form').reset();
        document.getElementById('prompt-form').reset();
        
        // Reset phases
        this.initializeDefaultPhases();
        
        // Reset character counters
        document.getElementById('persona-char-count').textContent = '0';
        document.getElementById('journey-char-count').textContent = '0';
        
        // Scroll to top
        document.getElementById('input-section').scrollIntoView({ behavior: 'smooth' });
    }
}

// Initialize the User Journey Mapper
let journeyMapper;
document.addEventListener('DOMContentLoaded', () => {
    journeyMapper = new UserJourneyMapper();
});
