class DesignWireframeGenerator {
    constructor() {
        this.form = document.getElementById('prompt-form');
        this.promptSection = document.getElementById('prompt-section');
        this.outputSection = document.getElementById('design-output-section');
        this.generateBtn = document.getElementById('generate-btn');
        this.promptTextarea = document.getElementById('design-prompt');
        this.charCount = document.getElementById('prompt-char-count');
        
        this.currentDesign = null;
        this.currentScreen = 'home';
        this.currentView = 'wireframe';
        this.isInitialized = false;
        
        // Make the generator globally accessible for navigation
        window.designGenerator = this;
        
        // Design templates based on app types and features
        this.designTemplates = {
            'ecommerce': {
                screens: ['home', 'product', 'detail', 'cart', 'profile'],
                components: ['header', 'navigation', 'product-grid', 'search-bar', 'cart-button', 'footer'],
                interactions: ['tap-to-view', 'add-to-cart', 'search', 'filter', 'checkout']
            },
            'fitness': {
                screens: ['dashboard', 'workouts', 'progress', 'social', 'profile'],
                components: ['stats-cards', 'workout-list', 'progress-chart', 'social-feed', 'settings'],
                interactions: ['start-workout', 'view-stats', 'share-progress', 'follow-friend']
            },
            'banking': {
                screens: ['dashboard', 'accounts', 'transfer', 'payments', 'settings'],
                components: ['balance-card', 'transaction-list', 'quick-actions', 'security-panel'],
                interactions: ['transfer-money', 'pay-bill', 'view-statement', 'security-settings']
            },
            'education': {
                screens: ['dashboard', 'courses', 'lessons', 'progress', 'profile'],
                components: ['course-grid', 'progress-bar', 'video-player', 'quiz-interface'],
                interactions: ['start-course', 'take-quiz', 'track-progress', 'bookmark-lesson']
            }
        };
        
        // Example prompts for different app types
        this.examplePrompts = {
            'ecommerce': {
                prompt: 'Design an ecommerce app for plant lovers with a modern, clean interface. Include product listings with high-quality photos, search functionality with filters, shopping cart, user profiles, and care guides for each plant.',
                appType: 'mobile-app',
                style: 'modern',
                features: ['search', 'shopping-cart', 'user-profile'],
                primaryColor: '#22c55e'
            },
            'fitness': {
                prompt: 'Create a fitness tracking app with a bold, energetic design. Include workout plans, progress tracking with charts, social features for sharing achievements, and a personal trainer chat feature.',
                appType: 'mobile-app',
                style: 'colorful',
                features: ['analytics', 'social-features', 'chat-support'],
                primaryColor: '#ef4444'
            },
            'banking': {
                prompt: 'Design a secure digital banking app with a professional, trustworthy interface. Include account overviews, money transfers, bill payments, financial insights, and strong security features.',
                appType: 'mobile-app',
                style: 'minimalist',
                features: ['authentication', 'analytics', 'notifications'],
                primaryColor: '#3b82f6'
            },
            'education': {
                prompt: 'Create an online learning platform with an engaging, student-friendly design. Include course catalogs, video lessons, interactive quizzes, progress tracking, and student community features.',
                appType: 'web-app',
                style: 'modern',
                features: ['user-profile', 'analytics', 'social-features'],
                primaryColor: '#8b5cf6'
            }
        };
        
        this.init();
    }
    
    switchScreen(screenName) {
        this.currentScreen = screenName;
        if (this.currentDesign) {
            this.renderCurrentView();
        }
    }
    
    init() {
        console.log('🎯 Setting up event listeners...');
        this.bindEvents();
        this.updateCharacterCount();
        this.isInitialized = true;
        console.log('✅ Design & Wireframe Generator initialized successfully!');
        
        // Test that templates are properly loaded
        console.log('📋 Available design templates:', Object.keys(this.designTemplates));
        
        // Show ready message after short delay to ensure DOM is fully loaded
        setTimeout(() => {
            try {
                // Only show ready message if there were no initialization errors
                if (this.isInitialized && this.form && this.promptTextarea) {
                    console.log('✅ Tool is ready for use');
                    // Removed the automatic toast to prevent confusion with error messages
                }
            } catch (error) {
                console.log('Could not show ready message:', error);
            }
        }, 500);
    }
    
    bindEvents() {
        console.log('🔗 Binding event listeners...');
        
        // Character count for prompt
        if (this.promptTextarea) {
            this.promptTextarea.addEventListener('input', () => {
                this.updateCharacterCount();
            });
        }
        
        // Form submission
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('📝 Form submitted, generating design...');
                this.generateDesign();
            });
        }
        
        // Example buttons - with null checks
        const loadExamplesBtn = document.getElementById('load-examples-btn');
        if (loadExamplesBtn) {
            loadExamplesBtn.addEventListener('click', () => {
                this.toggleExamples();
            });
        }
        
        const clearPromptBtn = document.getElementById('clear-prompt-btn');
        if (clearPromptBtn) {
            clearPromptBtn.addEventListener('click', () => {
                this.clearForm();
            });
        }
        
        // Example cards
        document.querySelectorAll('.example-card').forEach(card => {
            card.addEventListener('click', () => {
                const example = card.dataset.example;
                this.loadExample(example);
            });
        });
        
        // Color input synchronization
        const primaryColorInput = document.getElementById('primary-color');
        const primaryColorText = document.getElementById('primary-color-text');
        if (primaryColorInput && primaryColorText) {
            primaryColorInput.addEventListener('change', (e) => {
                primaryColorText.value = e.target.value;
            });
        }
        
        // View mode buttons
        document.querySelectorAll('.view-mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchView(btn.dataset.mode);
            });
        });
        
        // Screen navigation
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('screen-btn')) {
                this.switchScreen(e.target.dataset.screen);
            }
        });
        
        // Output actions - with null checks
        const exportDesignBtn = document.getElementById('export-design-btn');
        if (exportDesignBtn) {
            exportDesignBtn.addEventListener('click', () => {
                this.exportDesign();
            });
        }
        
        const newDesignBtn = document.getElementById('new-design-btn');
        if (newDesignBtn) {
            newDesignBtn.addEventListener('click', () => {
                this.startNewDesign();
            });
        }
        
        console.log('✅ Event listeners bound successfully');
    }
    
    updateCharacterCount() {
        const count = this.promptTextarea.value.length;
        this.charCount.textContent = count;
        
        // Update color based on length
        if (count >= 400) {
            this.charCount.style.color = '#ef4444';
        } else if (count >= 300) {
            this.charCount.style.color = '#f59e0b';
        } else {
            this.charCount.style.color = '#64748b';
        }
    }
    
    toggleExamples() {
        const examplesSection = document.getElementById('examples-section');
        const isVisible = examplesSection.style.display !== 'none';
        examplesSection.style.display = isVisible ? 'none' : 'block';
    }
    
    clearForm() {
        this.form.reset();
        document.getElementById('primary-color-text').value = '#3b82f6';
        this.updateCharacterCount();
        this.showToast('Form cleared successfully!');
    }
    
    loadExample(exampleType) {
        const example = this.examplePrompts[exampleType];
        if (!example) return;
        
        // Fill form with example data
        document.getElementById('design-prompt').value = example.prompt;
        document.getElementById('app-type').value = example.appType;
        document.getElementById('design-style').value = example.style;
        document.getElementById('primary-color').value = example.primaryColor;
        document.getElementById('primary-color-text').value = example.primaryColor;
        
        // Check relevant features
        document.querySelectorAll('input[name="features"]').forEach(checkbox => {
            checkbox.checked = example.features.includes(checkbox.value);
        });
        
        this.updateCharacterCount();
        this.showToast(`${exampleType.charAt(0).toUpperCase() + exampleType.slice(1)} example loaded!`);
        
        // Hide examples
        document.getElementById('examples-section').style.display = 'none';
    }
    
    generateDesign() {
        console.log('🎨 Starting design generation...');
        
        // Check if the component is properly initialized
        if (!this.isInitialized) {
            console.log('⏳ Component not yet initialized, please wait...');
            this.showToast('Please wait for the tool to finish loading.', 'error');
            return;
        }
        
        const formData = this.getFormData();
        console.log('📝 Form data:', formData);
        
        if (!this.validateForm(formData)) {
            console.log('❌ Form validation failed');
            return;
        }
        
        console.log('✅ Form validation passed');
        this.setLoadingState(true);
        
        // Show immediate feedback
        this.showToast('Generating your design...', 'success');
        
        // Fast design generation - only 0.5 seconds!
        setTimeout(() => {
            try {
                console.log('🔨 Creating design...');
                this.currentDesign = this.createDesign(formData);
                console.log('🎯 Design created:', this.currentDesign);
                
                this.displayDesign();
                this.setLoadingState(false);
                this.showOutputSection();
                
                console.log('✨ Design generation complete!');
                this.showToast('Design generated successfully!', 'success');
            } catch (error) {
                console.error('❌ Error during design generation:', error);
                console.log('🔄 Attempting to create fallback design...');
                
                // Create a simple fallback design
                try {
                    this.currentDesign = this.createFallbackDesign(formData);
                    this.displayDesign();
                    this.setLoadingState(false);
                    this.showOutputSection();
                    this.showToast('Design generated with basic template!', 'success');
                } catch (fallbackError) {
                    console.error('❌ Fallback design also failed:', fallbackError);
                    this.setLoadingState(false);
                    this.showToast('Error generating design. Please check the form and try again.', 'error');
                }
            }
        }, 500); // Super fast - only 0.5 seconds!
    }
    
    getFormData() {
        console.log('📋 Collecting form data...');
        
        try {
            const features = Array.from(document.querySelectorAll('input[name="features"]:checked'))
                .map(input => input.value);
            
            // Get form elements with null checks
            const promptElement = document.getElementById('design-prompt');
            const appTypeElement = document.getElementById('app-type');
            const designStyleElement = document.getElementById('design-style');
            const targetAudienceElement = document.getElementById('target-audience');
            const primaryColorElement = document.getElementById('primary-color');
            const brandNameElement = document.getElementById('brand-name');
            const includeInteractionsElement = document.getElementById('include-interactions');
            const responsiveVariantsElement = document.getElementById('responsive-variants');
            const componentLibraryElement = document.getElementById('component-library');
            const accessibilityGuideElement = document.getElementById('accessibility-guide');
            
            const formData = {
                prompt: promptElement ? promptElement.value.trim() : '',
                appType: appTypeElement ? appTypeElement.value : 'mobile-app',
                designStyle: designStyleElement ? designStyleElement.value : 'modern',
                targetAudience: targetAudienceElement ? targetAudienceElement.value : 'general',
                features: features,
                primaryColor: primaryColorElement ? primaryColorElement.value : '#3b82f6',
                brandName: brandNameElement ? brandNameElement.value.trim() : '',
                includeInteractions: includeInteractionsElement ? includeInteractionsElement.checked : true,
                responsiveVariants: responsiveVariantsElement ? responsiveVariantsElement.checked : false,
                componentLibrary: componentLibraryElement ? componentLibraryElement.checked : false,
                accessibilityGuide: accessibilityGuideElement ? accessibilityGuideElement.checked : false
            };
            
            console.log('✅ Form data collected:', formData);
            return formData;
        } catch (error) {
            console.error('❌ Error collecting form data:', error);
            // Return default form data if there's an error
            return {
                prompt: 'Design a modern mobile application',
                appType: 'mobile-app',
                designStyle: 'modern',
                targetAudience: 'general',
                features: [],
                primaryColor: '#3b82f6',
                brandName: '',
                includeInteractions: true,
                responsiveVariants: false,
                componentLibrary: false,
                accessibilityGuide: false
            };
        }
    }
    
    validateForm(formData) {
        try {
            if (!formData || !formData.prompt || formData.prompt.length < 20) {
                this.showToast('Please provide at least 20 characters in the design prompt.', 'error');
                return false;
            }
            
            if (!formData.appType) {
                this.showToast('Please select an application type.', 'error');
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('❌ Error in form validation:', error);
            this.showToast('Please check your form inputs and try again.', 'error');
            return false;
        }
    }
    
    createDesign(formData) {
        console.log('🏗️ Creating design with form data:', formData);
        
        try {
            // Determine app category based on prompt
            const promptLower = formData.prompt.toLowerCase();
            let category = 'ecommerce'; // default
            
            if (promptLower.includes('fitness') || promptLower.includes('health') || promptLower.includes('workout')) {
                category = 'fitness';
            } else if (promptLower.includes('banking') || promptLower.includes('financial') || promptLower.includes('money')) {
                category = 'banking';
            } else if (promptLower.includes('education') || promptLower.includes('learning') || promptLower.includes('course')) {
                category = 'education';
            }
            
            console.log('📱 App category determined:', category);
            
            const template = this.designTemplates[category];
            if (!template) {
                console.error('❌ No template found for category:', category);
                throw new Error(`No template found for category: ${category}`);
            }
            
            console.log('📋 Using template:', template);
            
            const design = {
                id: Date.now(),
                category: category,
                formData: formData,
                template: template,
                screens: this.generateScreens(formData, template),
                colorPalette: this.generateColorPalette(formData.primaryColor),
                typography: this.generateTypography(formData.designStyle),
                components: this.generateComponents(formData, template),
                interactions: this.generateInteractions(formData, template),
                specifications: this.generateSpecifications(formData),
                startingScreen: category === 'ecommerce' ? 'home' : 'dashboard'
            };
            
            console.log('✅ Design object created successfully');
            return design;
        } catch (error) {
            console.error('❌ Error in createDesign:', error);
            throw error;
        }
    }
    
    createFallbackDesign(formData) {
        console.log('🆘 Creating fallback design...');
        
        // Simple fallback design that should always work
        return {
            id: Date.now(),
            category: 'ecommerce',
            formData: formData,
            template: {
                screens: ['home', 'product', 'cart', 'profile'],
                components: ['header', 'navigation', 'content'],
                interactions: ['tap-to-view', 'add-to-cart']
            },
            screens: {
                'home': {
                    name: 'home',
                    title: 'Home',
                    elements: ['header', 'content', 'navigation']
                },
                'product': {
                    name: 'product',
                    title: 'Products',
                    elements: ['header', 'product-grid', 'navigation']
                },
                'cart': {
                    name: 'cart',
                    title: 'Cart',
                    elements: ['header', 'cart-items', 'navigation']
                },
                'profile': {
                    name: 'profile',
                    title: 'Profile',
                    elements: ['header', 'user-info', 'navigation']
                }
            },
            colorPalette: {
                primary: formData.primaryColor || '#3b82f6',
                secondary: '#64748b',
                background: '#ffffff',
                text: '#1e293b',
                border: '#e2e8f0'
            },
            typography: {
                headings: { fontFamily: 'Inter', fontSize: '24px', fontWeight: '600' },
                body: { fontFamily: 'Inter', fontSize: '16px', fontWeight: '400' }
            },
            components: [],
            interactions: [],
            specifications: {
                dimensions: { mobile: { width: '375px', height: '667px' } },
                spacing: { md: '16px' }
            },
            startingScreen: 'home'
        };
    }
    
    generateScreens(formData, template) {
        const screens = {};
        
        template.screens.forEach(screenName => {
            screens[screenName] = {
                name: screenName,
                title: this.getScreenTitle(screenName, formData),
                elements: this.generateScreenElements(screenName, formData, template)
            };
        });
        
        return screens;
    }
    
    getScreenTitle(screenName, formData) {
        const titles = {
            'home': formData.brandName ? `${formData.brandName} Home` : 'Home',
            'dashboard': 'Dashboard',
            'product': 'Products',
            'workouts': 'Workouts',
            'accounts': 'Accounts',
            'courses': 'Courses',
            'detail': 'Product Details',
            'cart': 'Shopping Cart',
            'profile': 'Profile',
            'progress': 'Progress',
            'social': 'Community',
            'transfer': 'Transfer',
            'payments': 'Payments',
            'lessons': 'Lessons',
            'settings': 'Settings'
        };
        
        return titles[screenName] || screenName.charAt(0).toUpperCase() + screenName.slice(1);
    }
    
    generateScreenElements(screenName, formData, template) {
        const baseElements = ['header', 'content', 'navigation'];
        const screenSpecificElements = {
            'home': ['hero-section', 'featured-items', 'categories'],
            'product': ['search-bar', 'filter-options', 'product-grid'],
            'detail': ['product-image', 'product-info', 'add-to-cart', 'reviews'],
            'cart': ['cart-items', 'total-summary', 'checkout-button'],
            'profile': ['user-info', 'preferences', 'order-history'],
            'dashboard': ['stats-overview', 'quick-actions', 'recent-activity'],
            'workouts': ['workout-categories', 'recommended-workouts', 'progress-summary'],
            'accounts': ['account-cards', 'balance-overview', 'quick-transfers'],
            'courses': ['course-grid', 'progress-indicators', 'recommended-courses']
        };
        
        return [...baseElements, ...(screenSpecificElements[screenName] || [])];
    }
    
    generateColorPalette(primaryColor) {
        // Generate a complete color palette based on primary color
        const colors = {
            primary: primaryColor,
            secondary: this.adjustColor(primaryColor, -30),
            accent: this.adjustColor(primaryColor, 60),
            background: '#ffffff',
            surface: '#f8fafc',
            text: '#1e293b',
            textSecondary: '#64748b',
            border: '#e2e8f0',
            success: '#22c55e',
            warning: '#f59e0b',
            error: '#ef4444'
        };
        
        return colors;
    }
    
    adjustColor(hex, degrees) {
        // Simple color adjustment - in a real implementation, you'd use proper color manipulation
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * degrees);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }
    
    generateTypography(designStyle) {
        const typographyStyles = {
            'modern': {
                headings: { fontFamily: 'Inter', fontSize: '24px', fontWeight: '600' },
                body: { fontFamily: 'Inter', fontSize: '16px', fontWeight: '400' },
                caption: { fontFamily: 'Inter', fontSize: '14px', fontWeight: '400' }
            },
            'minimalist': {
                headings: { fontFamily: 'Helvetica Neue', fontSize: '22px', fontWeight: '300' },
                body: { fontFamily: 'Helvetica Neue', fontSize: '16px', fontWeight: '300' },
                caption: { fontFamily: 'Helvetica Neue', fontSize: '14px', fontWeight: '300' }
            },
            'material': {
                headings: { fontFamily: 'Roboto', fontSize: '24px', fontWeight: '500' },
                body: { fontFamily: 'Roboto', fontSize: '16px', fontWeight: '400' },
                caption: { fontFamily: 'Roboto', fontSize: '14px', fontWeight: '400' }
            }
        };
        
        return typographyStyles[designStyle] || typographyStyles['modern'];
    }
    
    generateComponents(formData, template) {
        const components = [];
        
        template.components.forEach(componentName => {
            components.push({
                name: componentName,
                type: this.getComponentType(componentName),
                description: this.getComponentDescription(componentName),
                props: this.getComponentProps(componentName, formData)
            });
        });
        
        return components;
    }
    
    getComponentType(componentName) {
        const types = {
            'header': 'Navigation',
            'navigation': 'Navigation',
            'product-grid': 'Layout',
            'search-bar': 'Input',
            'cart-button': 'Button',
            'footer': 'Layout',
            'stats-cards': 'Data Display',
            'workout-list': 'List',
            'progress-chart': 'Data Visualization',
            'social-feed': 'Content',
            'settings': 'Form'
        };
        
        return types[componentName] || 'Component';
    }
    
    getComponentDescription(componentName) {
        const descriptions = {
            'header': 'Top navigation with logo and menu items',
            'navigation': 'Bottom tab navigation for mobile',
            'product-grid': 'Responsive grid layout for products',
            'search-bar': 'Search input with autocomplete',
            'cart-button': 'Floating action button for cart',
            'stats-cards': 'Dashboard cards showing key metrics',
            'workout-list': 'Scrollable list of workout routines',
            'progress-chart': 'Chart showing progress over time'
        };
        
        return descriptions[componentName] || 'Reusable UI component';
    }
    
    getComponentProps(componentName, formData) {
        // Generate component properties based on design requirements
        return {
            primaryColor: formData.primaryColor,
            style: formData.designStyle,
            responsive: formData.responsiveVariants
        };
    }
    
    generateInteractions(formData, template) {
        if (!formData.includeInteractions) return [];
        
        return template.interactions.map(interaction => ({
            type: interaction,
            description: this.getInteractionDescription(interaction),
            trigger: this.getInteractionTrigger(interaction),
            animation: this.getInteractionAnimation(interaction)
        }));
    }
    
    getInteractionDescription(interaction) {
        const descriptions = {
            'tap-to-view': 'Tap product card to view details',
            'add-to-cart': 'Add item to shopping cart with animation',
            'search': 'Real-time search with suggestions',
            'filter': 'Filter products by category/price',
            'checkout': 'Multi-step checkout process',
            'start-workout': 'Begin workout with countdown',
            'view-stats': 'Tap to expand detailed statistics',
            'share-progress': 'Share achievement to social media'
        };
        
        return descriptions[interaction] || 'Interactive element';
    }
    
    getInteractionTrigger(interaction) {
        const triggers = {
            'tap-to-view': 'onTap',
            'add-to-cart': 'onTap',
            'search': 'onTextChange',
            'filter': 'onSelect',
            'checkout': 'onTap',
            'start-workout': 'onTap',
            'view-stats': 'onTap',
            'share-progress': 'onTap'
        };
        
        return triggers[interaction] || 'onTap';
    }
    
    getInteractionAnimation(interaction) {
        const animations = {
            'tap-to-view': 'slideIn',
            'add-to-cart': 'bounceIn',
            'search': 'fadeIn',
            'filter': 'slideDown',
            'checkout': 'slideRight',
            'start-workout': 'pulse',
            'view-stats': 'expandIn',
            'share-progress': 'shareOut'
        };
        
        return animations[interaction] || 'fadeIn';
    }
    
    generateSpecifications(formData) {
        return {
            dimensions: {
                mobile: { width: '375px', height: '667px' },
                tablet: { width: '768px', height: '1024px' },
                desktop: { width: '1440px', height: '900px' }
            },
            spacing: {
                xs: '4px',
                sm: '8px',
                md: '16px',
                lg: '24px',
                xl: '32px'
            },
            borderRadius: {
                sm: '4px',
                md: '8px',
                lg: '12px',
                xl: '16px'
            },
            shadows: {
                sm: '0 1px 3px rgba(0,0,0,0.1)',
                md: '0 4px 6px rgba(0,0,0,0.1)',
                lg: '0 10px 15px rgba(0,0,0,0.1)'
            }
        };
    }
    
    displayDesign() {
        this.currentView = 'wireframe';
        // Set the correct starting screen based on app type
        this.currentScreen = this.currentDesign.startingScreen || 'home';
        
        this.renderWireframe();
        this.renderColorPalette();
        this.renderTypography();
        this.renderComponentLibrary();
        this.renderSpecifications();
        this.renderInteractions();
        
        // Update view mode buttons
        document.querySelectorAll('.view-mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === 'wireframe');
        });
    }
    
    renderWireframe() {
        const wireframeCanvas = document.getElementById('wireframe-canvas');
        if (!wireframeCanvas || !this.currentDesign) return;
        
        // Get current screen data
        const currentScreenData = this.currentDesign.screens.find(screen => screen.name === this.currentScreen) || this.currentDesign.screens[0];
        
        wireframeCanvas.innerHTML = this.generateWireframeHTML(currentScreenData);
        
        // Update screen navigation
        this.updateScreenNavigation();
    }
    
    generateWireframeHTML(screen) {
        const elements = screen.elements;
        const colors = this.currentDesign.colorPalette;
        const formData = this.currentDesign.formData;
        let html = '';
        
        // Create a proper mobile app wireframe
        html += `
            <div style="background: #ffffff; height: 100%; position: relative; overflow: hidden;">
                <!-- Status Bar -->
                <div style="height: 20px; background: #000; display: flex; justify-content: space-between; align-items: center; padding: 0 10px; font-size: 12px; color: white;">
                    <span>9:41</span>
                    <div style="display: flex; gap: 2px;">
                        <div style="width: 4px; height: 4px; background: white; border-radius: 50%;"></div>
                        <div style="width: 4px; height: 4px; background: white; border-radius: 50%;"></div>
                        <div style="width: 4px; height: 4px; background: white; border-radius: 50%;"></div>
                        <span>🔋</span>
                    </div>
                </div>
        `;
        
        // Header based on screen type
        html += this.generateScreenHeader(screen, colors, formData);
        
        // Main content area
        html += `<div style="padding: 0 20px; height: calc(100% - 140px); overflow-y: auto; padding-bottom: 20px;">`;
        
        // Generate content based on screen type
        html += this.generateScreenContent(screen, colors, formData);
        
        html += `</div>`;
        
        // Bottom navigation
        html += this.generateBottomNavigation(colors);
        
        html += `</div>`;
        
        return html;
    }
    
    generateScreenHeader(screen, colors, formData) {
        const screenName = this.currentScreen;
        const appType = formData?.appType || 'ecommerce';
        let headerHTML = '';
        
        // Handle different home screens based on app type
        const isHomeScreen = (screenName === 'home' && appType === 'ecommerce') || 
                            (screenName === 'dashboard' && ['fitness', 'banking', 'education'].includes(appType));
        
        if (isHomeScreen) {
            if (appType === 'ecommerce') {
                headerHTML = `
                    <div style="background: ${colors.primary}; color: white; padding: 15px 20px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <h1 style="font-size: 24px; margin: 0; font-weight: 700;">${formData.brandName || 'Welcome'}</h1>
                            <div style="display: flex; gap: 10px;">
                                <div style="width: 24px; height: 24px; background: rgba(255,255,255,0.3); border-radius: 50%; cursor: pointer;"></div>
                                <div style="width: 24px; height: 24px; background: rgba(255,255,255,0.3); border-radius: 4px; cursor: pointer;"></div>
                            </div>
                        </div>
                        <div style="background: rgba(255,255,255,0.2); border-radius: 8px; padding: 10px; display: flex; align-items: center;">
                            <span style="margin-right: 10px;">🔍</span>
                            <span style="color: rgba(255,255,255,0.8);">Search products...</span>
                        </div>
                    </div>
                `;
            } else {
                // Fitness, Banking, Education dashboard headers
                const titles = {
                    fitness: 'FitTracker',
                    banking: 'SecureBank',
                    education: 'LearnHub'
                };
                headerHTML = `
                    <div style="background: white; border-bottom: 1px solid ${colors.border}; padding: 15px 20px; display: flex; align-items: center; justify-content: space-between;">
                        <h1 style="font-size: 24px; margin: 0; font-weight: 700; color: ${colors.text};">${titles[appType] || 'Dashboard'}</h1>
                        <div style="display: flex; gap: 10px;">
                            <div style="width: 24px; height: 24px; background: ${colors.surface}; border-radius: 50%; cursor: pointer;"></div>
                            <div style="width: 24px; height: 24px; background: ${colors.surface}; border-radius: 4px; cursor: pointer;"></div>
                        </div>
                    </div>
                `;
            }
        } else {
            // Non-home screens
            const backScreen = appType === 'ecommerce' ? 'home' : 'dashboard';
            headerHTML = `
                <div style="background: white; border-bottom: 1px solid ${colors.border}; padding: 15px 20px; display: flex; align-items: center;">
                    <button onclick="window.designGenerator.switchScreen('${backScreen}')" style="background: none; border: none; margin-right: 15px; cursor: pointer; font-size: 18px;">←</button>
                    <h1 style="font-size: 18px; margin: 0; font-weight: 600; color: ${colors.text};">${screen.title}</h1>
                    <div style="margin-left: auto;">
                        <div style="width: 24px; height: 24px; background: ${colors.surface}; border-radius: 4px; cursor: pointer;"></div>
                    </div>
                </div>
            `;
        }
        
        return headerHTML;
    }
    
    generateScreenContent(screen, colors, formData) {
        const screenName = this.currentScreen;
        const appType = formData?.appType || 'ecommerce';
        let content = '';
        
        switch (screenName) {
            case 'home':
                if (appType === 'ecommerce') {
                    content = this.generateHomeContent(colors, formData);
                } else {
                    content = this.generateDefaultContent(colors, formData);
                }
                break;
            case 'dashboard':
                if (appType === 'fitness') {
                    content = this.generateDashboardContent(colors, formData);
                } else if (appType === 'banking') {
                    content = this.generateAccountsContent(colors, formData);
                } else if (appType === 'education') {
                    content = this.generateCoursesContent(colors, formData);
                } else {
                    content = this.generateDefaultContent(colors, formData);
                }
                break;
            case 'product':
                content = this.generateProductListContent(colors, formData);
                break;
            case 'detail':
                content = this.generateProductDetailContent(colors, formData);
                break;
            case 'cart':
                content = this.generateCartContent(colors, formData);
                break;
            case 'profile':
                content = this.generateProfileContent(colors, formData);
                break;
            case 'workouts':
                content = this.generateWorkoutsContent(colors, formData);
                break;
            case 'accounts':
                content = this.generateAccountsContent(colors, formData);
                break;
            case 'courses':
                content = this.generateCoursesContent(colors, formData);
                break;
            default:
                content = this.generateDefaultContent(colors, formData);
        }
        
        return content;
    }
    
    generateHomeContent(colors, formData) {
        return `
            <!-- Categories -->
            <div style="margin: 20px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text}; font-weight: 600;">Categories</h3>
                <div style="display: flex; gap: 15px; overflow-x: auto; padding-bottom: 10px;">
                    ${['🌱 Plants', '🏺 Pots', '🌿 Seeds', '💧 Care', '📚 Guides'].map(category => `
                        <div onclick="window.designGenerator.switchScreen('product')" style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px 20px; text-align: center; min-width: 80px; cursor: pointer; transition: all 0.3s ease;" 
                             onmouseover="this.style.background='${colors.primary}'; this.style.color='white'" 
                             onmouseout="this.style.background='${colors.surface}'; this.style.color='${colors.text}'">
                            <div style="font-size: 20px; margin-bottom: 5px;">${category.split(' ')[0]}</div>
                            <div style="font-size: 12px; font-weight: 500;">${category.split(' ')[1]}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <!-- Featured Products -->
            <div style="margin: 30px 0;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h3 style="margin: 0; color: ${colors.text}; font-weight: 600;">Featured Products</h3>
                    <button onclick="window.designGenerator.switchScreen('product')" style="background: none; border: none; color: ${colors.primary}; font-weight: 500; cursor: pointer;">See All</button>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    ${this.generateProductCards(colors, 4, true)}
                </div>
            </div>
            
            <!-- Special Offers -->
            <div style="background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary}); border-radius: 12px; padding: 20px; color: white; margin: 20px 0;">
                <h3 style="margin: 0 0 8px 0; font-weight: 600;">Special Offer! 🎉</h3>
                <p style="margin: 0 0 15px 0; opacity: 0.9;">Get 20% off on all plant care products</p>
                <button style="background: white; color: ${colors.primary}; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer;">Shop Now</button>
            </div>
        `;
    }
    
    generateProductListContent(colors, formData) {
        return `
            <!-- Filter Bar -->
            <div style="display: flex; gap: 10px; margin: 15px 0; overflow-x: auto; padding-bottom: 10px;">
                ${['All', 'Indoor', 'Outdoor', 'Low Light', 'Pet Safe', 'Trending'].map((filter, index) => `
                    <button style="background: ${index === 0 ? colors.primary : colors.surface}; 
                                   color: ${index === 0 ? 'white' : colors.text}; 
                                   border: 1px solid ${index === 0 ? colors.primary : colors.border}; 
                                   padding: 8px 16px; border-radius: 20px; font-size: 14px; 
                                   white-space: nowrap; cursor: pointer; transition: all 0.3s ease;"
                            onmouseover="if(this.style.background !== '${colors.primary}') { this.style.background='${colors.border}' }"
                            onmouseout="if(this.style.background !== '${colors.primary}') { this.style.background='${colors.surface}' }">
                        ${filter}
                    </button>
                `).join('')}
            </div>
            
            <!-- Sort Options -->
            <div style="display: flex; justify-content: between; align-items: center; margin: 15px 0;">
                <span style="color: ${colors.textSecondary}; font-size: 14px;">Showing 24 products</span>
                <select style="background: ${colors.surface}; border: 1px solid ${colors.border}; padding: 6px 10px; border-radius: 6px; color: ${colors.text};">
                    <option>Popular</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                    <option>Newest</option>
                </select>
            </div>
            
            <!-- Product Grid -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 20px;">
                ${this.generateProductCards(colors, 8, true)}
            </div>
        `;
    }
    
    generateProductDetailContent(colors, formData) {
        return `
            <!-- Product Image -->
            <div style="background: ${colors.surface}; border-radius: 12px; height: 200px; margin: 20px 0; position: relative; display: flex; align-items: center; justify-content: center;">
                <div style="font-size: 60px;">🌱</div>
                <button style="position: absolute; top: 15px; right: 15px; background: white; border: none; width: 36px; height: 36px; border-radius: 50%; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">❤️</button>
            </div>
            
            <!-- Product Info -->
            <div style="margin: 20px 0;">
                <h2 style="margin: 0 0 10px 0; color: ${colors.text}; font-weight: 700; font-size: 24px;">Snake Plant</h2>
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 15px;">
                    <div style="display: flex; color: #fbbf24;">⭐⭐⭐⭐⭐</div>
                    <span style="color: ${colors.textSecondary}; font-size: 14px;">(128 reviews)</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 28px; font-weight: 700; color: ${colors.primary};">$29.99</span>
                    <span style="font-size: 18px; color: ${colors.textSecondary}; text-decoration: line-through;">$39.99</span>
                    <span style="background: ${colors.success}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">25% OFF</span>
                </div>
            </div>
            
            <!-- Size Options -->
            <div style="margin: 25px 0;">
                <h4 style="margin-bottom: 10px; color: ${colors.text};">Size</h4>
                <div style="display: flex; gap: 10px;">
                    ${['Small', 'Medium', 'Large'].map((size, index) => `
                        <button style="background: ${index === 1 ? colors.primary : colors.surface}; 
                                       color: ${index === 1 ? 'white' : colors.text}; 
                                       border: 1px solid ${index === 1 ? colors.primary : colors.border}; 
                                       padding: 10px 16px; border-radius: 8px; cursor: pointer; transition: all 0.3s ease;">
                            ${size}
                        </button>
                    `).join('')}
                </div>
            </div>
            
            <!-- Care Instructions -->
            <div style="background: ${colors.surface}; border-radius: 12px; padding: 15px; margin: 20px 0;">
                <h4 style="margin: 0 0 10px 0; color: ${colors.text};">Care Instructions</h4>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; text-align: center;">
                    <div><div style="font-size: 24px; margin-bottom: 5px;">💧</div><div style="font-size: 12px; color: ${colors.textSecondary};">Water weekly</div></div>
                    <div><div style="font-size: 24px; margin-bottom: 5px;">☀️</div><div style="font-size: 12px; color: ${colors.textSecondary};">Bright light</div></div>
                    <div><div style="font-size: 24px; margin-bottom: 5px;">🌡️</div><div style="font-size: 12px; color: ${colors.textSecondary};">65-75°F</div></div>
                </div>
            </div>
            
            <!-- Action Buttons -->
            <div style="position: fixed; bottom: 80px; left: 20px; right: 20px; display: flex; gap: 10px;">
                <button onclick="window.designGenerator.switchScreen('cart')" style="flex: 1; background: ${colors.surface}; color: ${colors.text}; border: 2px solid ${colors.primary}; padding: 15px; border-radius: 12px; font-weight: 600; cursor: pointer;">Add to Cart</button>
                <button style="flex: 1; background: ${colors.primary}; color: white; border: none; padding: 15px; border-radius: 12px; font-weight: 600; cursor: pointer;">Buy Now</button>
            </div>
        `;
    }
    
    generateCartContent(colors, formData) {
        return `
            <!-- Cart Items -->
            <div style="margin: 20px 0;">
                ${[1, 2, 3].map(item => `
                    <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; margin-bottom: 15px;">
                        <div style="display: flex; gap: 15px;">
                            <div style="width: 60px; height: 60px; background: ${colors.surface}; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 24px;">🌱</div>
                            <div style="flex: 1;">
                                <h4 style="margin: 0 0 5px 0; color: ${colors.text};">Snake Plant ${item === 1 ? '(Medium)' : item === 2 ? '(Small)' : '(Large)'}</h4>
                                <p style="margin: 0; color: ${colors.textSecondary}; font-size: 14px;">Perfect for beginners</p>
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
                                    <span style="font-weight: 600; color: ${colors.primary};">$${item === 1 ? '29.99' : item === 2 ? '24.99' : '34.99'}</span>
                                    <div style="display: flex; align-items: center; gap: 10px;">
                                        <button style="background: ${colors.surface}; border: 1px solid ${colors.border}; width: 30px; height: 30px; border-radius: 50%; cursor: pointer;">−</button>
                                        <span style="min-width: 20px; text-align: center;">${item}</span>
                                        <button style="background: ${colors.primary}; color: white; border: none; width: 30px; height: 30px; border-radius: 50%; cursor: pointer;">+</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <!-- Promo Code -->
            <div style="background: ${colors.surface}; border-radius: 12px; padding: 15px; margin: 20px 0;">
                <div style="display: flex; gap: 10px;">
                    <input style="flex: 1; background: white; border: 1px solid ${colors.border}; padding: 12px; border-radius: 8px;" placeholder="Enter promo code">
                    <button style="background: ${colors.primary}; color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer;">Apply</button>
                </div>
            </div>
            
            <!-- Order Summary -->
            <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 20px; margin: 20px 0;">
                <h4 style="margin: 0 0 15px 0; color: ${colors.text};">Order Summary</h4>
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: ${colors.textSecondary};">Subtotal (3 items)</span>
                    <span>$89.97</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: ${colors.textSecondary};">Shipping</span>
                    <span style="color: ${colors.success};">Free</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: ${colors.textSecondary};">Tax</span>
                    <span>$7.20</span>
                </div>
                <hr style="border: none; border-top: 1px solid ${colors.border}; margin: 15px 0;">
                <div style="display: flex; justify-content: space-between; font-weight: 600; font-size: 18px;">
                    <span>Total</span>
                    <span style="color: ${colors.primary};">$97.17</span>
                </div>
            </div>
            
            <!-- Checkout Button -->
            <div style="position: fixed; bottom: 80px; left: 20px; right: 20px;">
                <button style="width: 100%; background: ${colors.primary}; color: white; border: none; padding: 16px; border-radius: 12px; font-weight: 600; font-size: 16px; cursor: pointer;">Proceed to Checkout</button>
            </div>
        `;
    }
    
    generateProfileContent(colors, formData) {
        return `
            <!-- Profile Header -->
            <div style="text-align: center; margin: 30px 0;">
                <div style="width: 80px; height: 80px; background: ${colors.primary}; border-radius: 50%; margin: 0 auto 15px; display: flex; align-items: center; justify-content: center; font-size: 32px; color: white;">👤</div>
                <h2 style="margin: 0 0 5px 0; color: ${colors.text};">John Doe</h2>
                <p style="margin: 0; color: ${colors.textSecondary};">Plant enthusiast since 2020</p>
                <button style="background: ${colors.surface}; border: 1px solid ${colors.border}; padding: 8px 16px; border-radius: 20px; margin-top: 10px; cursor: pointer;">Edit Profile</button>
            </div>
            
            <!-- Stats -->
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 30px 0; text-align: center;">
                <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 20px;">
                    <div style="font-size: 24px; font-weight: 700; color: ${colors.primary};">12</div>
                    <div style="font-size: 14px; color: ${colors.textSecondary};">Plants Owned</div>
                </div>
                <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 20px;">
                    <div style="font-size: 24px; font-weight: 700; color: ${colors.primary};">8</div>
                    <div style="font-size: 14px; color: ${colors.textSecondary};">Orders</div>
                </div>
                <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 20px;">
                    <div style="font-size: 24px; font-weight: 700; color: ${colors.primary};">95%</div>
                    <div style="font-size: 14px; color: ${colors.textSecondary};">Care Success</div>
                </div>
            </div>
            
            <!-- Menu Items -->
            <div style="margin: 30px 0;">
                ${[
                    { icon: '📦', title: 'My Orders', subtitle: 'Track your purchases' },
                    { icon: '❤️', title: 'Wishlist', subtitle: '5 items saved' },
                    { icon: '📍', title: 'Addresses', subtitle: 'Manage delivery addresses' },
                    { icon: '💳', title: 'Payment Methods', subtitle: 'Cards & digital wallets' },
                    { icon: '🔔', title: 'Notifications', subtitle: 'Care reminders & updates' },
                    { icon: '🌱', title: 'Plant Care Guide', subtitle: 'Tips & tutorials' },
                    { icon: '⚙️', title: 'Settings', subtitle: 'App preferences' },
                    { icon: '📞', title: 'Support', subtitle: 'Get help' }
                ].map(item => `
                    <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; margin-bottom: 10px; display: flex; align-items: center; cursor: pointer; transition: all 0.3s ease;"
                         onmouseover="this.style.background='${colors.surface}'"
                         onmouseout="this.style.background='white'">
                        <div style="font-size: 24px; margin-right: 15px;">${item.icon}</div>
                        <div style="flex: 1;">
                            <div style="font-weight: 600; color: ${colors.text}; margin-bottom: 2px;">${item.title}</div>
                            <div style="font-size: 14px; color: ${colors.textSecondary};">${item.subtitle}</div>
                        </div>
                        <div style="color: ${colors.textSecondary};">›</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    generateProductCards(colors, count, clickable = false) {
        const plants = ['🌱', '🌿', '🌵', '🍀', '🌳', '🌴', '🎋', '🌲'];
        const names = ['Snake Plant', 'Pothos', 'Monstera', 'Rubber Plant', 'Peace Lily', 'Spider Plant', 'Aloe Vera', 'Fiddle Leaf'];
        const prices = ['$29.99', '$19.99', '$39.99', '$24.99', '$34.99', '$14.99', '$22.99', '$49.99'];
        
        return Array.from({length: count}, (_, i) => `
            <div onclick="${clickable ? "window.designGenerator.switchScreen('detail')" : ''}" 
                 style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; cursor: ${clickable ? 'pointer' : 'default'}; transition: all 0.3s ease; position: relative;"
                 onmouseover="${clickable ? `this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.1)'` : ''}"
                 onmouseout="${clickable ? `this.style.transform='translateY(0)'; this.style.boxShadow='none'` : ''}">
                <!-- Plant Image -->
                <div style="background: ${colors.surface}; border-radius: 8px; height: 100px; display: flex; align-items: center; justify-content: center; font-size: 40px; margin-bottom: 10px; position: relative;">
                    ${plants[i % plants.length]}
                    <button style="position: absolute; top: 8px; right: 8px; background: white; border: none; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; font-size: 12px;">❤️</button>
                </div>
                <!-- Plant Info -->
                <h4 style="margin: 0 0 5px 0; font-size: 14px; font-weight: 600; color: ${colors.text};">${names[i % names.length]}</h4>
                <p style="margin: 0 0 8px 0; font-size: 12px; color: ${colors.textSecondary};">Perfect for beginners</p>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-weight: 700; color: ${colors.primary}; font-size: 16px;">${prices[i % prices.length]}</span>
                    <button style="background: ${colors.primary}; color: white; border: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; font-size: 14px;">+</button>
                </div>
            </div>
        `).join('');
    }
    
    generateBottomNavigation(colors) {
        const appType = this.currentDesign?.formData?.appType || 'ecommerce';
        let navItems = [];
        
        switch (appType) {
            case 'fitness':
                navItems = [
                    { icon: '📊', label: 'Dashboard', screen: 'dashboard' },
                    { icon: '💪', label: 'Workouts', screen: 'workouts' },
                    { icon: '📈', label: 'Progress', screen: 'progress' },
                    { icon: '👤', label: 'Profile', screen: 'profile' }
                ];
                break;
            case 'banking':
                navItems = [
                    { icon: '🏠', label: 'Home', screen: 'dashboard' },
                    { icon: '💳', label: 'Accounts', screen: 'accounts' },
                    { icon: '💸', label: 'Transfer', screen: 'transfer' },
                    { icon: '⚙️', label: 'Settings', screen: 'settings' }
                ];
                break;
            case 'education':
                navItems = [
                    { icon: '🏠', label: 'Home', screen: 'dashboard' },
                    { icon: '📚', label: 'Courses', screen: 'courses' },
                    { icon: '�', label: 'Progress', screen: 'progress' },
                    { icon: '👤', label: 'Profile', screen: 'profile' }
                ];
                break;
            default: // ecommerce
                navItems = [
                    { icon: '🏠', label: 'Home', screen: 'home' },
                    { icon: '�🔍', label: 'Search', screen: 'product' },
                    { icon: '🛒', label: 'Cart', screen: 'cart' },
                    { icon: '👤', label: 'Profile', screen: 'profile' }
                ];
        }
        
        return `
            <div style="position: absolute; bottom: 0; left: 0; right: 0; background: white; border-top: 1px solid ${colors.border}; display: flex; justify-content: space-around; padding: 10px 0; z-index: 100;">
                ${navItems.map(item => `
                    <div onclick="window.designGenerator.switchScreen('${item.screen}')" 
                         style="text-align: center; padding: 5px; cursor: pointer; color: ${this.currentScreen === item.screen ? colors.primary : colors.textSecondary}; transition: all 0.3s ease;"
                         onmouseover="this.style.color='${colors.primary}'"
                         onmouseout="this.style.color='${this.currentScreen === item.screen ? colors.primary : colors.textSecondary}'">
                        <div style="font-size: 20px; margin-bottom: 2px;">${item.icon}</div>
                        <div style="font-size: 10px; font-weight: 500;">${item.label}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    generateDashboardContent(colors, formData) {
        return `
            <!-- Welcome Section -->
            <div style="background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary}); border-radius: 12px; padding: 20px; margin: 20px 0; color: white;">
                <h2 style="margin: 0 0 5px 0; font-weight: 700;">Good morning, Alex! 💪</h2>
                <p style="margin: 0; opacity: 0.9;">Ready for today's workout?</p>
            </div>
            
            <!-- Stats Cards -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0;">
                <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; text-align: center;">
                    <div style="font-size: 24px; font-weight: 700; color: ${colors.primary}; margin-bottom: 5px;">145</div>
                    <div style="font-size: 12px; color: ${colors.textSecondary};">Workouts</div>
                </div>
                <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; text-align: center;">
                    <div style="font-size: 24px; font-weight: 700; color: ${colors.primary}; margin-bottom: 5px;">28</div>
                    <div style="font-size: 12px; color: ${colors.textSecondary};">Day Streak</div>
                </div>
            </div>
            
            <!-- Today's Plan -->
            <div style="margin: 30px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text};">Today's Plan</h3>
                <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <h4 style="margin: 0; color: ${colors.text};">Upper Body Strength</h4>
                        <span style="background: ${colors.surface}; color: ${colors.primary}; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">45 min</span>
                    </div>
                    <p style="margin: 0 0 15px 0; color: ${colors.textSecondary}; font-size: 14px;">Focus on chest, back, and arms</p>
                    <button onclick="window.designGenerator.switchScreen('workouts')" style="background: ${colors.primary}; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; width: 100%;">Start Workout</button>
                </div>
            </div>
            
            <!-- Recent Activity -->
            <div style="margin: 30px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text};">Recent Activity</h3>
                ${[
                    { exercise: 'Push-ups', reps: '3x15', time: '2 hours ago' },
                    { exercise: 'Running', reps: '5.2 km', time: 'Yesterday' },
                    { exercise: 'Squats', reps: '4x20', time: '2 days ago' }
                ].map(activity => `
                    <div style="background: white; border: 1px solid ${colors.border}; border-radius: 8px; padding: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <div style="font-weight: 600; color: ${colors.text}; margin-bottom: 2px;">${activity.exercise}</div>
                            <div style="font-size: 12px; color: ${colors.textSecondary};">${activity.time}</div>
                        </div>
                        <div style="font-weight: 600; color: ${colors.primary};">${activity.reps}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    generateWorkoutsContent(colors, formData) {
        return `
            <!-- Filter Tabs -->
            <div style="display: flex; gap: 10px; margin: 15px 0; overflow-x: auto;">
                ${['All', 'Strength', 'Cardio', 'Yoga', 'HIIT'].map((filter, index) => `
                    <button style="background: ${index === 0 ? colors.primary : colors.surface}; 
                                   color: ${index === 0 ? 'white' : colors.text}; 
                                   border: 1px solid ${index === 0 ? colors.primary : colors.border}; 
                                   padding: 8px 16px; border-radius: 20px; font-size: 14px; 
                                   white-space: nowrap; cursor: pointer;">
                        ${filter}
                    </button>
                `).join('')}
            </div>
            
            <!-- Workout Cards -->
            <div style="margin: 20px 0;">
                ${[
                    { name: 'Morning Cardio', duration: '30 min', difficulty: 'Beginner', calories: '250', emoji: '🏃' },
                    { name: 'Full Body HIIT', duration: '45 min', difficulty: 'Advanced', calories: '400', emoji: '🔥' },
                    { name: 'Yoga Flow', duration: '60 min', difficulty: 'Intermediate', calories: '180', emoji: '🧘' },
                    { name: 'Core Strength', duration: '25 min', difficulty: 'Intermediate', calories: '200', emoji: '💪' },
                    { name: 'Upper Body', duration: '40 min', difficulty: 'Advanced', calories: '320', emoji: '🏋️' }
                ].map(workout => `
                    <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; margin-bottom: 15px; cursor: pointer; transition: all 0.3s ease;"
                         onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.1)'"
                         onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <div style="font-size: 32px;">${workout.emoji}</div>
                                <div>
                                    <h4 style="margin: 0 0 5px 0; color: ${colors.text}; font-weight: 600;">${workout.name}</h4>
                                    <span style="background: ${colors.surface}; color: ${colors.primary}; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;">${workout.difficulty}</span>
                                </div>
                            </div>
                            <button style="background: ${colors.primary}; color: white; border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer;">▶</button>
                        </div>
                        <div style="display: flex; justify-content: space-between; color: ${colors.textSecondary}; font-size: 14px;">
                            <span>⏱️ ${workout.duration}</span>
                            <span>🔥 ${workout.calories} cal</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    generateAccountsContent(colors, formData) {
        return `
            <!-- Account Summary -->
            <div style="background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary}); border-radius: 12px; padding: 20px; margin: 20px 0; color: white;">
                <h3 style="margin: 0 0 15px 0; font-weight: 600;">Total Balance</h3>
                <div style="font-size: 32px; font-weight: 700; margin-bottom: 10px;">$12,450.89</div>
                <div style="display: flex; justify-content: space-between; opacity: 0.9;">
                    <span>+2.5% from last month</span>
                    <span>💳 ••• 4529</span>
                </div>
            </div>
            
            <!-- Account Cards -->
            <div style="margin: 30px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text};">Your Accounts</h3>
                ${[
                    { name: 'Checking Account', number: '••• 4529', balance: '$3,245.67', type: 'checking' },
                    { name: 'Savings Account', number: '••• 8741', balance: '$8,705.22', type: 'savings' },
                    { name: 'Credit Card', number: '••• 9012', balance: '$-500.00', type: 'credit' }
                ].map(account => `
                    <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; margin-bottom: 12px; cursor: pointer; transition: all 0.3s ease;"
                         onmouseover="this.style.background='${colors.surface}'"
                         onmouseout="this.style.background='white'">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <h4 style="margin: 0 0 5px 0; color: ${colors.text}; font-weight: 600;">${account.name}</h4>
                                <p style="margin: 0; color: ${colors.textSecondary}; font-size: 14px;">${account.number}</p>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 18px; font-weight: 700; color: ${account.balance.includes('-') ? '#ef4444' : colors.primary};">${account.balance}</div>
                                <div style="font-size: 12px; color: ${colors.textSecondary};">${account.type}</div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <!-- Quick Actions -->
            <div style="margin: 30px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text};">Quick Actions</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    ${[
                        { icon: '💸', title: 'Transfer', subtitle: 'Send money' },
                        { icon: '💳', title: 'Pay Bills', subtitle: 'Manage payments' },
                        { icon: '📊', title: 'Statements', subtitle: 'View history' },
                        { icon: '🎯', title: 'Goals', subtitle: 'Savings targets' }
                    ].map(action => `
                        <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; text-align: center; cursor: pointer; transition: all 0.3s ease;"
                             onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.1)'"
                             onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
                            <div style="font-size: 32px; margin-bottom: 8px;">${action.icon}</div>
                            <div style="font-weight: 600; color: ${colors.text}; margin-bottom: 2px;">${action.title}</div>
                            <div style="font-size: 12px; color: ${colors.textSecondary};">${action.subtitle}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <!-- Recent Transactions -->
            <div style="margin: 30px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text};">Recent Transactions</h3>
                ${[
                    { merchant: 'Starbucks Coffee', amount: '-$4.95', date: 'Today', category: '☕' },
                    { merchant: 'Salary Deposit', amount: '+$3,200.00', date: 'Yesterday', category: '💰' },
                    { merchant: 'Amazon Purchase', amount: '-$29.99', date: '2 days ago', category: '📦' },
                    { merchant: 'Electric Bill', amount: '-$89.50', date: '3 days ago', category: '⚡' }
                ].map(transaction => `
                    <div style="background: white; border: 1px solid ${colors.border}; border-radius: 8px; padding: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div style="font-size: 20px;">${transaction.category}</div>
                            <div>
                                <div style="font-weight: 600; color: ${colors.text}; margin-bottom: 2px;">${transaction.merchant}</div>
                                <div style="font-size: 12px; color: ${colors.textSecondary};">${transaction.date}</div>
                            </div>
                        </div>
                        <div style="font-weight: 600; color: ${transaction.amount.includes('-') ? '#ef4444' : '#22c55e'};">${transaction.amount}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    generateCoursesContent(colors, formData) {
        return `
            <!-- Progress Overview -->
            <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 20px; margin: 20px 0;">
                <h3 style="margin: 0 0 15px 0; color: ${colors.text};">Your Progress</h3>
                <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: 700; color: ${colors.primary};">8</div>
                        <div style="font-size: 12px; color: ${colors.textSecondary};">Completed</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: 700; color: ${colors.primary};">3</div>
                        <div style="font-size: 12px; color: ${colors.textSecondary};">In Progress</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: 700; color: ${colors.primary};">42h</div>
                        <div style="font-size: 12px; color: ${colors.textSecondary};">Total Time</div>
                    </div>
                </div>
                <div style="background: ${colors.surface}; border-radius: 8px; height: 8px; margin-bottom: 10px;">
                    <div style="background: ${colors.primary}; border-radius: 8px; height: 100%; width: 65%;"></div>
                </div>
                <div style="font-size: 12px; color: ${colors.textSecondary};">65% of learning path completed</div>
            </div>
            
            <!-- Current Course -->
            <div style="margin: 30px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text};">Continue Learning</h3>
                <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px;">
                    <div style="display: flex; gap: 15px; margin-bottom: 15px;">
                        <div style="width: 60px; height: 60px; background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary}); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 24px; color: white;">📱</div>
                        <div style="flex: 1;">
                            <h4 style="margin: 0 0 5px 0; color: ${colors.text};">React Native Development</h4>
                            <p style="margin: 0 0 10px 0; color: ${colors.textSecondary}; font-size: 14px;">Building Mobile Apps</p>
                            <div style="background: ${colors.surface}; border-radius: 4px; height: 4px; margin-bottom: 5px;">
                                <div style="background: ${colors.primary}; border-radius: 4px; height: 100%; width: 45%;"></div>
                            </div>
                            <div style="font-size: 12px; color: ${colors.textSecondary};">Lesson 9 of 20 • 45% complete</div>
                        </div>
                    </div>
                    <button style="background: ${colors.primary}; color: white; border: none; padding: 12px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; width: 100%;">Continue Learning</button>
                </div>
            </div>
            
            <!-- Course Categories -->
            <div style="margin: 30px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text};">Explore Courses</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    ${[
                        { icon: '💻', title: 'Programming', count: '24 courses' },
                        { icon: '🎨', title: 'Design', count: '18 courses' },
                        { icon: '📊', title: 'Data Science', count: '15 courses' },
                        { icon: '🚀', title: 'Marketing', count: '12 courses' }
                    ].map(category => `
                        <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; text-align: center; cursor: pointer; transition: all 0.3s ease;"
                             onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.1)'"
                             onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
                            <div style="font-size: 32px; margin-bottom: 8px;">${category.icon}</div>
                            <div style="font-weight: 600; color: ${colors.text}; margin-bottom: 2px;">${category.title}</div>
                            <div style="font-size: 12px; color: ${colors.textSecondary};">${category.count}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <!-- Recommended Courses -->
            <div style="margin: 30px 0;">
                <h3 style="margin-bottom: 15px; color: ${colors.text};">Recommended for You</h3>
                ${[
                    { title: 'Advanced JavaScript', instructor: 'John Smith', duration: '8 hours', rating: '4.8', students: '1.2k', price: '$49' },
                    { title: 'UI/UX Design Fundamentals', instructor: 'Sarah Johnson', duration: '12 hours', rating: '4.9', students: '856', price: '$39' },
                    { title: 'Machine Learning Basics', instructor: 'Dr. Chen Liu', duration: '15 hours', rating: '4.7', students: '2.1k', price: '$59' }
                ].map(course => `
                    <div style="background: white; border: 1px solid ${colors.border}; border-radius: 12px; padding: 15px; margin-bottom: 12px; cursor: pointer; transition: all 0.3s ease;"
                         onmouseover="this.style.background='${colors.surface}'"
                         onmouseout="this.style.background='white'">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                            <div style="flex: 1;">
                                <h4 style="margin: 0 0 5px 0; color: ${colors.text}; font-weight: 600;">${course.title}</h4>
                                <p style="margin: 0 0 8px 0; color: ${colors.textSecondary}; font-size: 14px;">by ${course.instructor}</p>
                                <div style="display: flex; gap: 15px; font-size: 12px; color: ${colors.textSecondary};">
                                    <span>⏱️ ${course.duration}</span>
                                    <span>⭐ ${course.rating} (${course.students})</span>
                                </div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 18px; font-weight: 700; color: ${colors.primary}; margin-bottom: 5px;">${course.price}</div>
                                <button style="background: ${colors.surface}; border: 1px solid ${colors.border}; padding: 4px 12px; border-radius: 6px; font-size: 12px; cursor: pointer;">Enroll</button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    updateScreenNavigation() {
        const navigation = document.querySelector('.screen-navigation');
        if (!navigation) return;
        
        navigation.innerHTML = '';
        
        Object.keys(this.currentDesign.screens).forEach(screenName => {
            const button = document.createElement('button');
            button.className = `screen-btn ${screenName === this.currentScreen ? 'active' : ''}`;
            button.dataset.screen = screenName;
            button.textContent = this.currentDesign.screens[screenName].title;
            navigation.appendChild(button);
        });
    }
    
    renderColorPalette() {
        const colorPalette = document.getElementById('color-palette');
        const colors = this.currentDesign.colorPalette;
        
        colorPalette.innerHTML = '';
        
        Object.entries(colors).forEach(([name, color]) => {
            const swatch = document.createElement('div');
            swatch.className = 'color-swatch';
            swatch.style.backgroundColor = color;
            swatch.dataset.color = color;
            swatch.title = `${name}: ${color}`;
            colorPalette.appendChild(swatch);
        });
    }
    
    renderTypography() {
        const typographySpecs = document.getElementById('typography-specs');
        const typography = this.currentDesign.typography;
        
        typographySpecs.innerHTML = '';
        
        Object.entries(typography).forEach(([type, styles]) => {
            const item = document.createElement('div');
            item.className = 'typography-item';
            item.innerHTML = `
                <div class="typography-sample" style="font-family: ${styles.fontFamily}; font-size: ${styles.fontSize}; font-weight: ${styles.fontWeight};">
                    ${type.charAt(0).toUpperCase() + type.slice(1)} Text Sample
                </div>
                <div class="typography-details">
                    ${styles.fontFamily}<br>
                    ${styles.fontSize} / ${styles.fontWeight}
                </div>
            `;
            typographySpecs.appendChild(item);
        });
    }
    
    renderComponentLibrary() {
        const componentLibrary = document.getElementById('component-library');
        const components = this.currentDesign.components;
        
        componentLibrary.innerHTML = '';
        
        components.forEach(component => {
            const item = document.createElement('div');
            item.className = 'component-item';
            item.innerHTML = `
                <div class="component-preview">
                    ${this.getComponentIcon(component.name)}
                </div>
                <div class="component-name">${component.name}</div>
                <div class="component-description">${component.description}</div>
            `;
            componentLibrary.appendChild(item);
        });
    }
    
    getComponentIcon(componentName) {
        const icons = {
            'header': '📱',
            'navigation': '🧭',
            'product-grid': '📦',
            'search-bar': '🔍',
            'cart-button': '🛒',
            'footer': '📄',
            'stats-cards': '📊',
            'workout-list': '🏃',
            'progress-chart': '📈'
        };
        
        return icons[componentName] || '🧩';
    }
    
    renderSpecifications() {
        const layoutSpecs = document.getElementById('layout-specs');
        const specs = this.currentDesign.specifications;
        
        layoutSpecs.innerHTML = '';
        
        // Dimensions
        Object.entries(specs.dimensions).forEach(([device, dimensions]) => {
            const item = document.createElement('div');
            item.className = 'spec-item';
            item.innerHTML = `
                <div class="spec-label">${device}</div>
                <div class="spec-value">${dimensions.width} × ${dimensions.height}</div>
            `;
            layoutSpecs.appendChild(item);
        });
        
        // Spacing
        Object.entries(specs.spacing).forEach(([size, value]) => {
            const item = document.createElement('div');
            item.className = 'spec-item';
            item.innerHTML = `
                <div class="spec-label">Spacing ${size}</div>
                <div class="spec-value">${value}</div>
            `;
            layoutSpecs.appendChild(item);
        });
    }
    
    renderInteractions() {
        const interactionList = document.getElementById('interaction-list');
        const interactions = this.currentDesign.interactions;
        
        interactionList.innerHTML = '';
        
        interactions.forEach(interaction => {
            const item = document.createElement('div');
            item.className = 'interaction-item';
            item.innerHTML = `
                <strong>${interaction.type}</strong><br>
                <small>${interaction.description}</small>
            `;
            interactionList.appendChild(item);
        });
    }
    
    switchView(viewMode) {
        this.currentView = viewMode;
        
        // Hide all views
        document.getElementById('wireframe-view').style.display = 'none';
        document.getElementById('prototype-view').style.display = 'none';
        document.getElementById('specs-view').style.display = 'none';
        
        // Show selected view
        document.getElementById(`${viewMode}-view`).style.display = 'block';
        
        // Update buttons
        document.querySelectorAll('.view-mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === viewMode);
        });
        
        if (viewMode === 'prototype') {
            this.renderPrototype();
        }
    }
    
    switchScreen(screenName) {
        this.currentScreen = screenName;
        this.renderWireframe();
        
        // Update screen buttons
        document.querySelectorAll('.screen-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.screen === screenName);
        });
    }
    
    renderPrototype() {
        const prototypeCanvas = document.getElementById('prototype-canvas');
        const screen = this.currentDesign.screens[this.currentScreen];
        
        // Create interactive prototype with actual styling
        prototypeCanvas.innerHTML = this.generatePrototypeHTML(screen);
    }
    
    generatePrototypeHTML(screen) {
        const colors = this.currentDesign.colorPalette;
        const formData = this.currentDesign.formData;
        
        return `
            <div style="background: ${colors.background}; height: 100%; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                <!-- Header -->
                <div style="background: ${colors.primary}; color: white; padding: 15px; display: flex; justify-content: space-between; align-items: center;">
                    <h1 style="font-size: 18px; margin: 0;">${screen.title}</h1>
                    <div style="width: 24px; height: 24px; background: rgba(255,255,255,0.3); border-radius: 4px;"></div>
                </div>
                
                <!-- Content -->
                <div style="padding: 20px;">
                    ${this.generatePrototypeContent(screen, colors)}
                </div>
                
                <!-- Navigation -->
                <div style="position: absolute; bottom: 0; left: 0; right: 0; background: white; border-top: 1px solid ${colors.border}; display: flex; justify-content: space-around; padding: 10px 0;">
                    <div style="text-align: center; padding: 8px; color: ${colors.primary};">
                        <div style="width: 24px; height: 24px; background: ${colors.primary}; border-radius: 4px; margin: 0 auto 4px;"></div>
                        <small>Home</small>
                    </div>
                    <div style="text-align: center; padding: 8px; color: ${colors.textSecondary};">
                        <div style="width: 24px; height: 24px; background: ${colors.textSecondary}; border-radius: 4px; margin: 0 auto 4px;"></div>
                        <small>Search</small>
                    </div>
                    <div style="text-align: center; padding: 8px; color: ${colors.textSecondary};">
                        <div style="width: 24px; height: 24px; background: ${colors.textSecondary}; border-radius: 4px; margin: 0 auto 4px;"></div>
                        <small>Profile</small>
                    </div>
                </div>
            </div>
        `;
    }
    
    generatePrototypeContent(screen, colors) {
        const elements = screen.elements;
        let content = '';
        
        if (elements.includes('search-bar')) {
            content += `
                <div style="background: ${colors.surface}; border: 1px solid ${colors.border}; border-radius: 8px; padding: 12px; margin-bottom: 20px; display: flex; align-items: center;">
                    <span style="margin-right: 10px;">🔍</span>
                    <span style="color: ${colors.textSecondary};">Search products...</span>
                </div>
            `;
        }
        
        if (elements.includes('product-grid')) {
            content += `
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    ${Array(4).fill().map(() => `
                        <div style="background: white; border: 1px solid ${colors.border}; border-radius: 8px; padding: 15px; text-align: center;">
                            <div style="width: 100%; height: 80px; background: ${colors.surface}; border-radius: 4px; margin-bottom: 10px;"></div>
                            <div style="font-weight: 600; margin-bottom: 5px;">Product Name</div>
                            <div style="color: ${colors.primary}; font-weight: 600;">$29.99</div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
        
        return content;
    }
    
    exportDesign() {
        if (!this.currentDesign) {
            this.showToast('No design to export.', 'error');
            return;
        }
        
        const exportData = {
            design: this.currentDesign,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `design-${this.currentDesign.id}.json`;
        link.click();
        
        this.showToast('Design exported successfully!');
    }
    
    startNewDesign() {
        this.currentDesign = null;
        this.currentScreen = 'home';
        this.currentView = 'wireframe';
        
        this.outputSection.style.display = 'none';
        this.promptSection.style.display = 'block';
        
        this.showToast('Ready for new design!');
    }
    
    showOutputSection() {
        this.promptSection.style.display = 'none';
        this.outputSection.style.display = 'block';
        this.outputSection.classList.add('fade-in');
        
        setTimeout(() => {
            this.outputSection.classList.remove('fade-in');
        }, 600);
    }
    
    setLoadingState(loading) {
        const btnText = this.generateBtn.querySelector('.btn-text');
        const btnLoading = this.generateBtn.querySelector('.btn-loading');
        
        if (loading) {
            btnText.style.display = 'none';
            btnLoading.style.display = 'flex';
            this.generateBtn.disabled = true;
        } else {
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            this.generateBtn.disabled = false;
        }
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
        
        // Add toast styles
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#dc3545' : '#22c55e'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-weight: 500;
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(toast);
        
        // Show toast
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 100);
        
        // Hide toast
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
    
    generateDefaultContent(colors, formData) {
        return `
            <div style="text-align: center; padding: 40px 20px;">
                <div style="font-size: 60px; margin-bottom: 20px;">🚧</div>
                <h3 style="color: ${colors.text}; margin-bottom: 10px;">Coming Soon</h3>
                <p style="color: ${colors.textSecondary};">This screen is under development</p>
                <button onclick="window.designGenerator.switchScreen('home')" style="background: ${colors.primary}; color: white; border: none; padding: 10px 20px; border-radius: 8px; margin-top: 20px; cursor: pointer;">Back to Home</button>
            </div>
        `;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new DesignWireframeGenerator();
});
