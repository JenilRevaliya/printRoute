// Modern Effects JavaScript for printRoute

// Configuration
const DEFAULT_PARTICLE_COUNT = 12;
const DEFAULT_SPOTLIGHT_RADIUS = 300;
const DEFAULT_GLOW_COLOR = '132, 0, 255';
const MOBILE_BREAKPOINT = 768;

// Card data for the featured shops
const cardData = [
    {
        color: '#060010',
        title: 'Sonal Xerox',
        description: 'Fast, high-quality document printing',
        label: 'Quick Print'
    },
    {
        color: '#060010',
        title: 'Janta Digital Studio',
        description: 'Color printing and hardbound thesis work',
        label: 'Specialty'
    },
    {
        color: '#060010',
        title: 'Krishna Print Hub',
        description: 'Bulk printing and official documentation',
        label: 'Bulk Orders'
    },
    {
        color: '#060010',
        title: 'Radhey Xerox',
        description: 'Stationary and document services',
        label: 'Stationary'
    }
];

// Utility functions
const createParticleElement = (x, y, color = DEFAULT_GLOW_COLOR) => {
    const el = document.createElement('div');
    el.className = 'particle';
    el.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: rgba(${color}, 1);
        box-shadow: 0 0 6px rgba(${color}, 0.6);
        pointer-events: none;
        z-index: 100;
        left: ${x}px;
        top: ${y}px;
    `;
    return el;
};

const calculateSpotlightValues = radius => ({
    proximity: radius * 0.5,
    fadeDistance: radius * 0.75
});

const updateCardGlowProperties = (card, mouseX, mouseY, glow, radius) => {
    const rect = card.getBoundingClientRect();
    const relativeX = ((mouseX - rect.left) / rect.width) * 100;
    const relativeY = ((mouseY - rect.top) / rect.height) * 100;

    card.style.setProperty('--glow-x', `${relativeX}%`);
    card.style.setProperty('--glow-y', `${relativeY}%`);
    card.style.setProperty('--glow-intensity', glow.toString());
    card.style.setProperty('--glow-radius', `${radius}px`);
};

// Particle Card Class
class ParticleCard {
    constructor(element, options = {}) {
        this.element = element;
        this.options = {
            particleCount: DEFAULT_PARTICLE_COUNT,
            glowColor: DEFAULT_GLOW_COLOR,
            enableTilt: true,
            clickEffect: true,
            enableMagnetism: true,
            ...options
        };

        this.particles = [];
        this.timeouts = [];
        this.isHovered = false;
        this.particlesInitialized = false;
        this.magnetismAnimation = null;

        this.init();
    }

    init() {
        this.element.addEventListener('mouseenter', () => this.handleMouseEnter());
        this.element.addEventListener('mouseleave', () => this.handleMouseLeave());
        this.element.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.element.addEventListener('click', (e) => this.handleClick(e));
    }

    handleMouseEnter() {
        this.isHovered = true;
        this.animateParticles();

        if (this.options.enableTilt) {
            this.element.style.transform = 'perspective(1000px) rotateX(5deg) rotateY(5deg)';
        }
    }

    handleMouseLeave() {
        this.isHovered = false;
        this.clearAllParticles();

        if (this.options.enableTilt) {
            this.element.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
        }

        if (this.options.enableMagnetism) {
            this.element.style.transform = 'translate(0px, 0px)';
        }
    }

    handleMouseMove(e) {
        if (!this.options.enableTilt && !this.options.enableMagnetism) return;

        const rect = this.element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        if (this.options.enableTilt) {
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            this.element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        }

        if (this.options.enableMagnetism) {
            const magnetX = (x - centerX) * 0.05;
            const magnetY = (y - centerY) * 0.05;
            this.element.style.transform = `translate(${magnetX}px, ${magnetY}px)`;
        }
    }

    handleClick(e) {
        if (!this.options.clickEffect) return;

        const rect = this.element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const maxDistance = Math.max(
            Math.hypot(x, y),
            Math.hypot(x - rect.width, y),
            Math.hypot(x, y - rect.height),
            Math.hypot(x - rect.width, y - rect.height)
        );

        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            width: ${maxDistance * 2}px;
            height: ${maxDistance * 2}px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(${this.options.glowColor}, 0.4) 0%, rgba(${this.options.glowColor}, 0.2) 30%, transparent 70%);
            left: ${x - maxDistance}px;
            top: ${y - maxDistance}px;
            pointer-events: none;
            z-index: 1000;
        `;

        this.element.appendChild(ripple);

        ripple.animate([
            { scale: 0, opacity: 1 },
            { scale: 1, opacity: 0 }
        ], {
            duration: 800,
            easing: 'ease-out'
        }).onfinish = () => ripple.remove();
    }

    initializeParticles() {
        if (this.particlesInitialized) return;

        const { width, height } = this.element.getBoundingClientRect();
        this.memoizedParticles = Array.from({ length: this.options.particleCount }, () =>
            createParticleElement(Math.random() * width, Math.random() * height, this.options.glowColor)
        );
        this.particlesInitialized = true;
    }

    clearAllParticles() {
        this.timeouts.forEach(clearTimeout);
        this.timeouts = [];

        if (this.magnetismAnimation) {
            this.magnetismAnimation.cancel();
        }

        this.particles.forEach(particle => {
            particle.animate([
                { scale: 1, opacity: 1 },
                { scale: 0, opacity: 0 }
            ], {
                duration: 300,
                easing: 'back-in'
            }).onfinish = () => {
                particle.parentNode?.removeChild(particle);
            };
        });
        this.particles = [];
    }

    animateParticles() {
        if (!this.isHovered) return;

        this.initializeParticles();

        this.memoizedParticles.forEach((particle, index) => {
            const timeoutId = setTimeout(() => {
                if (!this.isHovered) return;

                const clone = particle.cloneNode(true);
                this.element.appendChild(clone);
                this.particles.push(clone);

                clone.animate([
                    { scale: 0, opacity: 0 },
                    { scale: 1, opacity: 1 }
                ], {
                    duration: 300,
                    easing: 'back-out'
                });

                clone.animate([
                    {
                        transform: `translate(${(Math.random() - 0.5) * 100}px, ${(Math.random() - 0.5) * 100}px) rotate(${Math.random() * 360}deg)`
                    }
                ], {
                    duration: 2000 + Math.random() * 2000,
                    iterations: Infinity,
                    direction: 'alternate',
                    easing: 'linear'
                });

                clone.animate([
                    { opacity: 1 },
                    { opacity: 0.3 },
                    { opacity: 1 }
                ], {
                    duration: 1500,
                    iterations: Infinity,
                    direction: 'alternate',
                    easing: 'ease-in-out'
                });
            }, index * 100);

            this.timeouts.push(timeoutId);
        });
    }
}

// Global Spotlight Class
class GlobalSpotlight {
    constructor(gridElement, options = {}) {
        this.gridElement = gridElement;
        this.options = {
            enabled: true,
            spotlightRadius: DEFAULT_SPOTLIGHT_RADIUS,
            glowColor: DEFAULT_GLOW_COLOR,
            ...options
        };

        this.spotlight = null;
        this.isInsideSection = false;

        this.init();
    }

    init() {
        if (!this.options.enabled) return;

        this.createSpotlight();
        this.bindEvents();
    }

    createSpotlight() {
        const spotlight = document.createElement('div');
        spotlight.className = 'global-spotlight';
        spotlight.style.cssText = `
            position: fixed;
            width: 800px;
            height: 800px;
            border-radius: 50%;
            pointer-events: none;
            background: radial-gradient(circle,
                rgba(${this.options.glowColor}, 0.15) 0%,
                rgba(${this.options.glowColor}, 0.08) 15%,
                rgba(${this.options.glowColor}, 0.04) 25%,
                rgba(${this.options.glowColor}, 0.02) 40%,
                rgba(${this.options.glowColor}, 0.01) 65%,
                transparent 70%
            );
            z-index: 200;
            opacity: 0;
            transform: translate(-50%, -50%);
            mix-blend-mode: screen;
        `;
        document.body.appendChild(spotlight);
        this.spotlight = spotlight;
    }

    bindEvents() {
        const handleMouseMove = (e) => {
            if (!this.spotlight || !this.gridElement) return;

            const section = this.gridElement.closest('.bento-section');
            const rect = section?.getBoundingClientRect();
            const mouseInside =
                rect && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;

            this.isInsideSection = mouseInside || false;
            const cards = this.gridElement.querySelectorAll('.card');

            if (!mouseInside) {
                this.spotlight.style.opacity = '0';
                cards.forEach(card => {
                    card.style.setProperty('--glow-intensity', '0');
                });
                return;
            }

            const { proximity, fadeDistance } = calculateSpotlightValues(this.options.spotlightRadius);
            let minDistance = Infinity;

            cards.forEach(card => {
                const cardElement = card;
                const cardRect = cardElement.getBoundingClientRect();
                const centerX = cardRect.left + cardRect.width / 2;
                const centerY = cardRect.top + cardRect.height / 2;
                const distance =
                    Math.hypot(e.clientX - centerX, e.clientY - centerY) - Math.max(cardRect.width, cardRect.height) / 2;
                const effectiveDistance = Math.max(0, distance);

                minDistance = Math.min(minDistance, effectiveDistance);

                let glowIntensity = 0;
                if (effectiveDistance <= proximity) {
                    glowIntensity = 1;
                } else if (effectiveDistance <= fadeDistance) {
                    glowIntensity = (fadeDistance - effectiveDistance) / (fadeDistance - proximity);
                }

                updateCardGlowProperties(cardElement, e.clientX, e.clientY, glowIntensity, this.options.spotlightRadius);
            });

            this.spotlight.style.left = e.clientX + 'px';
            this.spotlight.style.top = e.clientY + 'px';

            const targetOpacity =
                minDistance <= proximity
                    ? 0.8
                    : minDistance <= fadeDistance
                        ? ((fadeDistance - minDistance) / (fadeDistance - proximity)) * 0.8
                        : 0;

            this.spotlight.style.opacity = targetOpacity;
        };

        const handleMouseLeave = () => {
            this.isInsideSection = false;
            this.gridElement?.querySelectorAll('.card').forEach(card => {
                card.style.setProperty('--glow-intensity', '0');
            });
            if (this.spotlight) {
                this.spotlight.style.opacity = '0';
            }
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseleave', handleMouseLeave);
    }
}

// Main initialization function
const initModernEffects = () => {
    // Add GSAP CDN if not already loaded
    if (!window.gsap) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js';
        script.onload = () => console.log('GSAP loaded successfully');
        document.head.appendChild(script);
    }

    // Initialize particle cards
    const cards = document.querySelectorAll('.card--modern, .card--glow');
    cards.forEach(card => {
        new ParticleCard(card, {
            particleCount: 8,
            enableTilt: true,
            clickEffect: true,
            enableMagnetism: true
        });
    });

    // Initialize global spotlight
    const cardGrid = document.querySelector('.card-grid');
    if (cardGrid) {
        new GlobalSpotlight(cardGrid, {
            enabled: true,
            spotlightRadius: 300
        });
    }

    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.classList.add('ripple');
    });

    console.log('Modern effects initialized successfully!');
};

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initModernEffects);
} else {
    initModernEffects();
}

// Export for use in other scripts
window.ModernEffects = {
    ParticleCard,
    GlobalSpotlight,
    initModernEffects
};
