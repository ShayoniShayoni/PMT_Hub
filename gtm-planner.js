// GTM Planner JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeGTMPlanner();
});

function initializeGTMPlanner() {
    setupModeSelector();
    setupFormValidation();
    setupCharacterCounters();
    setupEventListeners();
    setupToastContainer();
    
    // Set default mode
    switchMode('comprehensive');
}

// Mode Management
function setupModeSelector() {
    const modeBtns = document.querySelectorAll('.mode-btn');
    const modeContents = document.querySelectorAll('.input-section');
    
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            switchMode(mode);
        });
    });
}

function switchMode(mode) {
    const modeBtns = document.querySelectorAll('.mode-btn');
    const modeContents = document.querySelectorAll('.input-section');
    
    modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    modeContents.forEach(content => {
        content.style.display = content.id === `${mode}-mode` ? 'block' : 'none';
    });
}

// Character Counters
function setupCharacterCounters() {
    const textareas = document.querySelectorAll('textarea');
    
    textareas.forEach(textarea => {
        const charCount = textarea.nextElementSibling;
        if (charCount && charCount.classList.contains('char-count')) {
            updateCharacterCount(textarea, charCount);
            textarea.addEventListener('input', () => {
                updateCharacterCount(textarea, charCount);
            });
        }
    });
}

function updateCharacterCount(textarea, charCountElement) {
    const count = textarea.value.length;
    const maxLength = textarea.getAttribute('maxlength') || 'No limit';
    charCountElement.textContent = maxLength === 'No limit' ? `${count} characters` : `${count}/${maxLength}`;
}

// Event Listeners
function setupEventListeners() {
    // Generate button listeners
    const generateBtns = document.querySelectorAll('.generate-btn');
    generateBtns.forEach(btn => {
        btn.addEventListener('click', handleGenerate);
    });
    
    // Copy and download listeners
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('copy-btn')) {
            copyGTMPlan();
        } else if (e.target.classList.contains('download-btn')) {
            downloadGTMPlan();
        } else if (e.target.classList.contains('new-plan-btn')) {
            resetForm();
        }
    });
}

// Form Validation
function setupFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handleGenerate(e);
        });
    });
}

// Generate GTM Plan
async function handleGenerate(e) {
    e.preventDefault();
    
    const button = e.target;
    const mode = document.querySelector('.mode-btn.active').dataset.mode;
    
    try {
        setLoadingState(button, true);
        
        const formData = collectFormData(mode);
        if (!validateFormData(formData, mode)) {
            showToast('Please fill in all required fields', 'error');
            return;
        }
        
        const gtmPlan = generateGTMPlan(formData, mode);
        displayGTMPlan(gtmPlan);
        
        // Scroll to output
        document.getElementById('output-section').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        showToast('GTM plan generated successfully!', 'success');
        
    } catch (error) {
        console.error('Error generating GTM plan:', error);
        showToast('Error generating GTM plan. Please try again.', 'error');
    } finally {
        setLoadingState(button, false);
    }
}

// Collect Form Data
function collectFormData(mode) {
    const data = {
        mode: mode,
        timestamp: new Date().toLocaleString()
    };
    
    if (mode === 'comprehensive') {
        // Product & Market Overview
        data.productName = getValue('product-name');
        data.productDescription = getValue('product-description');
        data.targetMarket = getValue('target-market');
        data.marketSize = getValue('market-size');
        data.businessModel = getValue('business-model');
        
        // Target Market Segmentation
        data.primaryPersona = getValue('primary-persona');
        data.secondaryPersona = getValue('secondary-persona');
        data.demographics = getValue('demographics');
        data.geographicMarkets = getCheckedValues('geographic-markets input[type="checkbox"]');
        data.psychographics = getValue('psychographics');
        data.behaviorPatterns = getValue('behavior-patterns');
        
        // Positioning & Messaging
        data.valueProposition = getValue('value-proposition');
        data.positioningStrategy = getCheckedValue('positioning-strategy input[type="radio"]');
        data.keyMessages = getValue('key-messages');
        data.brandPromise = getValue('brand-promise');
        
        // Competitive Analysis
        data.primaryCompetitors = getValue('primary-competitors');
        data.competitiveAdvantage = getValue('competitive-advantage');
        data.threatAnalysis = getValue('threat-analysis');
        
        // Pricing Strategy
        data.pricingModel = getValue('pricing-model');
        data.pricePoint = getValue('price-point');
        data.pricingConsiderations = getCheckedValues('pricing-considerations input[type="checkbox"]');
        data.competitivePricing = getValue('competitive-pricing');
        
        // GTM Channels
        data.salesChannels = getCheckedValues('sales-channels input[type="checkbox"]');
        data.marketingChannels = getCheckedValues('marketing-channels input[type="checkbox"]');
        data.partnerChannels = getValue('partner-channels');
        data.distributionStrategy = getValue('distribution-strategy');
        
        // Launch Timeline
        data.launchDate = getValue('launch-date');
        data.preLaunchActivities = getValue('pre-launch-activities');
        data.launchPhases = getValue('launch-phases');
        data.postLaunchMilestones = getValue('post-launch-milestones');
        
        // Success Metrics
        data.revenueTargets = getValue('revenue-targets');
        data.customerTargets = getValue('customer-targets');
        data.marketShareTargets = getValue('market-share-targets');
        data.performanceKPIs = getValue('performance-kpis');
        
    } else if (mode === 'quick') {
        // Quick Launch mode
        data.productOverview = getValue('quick-product-overview');
        data.targetAudience = getValue('quick-target-audience');
        data.launchGoals = getValue('quick-launch-goals');
        data.timeline = getValue('quick-timeline');
        data.budget = getValue('quick-budget');
        data.channels = getValue('quick-channels');
        data.messaging = getValue('quick-messaging');
        data.successMetrics = getValue('quick-success-metrics');
    }
    
    return data;
}

// Helper Functions
function getValue(id) {
    const element = document.getElementById(id);
    return element ? element.value.trim() : '';
}

function getCheckedValues(selector) {
    const checkboxes = document.querySelectorAll(selector);
    return Array.from(checkboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value);
}

function getCheckedValue(selector) {
    const radio = document.querySelector(`${selector}:checked`);
    return radio ? radio.value : '';
}

// Validation
function validateFormData(data, mode) {
    if (mode === 'comprehensive') {
        const requiredFields = [
            'productName', 'productDescription', 'targetMarket', 
            'primaryPersona', 'valueProposition', 'launchDate'
        ];
        return requiredFields.every(field => data[field] && data[field].length > 0);
    } else if (mode === 'quick') {
        const requiredFields = [
            'productOverview', 'targetAudience', 'launchGoals', 'timeline'
        ];
        return requiredFields.every(field => data[field] && data[field].length > 0);
    }
    return false;
}

// Generate GTM Plan
function generateGTMPlan(data, mode) {
    if (mode === 'comprehensive') {
        return generateComprehensiveGTMPlan(data);
    } else {
        return generateQuickGTMPlan(data);
    }
}

function generateComprehensiveGTMPlan(data) {
    return {
        title: `Go-to-Market Plan: ${data.productName}`,
        executiveSummary: generateExecutiveSummary(data),
        productOverview: generateProductOverview(data),
        marketAnalysis: generateMarketAnalysis(data),
        targetSegmentation: generateTargetSegmentation(data),
        positioningStrategy: generatePositioningStrategy(data),
        competitiveAnalysis: generateCompetitiveAnalysis(data),
        pricingStrategy: generatePricingStrategy(data),
        channelStrategy: generateChannelStrategy(data),
        launchTimeline: generateLaunchTimeline(data),
        successMetrics: generateSuccessMetrics(data),
        riskMitigation: generateRiskMitigation(data),
        nextSteps: generateNextSteps(data)
    };
}

function generateQuickGTMPlan(data) {
    return {
        title: `Quick Launch Plan`,
        overview: generateQuickOverview(data),
        targetAudience: generateQuickTargetAudience(data),
        launchStrategy: generateQuickLaunchStrategy(data),
        timeline: generateQuickTimeline(data),
        channels: generateQuickChannels(data),
        messaging: generateQuickMessaging(data),
        budget: generateQuickBudget(data),
        metrics: generateQuickMetrics(data),
        actionItems: generateQuickActionItems(data)
    };
}

// Comprehensive GTM Plan Generators
function generateExecutiveSummary(data) {
    return `
        <h4>Executive Summary</h4>
        <p><strong>Product:</strong> ${data.productName}</p>
        <p><strong>Target Market:</strong> ${data.targetMarket}</p>
        <p><strong>Launch Date:</strong> ${data.launchDate}</p>
        <p><strong>Business Model:</strong> ${data.businessModel}</p>
        <p>${data.productDescription}</p>
        
        <h5>Key Success Factors:</h5>
        <ul>
            <li>Clear value proposition: ${data.valueProposition}</li>
            <li>Defined target segments with primary focus on ${data.primaryPersona}</li>
            <li>Multi-channel approach across ${data.salesChannels.length + data.marketingChannels.length} channels</li>
            <li>Competitive pricing strategy with ${data.pricingModel} model</li>
        </ul>
    `;
}

function generateProductOverview(data) {
    return `
        <h4>Product Overview</h4>
        <p><strong>Product Name:</strong> ${data.productName}</p>
        <p><strong>Description:</strong> ${data.productDescription}</p>
        <p><strong>Value Proposition:</strong> ${data.valueProposition}</p>
        <p><strong>Brand Promise:</strong> ${data.brandPromise}</p>
        
        <h5>Key Features & Benefits:</h5>
        <p>Our product addresses critical market needs by delivering ${data.valueProposition.toLowerCase()}. 
        This positions us uniquely in the ${data.targetMarket} space with a compelling reason for customers to choose our solution.</p>
    `;
}

function generateMarketAnalysis(data) {
    return `
        <h4>Market Analysis</h4>
        <p><strong>Target Market:</strong> ${data.targetMarket}</p>
        <p><strong>Market Size:</strong> ${data.marketSize}</p>
        
        <h5>Geographic Markets:</h5>
        <ul>
            ${data.geographicMarkets.map(market => `<li>${market}</li>`).join('')}
        </ul>
        
        <h5>Market Dynamics:</h5>
        <p>The market is characterized by ${data.psychographics}. Customer behavior patterns indicate ${data.behaviorPatterns}.</p>
        
        <h5>Market Opportunity:</h5>
        <p>Based on our analysis, the total addressable market represents a significant opportunity, 
        particularly in the segments we're targeting with our ${data.businessModel} approach.</p>
    `;
}

function generateTargetSegmentation(data) {
    return `
        <h4>Target Market Segmentation</h4>
        
        <div class="gtm-cards">
            <div class="gtm-card">
                <h5>Primary Persona</h5>
                <p>${data.primaryPersona}</p>
            </div>
            <div class="gtm-card">
                <h5>Secondary Persona</h5>
                <p>${data.secondaryPersona}</p>
            </div>
        </div>
        
        <h5>Demographics:</h5>
        <p>${data.demographics}</p>
        
        <h5>Psychographics:</h5>
        <p>${data.psychographics}</p>
        
        <h5>Behavioral Patterns:</h5>
        <p>${data.behaviorPatterns}</p>
    `;
}

function generatePositioningStrategy(data) {
    return `
        <h4>Positioning Strategy</h4>
        <p><strong>Positioning Approach:</strong> ${data.positioningStrategy}</p>
        <p><strong>Value Proposition:</strong> ${data.valueProposition}</p>
        
        <h5>Key Messages:</h5>
        <p>${data.keyMessages}</p>
        
        <h5>Brand Promise:</h5>
        <p>${data.brandPromise}</p>
        
        <h5>Messaging Framework:</h5>
        <p>Our messaging will consistently emphasize our ${data.positioningStrategy.toLowerCase()} positioning, 
        ensuring that all communications reinforce our core value proposition and brand promise.</p>
    `;
}

function generateCompetitiveAnalysis(data) {
    return `
        <h4>Competitive Analysis</h4>
        
        <h5>Primary Competitors:</h5>
        <p>${data.primaryCompetitors}</p>
        
        <h5>Competitive Advantage:</h5>
        <p>${data.competitiveAdvantage}</p>
        
        <h5>Threat Analysis:</h5>
        <p>${data.threatAnalysis}</p>
        
        <h5>Competitive Positioning:</h5>
        <table class="competitor-table">
            <thead>
                <tr>
                    <th>Factor</th>
                    <th>Our Product</th>
                    <th>Competition</th>
                    <th>Advantage</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Value Proposition</td>
                    <td>${data.valueProposition}</td>
                    <td>Traditional approaches</td>
                    <td>✓ Differentiated</td>
                </tr>
                <tr>
                    <td>Pricing</td>
                    <td>${data.pricePoint}</td>
                    <td>Higher market rates</td>
                    <td>✓ Competitive</td>
                </tr>
                <tr>
                    <td>Positioning</td>
                    <td>${data.positioningStrategy}</td>
                    <td>Generic positioning</td>
                    <td>✓ Focused</td>
                </tr>
            </tbody>
        </table>
    `;
}

function generatePricingStrategy(data) {
    const considerations = data.pricingConsiderations.map(c => `<li>${c}</li>`).join('');
    
    return `
        <h4>Pricing Strategy</h4>
        
        <div class="pricing-tiers">
            <div class="pricing-tier">
                <h5>Primary Offering</h5>
                <div class="price">${data.pricePoint}</div>
                <p><strong>Model:</strong> ${data.pricingModel}</p>
                <ul>
                    <li>Competitive market positioning</li>
                    <li>Value-based pricing approach</li>
                    <li>Flexible terms available</li>
                </ul>
            </div>
        </div>
        
        <h5>Pricing Considerations:</h5>
        <ul>
            ${considerations}
        </ul>
        
        <h5>Competitive Pricing Analysis:</h5>
        <p>${data.competitivePricing}</p>
        
        <h5>Pricing Rationale:</h5>
        <p>Our ${data.pricingModel} pricing model is designed to capture value while remaining competitive. 
        The ${data.pricePoint} price point reflects our positioning and the unique value we deliver to customers.</p>
    `;
}

function generateChannelStrategy(data) {
    const salesChannels = data.salesChannels.map(c => `<li>${c}</li>`).join('');
    const marketingChannels = data.marketingChannels.map(c => `<li>${c}</li>`).join('');
    
    return `
        <h4>Channel Strategy</h4>
        
        <div class="channel-strategy-grid">
            <div class="channel-strategy-item">
                <h6>Sales Channels</h6>
                <ul>
                    ${salesChannels}
                </ul>
            </div>
            <div class="channel-strategy-item">
                <h6>Marketing Channels</h6>
                <ul>
                    ${marketingChannels}
                </ul>
            </div>
            <div class="channel-strategy-item">
                <h6>Distribution Strategy</h6>
                <p>${data.distributionStrategy}</p>
            </div>
            <div class="channel-strategy-item">
                <h6>Partner Channels</h6>
                <p>${data.partnerChannels}</p>
            </div>
        </div>
        
        <h5>Channel Integration:</h5>
        <p>Our multi-channel approach ensures consistent messaging and customer experience across all touchpoints. 
        We'll leverage ${data.salesChannels.length} sales channels and ${data.marketingChannels.length} marketing channels 
        to maximize reach and effectiveness.</p>
    `;
}

function generateLaunchTimeline(data) {
    return `
        <h4>Launch Timeline</h4>
        <p><strong>Target Launch Date:</strong> ${data.launchDate}</p>
        
        <div class="timeline">
            <div class="timeline-phase">
                <h5>Pre-Launch Phase (8-12 weeks before)</h5>
                <p>Foundation and preparation activities</p>
                <ul>
                    ${data.preLaunchActivities.split('\n').map(activity => activity.trim() ? `<li>${activity.trim()}</li>` : '').join('')}
                </ul>
            </div>
            
            <div class="timeline-phase">
                <h5>Launch Phase (Launch week)</h5>
                <p>Go-live and initial market introduction</p>
                <ul>
                    ${data.launchPhases.split('\n').map(phase => phase.trim() ? `<li>${phase.trim()}</li>` : '').join('')}
                </ul>
            </div>
            
            <div class="timeline-phase">
                <h5>Post-Launch Phase (1-6 months after)</h5>
                <p>Optimization and scaling activities</p>
                <ul>
                    ${data.postLaunchMilestones.split('\n').map(milestone => milestone.trim() ? `<li>${milestone.trim()}</li>` : '').join('')}
                </ul>
            </div>
        </div>
    `;
}

function generateSuccessMetrics(data) {
    return `
        <h4>Success Metrics & KPIs</h4>
        
        <div class="metrics-dashboard">
            <div class="metric-card">
                <h6>Revenue Targets</h6>
                <div class="value">${data.revenueTargets}</div>
                <div class="description">Monthly/Quarterly Revenue Goals</div>
            </div>
            <div class="metric-card">
                <h6>Customer Targets</h6>
                <div class="value">${data.customerTargets}</div>
                <div class="description">Customer Acquisition Goals</div>
            </div>
            <div class="metric-card">
                <h6>Market Share</h6>
                <div class="value">${data.marketShareTargets}</div>
                <div class="description">Target Market Penetration</div>
            </div>
        </div>
        
        <h5>Performance KPIs:</h5>
        <p>${data.performanceKPIs}</p>
        
        <h5>Measurement Framework:</h5>
        <ul>
            <li><strong>Leading Indicators:</strong> Website traffic, lead generation, trial sign-ups</li>
            <li><strong>Conversion Metrics:</strong> Lead-to-customer conversion, trial-to-paid conversion</li>
            <li><strong>Lagging Indicators:</strong> Revenue, customer acquisition cost, lifetime value</li>
            <li><strong>Engagement Metrics:</strong> Product usage, customer satisfaction, retention rates</li>
        </ul>
    `;
}

function generateRiskMitigation(data) {
    return `
        <h4>Risk Mitigation</h4>
        
        <div class="gtm-cards">
            <div class="gtm-card">
                <h5>Market Risks</h5>
                <ul>
                    <li>Competitive response</li>
                    <li>Market timing</li>
                    <li>Economic conditions</li>
                </ul>
            </div>
            <div class="gtm-card">
                <h5>Execution Risks</h5>
                <ul>
                    <li>Resource constraints</li>
                    <li>Technical challenges</li>
                    <li>Team capacity</li>
                </ul>
            </div>
            <div class="gtm-card">
                <h5>Customer Risks</h5>
                <ul>
                    <li>Adoption barriers</li>
                    <li>Value perception</li>
                    <li>Support requirements</li>
                </ul>
            </div>
        </div>
        
        <h5>Mitigation Strategies:</h5>
        <ul>
            <li><strong>Competitive Monitoring:</strong> Regular competitive analysis and rapid response capabilities</li>
            <li><strong>Agile Execution:</strong> Flexible timeline and resource allocation</li>
            <li><strong>Customer Validation:</strong> Continuous feedback collection and product iteration</li>
            <li><strong>Channel Diversification:</strong> Multiple channel strategy to reduce dependency risks</li>
        </ul>
    `;
}

function generateNextSteps(data) {
    return `
        <h4>Next Steps & Action Items</h4>
        
        <div class="timeline">
            <div class="timeline-phase">
                <h5>Immediate Actions (Next 2 weeks)</h5>
                <ul>
                    <li>Finalize pricing and packaging details</li>
                    <li>Complete competitive intelligence gathering</li>
                    <li>Set up tracking and analytics infrastructure</li>
                    <li>Begin content creation for marketing materials</li>
                </ul>
            </div>
            
            <div class="timeline-phase">
                <h5>Short-term Actions (Next 4 weeks)</h5>
                <ul>
                    <li>Execute pre-launch marketing campaigns</li>
                    <li>Train sales and support teams</li>
                    <li>Establish partner relationships</li>
                    <li>Set up customer onboarding processes</li>
                </ul>
            </div>
            
            <div class="timeline-phase">
                <h5>Ongoing Actions</h5>
                <ul>
                    <li>Monitor KPIs and adjust strategies</li>
                    <li>Gather customer feedback and iterate</li>
                    <li>Scale successful channels</li>
                    <li>Prepare for next phase expansion</li>
                </ul>
            </div>
        </div>
    `;
}

// Quick GTM Plan Generators
function generateQuickOverview(data) {
    return `
        <h4>Product Overview</h4>
        <p>${data.productOverview}</p>
        
        <h5>Launch Goals:</h5>
        <p>${data.launchGoals}</p>
    `;
}

function generateQuickTargetAudience(data) {
    return `
        <h4>Target Audience</h4>
        <p>${data.targetAudience}</p>
    `;
}

function generateQuickLaunchStrategy(data) {
    return `
        <h4>Launch Strategy</h4>
        <p>This quick launch plan focuses on rapid market entry with a streamlined approach. 
        The strategy emphasizes speed to market while maintaining quality and customer focus.</p>
        
        <h5>Key Success Factors:</h5>
        <ul>
            <li>Clear target audience definition</li>
            <li>Focused channel strategy</li>
            <li>Compelling messaging</li>
            <li>Measurable success metrics</li>
        </ul>
    `;
}

function generateQuickTimeline(data) {
    return `
        <h4>Launch Timeline</h4>
        <p>${data.timeline}</p>
        
        <div class="timeline">
            <div class="timeline-phase">
                <h5>Week 1-2: Preparation</h5>
                <ul>
                    <li>Finalize product and messaging</li>
                    <li>Set up tracking and analytics</li>
                    <li>Prepare marketing materials</li>
                </ul>
            </div>
            
            <div class="timeline-phase">
                <h5>Week 3-4: Launch</h5>
                <ul>
                    <li>Execute go-to-market campaigns</li>
                    <li>Activate sales channels</li>
                    <li>Monitor initial performance</li>
                </ul>
            </div>
            
            <div class="timeline-phase">
                <h5>Week 5-8: Optimization</h5>
                <ul>
                    <li>Analyze performance data</li>
                    <li>Optimize based on learnings</li>
                    <li>Scale successful activities</li>
                </ul>
            </div>
        </div>
    `;
}

function generateQuickChannels(data) {
    return `
        <h4>Distribution Channels</h4>
        <p>${data.channels}</p>
        
        <h5>Channel Strategy:</h5>
        <ul>
            <li>Focus on highest-impact channels</li>
            <li>Test and iterate quickly</li>
            <li>Scale what works</li>
        </ul>
    `;
}

function generateQuickMessaging(data) {
    return `
        <h4>Messaging Strategy</h4>
        <p>${data.messaging}</p>
        
        <h5>Key Messages:</h5>
        <ul>
            <li>Clear value proposition</li>
            <li>Compelling call-to-action</li>
            <li>Consistent across channels</li>
        </ul>
    `;
}

function generateQuickBudget(data) {
    return `
        <h4>Budget Allocation</h4>
        <p>${data.budget}</p>
        
        <h5>Budget Priorities:</h5>
        <ul>
            <li>High-impact marketing activities</li>
            <li>Channel optimization</li>
            <li>Performance measurement</li>
        </ul>
    `;
}

function generateQuickMetrics(data) {
    return `
        <h4>Success Metrics</h4>
        <p>${data.successMetrics}</p>
        
        <div class="metrics-dashboard">
            <div class="metric-card">
                <h6>Primary KPI</h6>
                <div class="value">Track</div>
                <div class="description">Main success indicator</div>
            </div>
            <div class="metric-card">
                <h6>Secondary KPIs</h6>
                <div class="value">Monitor</div>
                <div class="description">Supporting metrics</div>
            </div>
            <div class="metric-card">
                <h6>Review Cycle</h6>
                <div class="value">Weekly</div>
                <div class="description">Performance review frequency</div>
            </div>
        </div>
    `;
}

function generateQuickActionItems(data) {
    return `
        <h4>Immediate Action Items</h4>
        
        <div class="timeline">
            <div class="timeline-phase">
                <h5>This Week</h5>
                <ul>
                    <li>Finalize messaging and materials</li>
                    <li>Set up tracking systems</li>
                    <li>Brief team on launch plan</li>
                </ul>
            </div>
            
            <div class="timeline-phase">
                <h5>Next Week</h5>
                <ul>
                    <li>Launch initial campaigns</li>
                    <li>Monitor early performance</li>
                    <li>Gather initial feedback</li>
                </ul>
            </div>
            
            <div class="timeline-phase">
                <h5>Ongoing</h5>
                <ul>
                    <li>Daily performance monitoring</li>
                    <li>Weekly optimization reviews</li>
                    <li>Monthly strategic assessment</li>
                </ul>
            </div>
        </div>
    `;
}

// Display GTM Plan
function displayGTMPlan(gtmPlan) {
    const outputSection = document.getElementById('output-section');
    const gtmOutput = document.getElementById('gtm-output');
    
    let html = `<div class="gtm-document">`;
    
    // Add title
    html += `<h2>${gtmPlan.title}</h2>`;
    
    // Add sections based on plan type
    Object.entries(gtmPlan).forEach(([key, value]) => {
        if (key !== 'title') {
            html += `<div class="gtm-section">${value}</div>`;
        }
    });
    
    html += `</div>`;
    
    gtmOutput.innerHTML = html;
    outputSection.style.display = 'block';
}

// Utility Functions
function setLoadingState(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.innerHTML = `
            <div class="btn-loading">
                <div class="spinner"></div>
                Generating GTM Plan...
            </div>
        `;
    } else {
        button.disabled = false;
        button.innerHTML = 'Generate GTM Plan';
    }
}

function copyGTMPlan() {
    const gtmContent = document.querySelector('.gtm-document');
    if (gtmContent) {
        const text = gtmContent.innerText;
        navigator.clipboard.writeText(text).then(() => {
            showToast('GTM plan copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Failed to copy to clipboard', 'error');
        });
    }
}

function downloadGTMPlan() {
    const gtmContent = document.querySelector('.gtm-document');
    if (gtmContent) {
        const htmlContent = gtmContent.innerHTML;
        const fullHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>GTM Plan</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
                    h1, h2, h3, h4, h5 { color: #333; margin-top: 20px; }
                    .gtm-section { margin-bottom: 30px; page-break-inside: avoid; }
                    table { border-collapse: collapse; width: 100%; margin: 15px 0; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                    ul { margin: 10px 0; padding-left: 20px; }
                    .timeline-phase { margin: 15px 0; padding: 15px; border-left: 4px solid #007acc; background: #f9f9f9; }
                    .gtm-cards { display: flex; flex-wrap: wrap; gap: 15px; margin: 15px 0; }
                    .gtm-card { flex: 1; min-width: 200px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
                </style>
            </head>
            <body>
                ${htmlContent}
            </body>
            </html>
        `;
        
        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'gtm-plan.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('GTM plan downloaded!', 'success');
    }
}

function resetForm() {
    // Reset all forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => form.reset());
    
    // Hide output section
    document.getElementById('output-section').style.display = 'none';
    
    // Reset to first mode
    switchMode('comprehensive');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    showToast('Form reset successfully!', 'success');
}

// Toast Notifications
function setupToastContainer() {
    if (!document.getElementById('toast-container')) {
        const toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
    }
}

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3000);
}
