/* ==============================================================
   Fathallah Express - Main Interactions Script
   ============================================================== */

document.addEventListener('DOMContentLoaded', function () {
    // 1. Mobile Menu Toggle
    const mobileToggle = document.getElementById('mobileToggle');
    const navLinks = document.getElementById('navLinks');

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', function (e) {
            e.stopPropagation();
            navLinks.classList.toggle('show');
        });

        // Close when clicking outside
        document.addEventListener('click', function (e) {
            if (!navLinks.contains(e.target) && !mobileToggle.contains(e.target)) {
                navLinks.classList.remove('show');
            }
        });

        // Close when clicking any link inside  
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function () {
                navLinks.classList.remove('show');
            });
        });
    }

    // 2. FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            faqItems.forEach(el => el.classList.remove('active'));
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // 3. Explicitly labelled demo, no live shipment data.
    const trackBtn = document.getElementById('trackBtn');
    const trackInput = document.getElementById('trackInput');
    const trackingResult = document.getElementById('trackingResult');
    const message = document.getElementById('trackMessage');
    if (trackBtn && trackInput) {
        const track = () => {
            const isDemo = trackInput.value.trim().toUpperCase() === 'FE-884920';
            trackingResult.hidden = !isDemo;
            message.textContent = isDemo ? 'نتيجة تجريبية فقط — ليست شحنة حقيقية.' : 'التتبع الحقيقي غير متاح حاليًا. جرب الرقم FE-884920.';
            if (isDemo) {
                const bar = document.getElementById('timelineProgressBar');
                bar.style.width = '0%';
                requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '67%'; }));
            }
        };
        trackBtn.addEventListener('click', track);
        trackInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); track(); } });
    }
    document.getElementById('shippingRequestForm')?.addEventListener('submit', e => e.preventDefault());

    // 4. Smooth Anchor Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.getElementById(this.getAttribute('href').slice(1));
            if (target) {
                e.preventDefault();
                if (navLinks && navLinks.classList.contains('show')) {
                    navLinks.classList.remove('show');
                }
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 5. Interactive Animated Number Counter (Stats Count-Up)
    function animateCounter(el) {
        const raw = el.innerText.trim();
        if (!raw) return;

        // Parse leading symbol (+, $, etc.)
        const prefixMatch = raw.match(/^[^\d.]+/);
        const prefix = prefixMatch ? prefixMatch[0] : '';

        // Parse trailing symbol (+, %, etc.)
        const suffixMatch = raw.match(/[^\d.]+$/);
        const suffix = suffixMatch ? suffixMatch[0] : '';

        // Extract clean numeric string
        let numStr = raw;
        if (prefix) numStr = numStr.substring(prefix.length);
        if (suffix) numStr = numStr.substring(0, numStr.length - suffix.length);
        numStr = numStr.replace(/,/g, '').trim();

        const target = parseFloat(numStr);
        if (isNaN(target)) return;

        const isDecimal = numStr.includes('.');
        const decimals = isDecimal ? numStr.split('.')[1].length : 0;
        const duration = 2000; // 2 seconds
        let startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            
            // Smooth easeOutExpo curve
            const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            const currentVal = ease * target;

            let formatted;
            if (isDecimal) {
                formatted = currentVal.toFixed(decimals);
            } else {
                formatted = Math.floor(currentVal).toLocaleString('en-US');
            }

            el.innerText = prefix + formatted + suffix;

            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                // Ensure exact final value
                if (isDecimal) {
                    el.innerText = prefix + target.toFixed(decimals) + suffix;
                } else {
                    el.innerText = prefix + Math.floor(target).toLocaleString('en-US') + suffix;
                }
            }
        }

        window.requestAnimationFrame(step);
    }

    const statsSection = document.querySelector('.stats-section');
    if (statsSection) {
        let animated = false;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animated) {
                    animated = true;
                    const statNumbers = statsSection.querySelectorAll('.stat-number');
                    statNumbers.forEach(numEl => {
                        animateCounter(numEl);
                    });
                    observer.unobserve(statsSection);
                }
            });
        }, { threshold: 0.2 });

        observer.observe(statsSection);
    }

    // 7. Global Smooth Scroll-Reveal Animation
    const revealSelectors = [
        '.section-header',
        '.gallery-card',
        '.features-grid .feature-card',
        '.courier-app-content',
        '.courier-app-feature-item',
        '.system-preview-card',
        '.tracking-card',
        '.faq-item',
        '.contact-info-col',
        '.contact-form-card'
    ];

    const elementsToReveal = document.querySelectorAll(revealSelectors.join(', '));

    // Apply dynamic staggered delays for grid & list items
    const staggerGroups = [
        '.gallery-grid',
        '.features-grid',
        '.courier-app-features-list',
        '.faq-list',
        '.contact-info-card'
    ];

    staggerGroups.forEach(selector => {
        const container = document.querySelector(selector);
        if (container) {
            Array.from(container.children).forEach((child, index) => {
                child.style.transitionDelay = `${(index * 0.12).toFixed(2)}s`;
            });
        }
    });

    elementsToReveal.forEach(el => {
        el.classList.add('reveal-on-scroll');
    });

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px'
    });

    elementsToReveal.forEach(el => scrollObserver.observe(el));

    // 8. Video Modal Handlers
    const openVideoBtn = document.getElementById('openVideoBtn');
    const videoModal = document.getElementById('videoModal');
    const closeVideoBtn = document.getElementById('closeVideoBtn');
    const videoIframe = document.getElementById('videoIframe');

    if (openVideoBtn && videoModal) {
        openVideoBtn.addEventListener('click', function () {
            videoModal.classList.add('open');
        });

        function closeModal() {
            videoModal.classList.remove('open');
            if (videoIframe) {
                const src = videoIframe.src;
                videoIframe.src = src; // Resets/pauses video playback
            }
        }

        if (closeVideoBtn) {
            closeVideoBtn.addEventListener('click', closeModal);
        }

        videoModal.addEventListener('click', function (e) {
            if (e.target === videoModal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && videoModal.classList.contains('open')) {
                closeModal();
            }
        });
    }

    // 9. Gallery Filters & Lightbox Zoom Modal
    const filterBtns = document.querySelectorAll('.gallery-filter-btn');
    const galleryCards = document.querySelectorAll('.gallery-card');
    const galleryLightbox = document.getElementById('galleryLightbox');
    const lightboxImg = document.getElementById('galleryLightboxImg');
    const lightboxTitle = document.getElementById('galleryLightboxTitle');
    const lightboxDesc = document.getElementById('galleryLightboxDesc');
    const lightboxClose = document.getElementById('galleryLightboxClose');
    const lightboxBackdrop = document.querySelector('.gallery-lightbox-backdrop');

    // Filter Buttons
    if (filterBtns.length && galleryCards.length) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');

                const filter = this.getAttribute('data-filter');

                galleryCards.forEach(card => {
                    const cat = card.getAttribute('data-category');
                    if (filter === 'all' || cat === filter) {
                        card.classList.remove('hide');
                    } else {
                        card.classList.add('hide');
                    }
                });
            });
        });
    }

    // Lightbox Open
    if (galleryLightbox && galleryCards.length) {
        galleryCards.forEach(card => {
            card.addEventListener('click', function () {
                const img = this.getAttribute('data-img') || (this.querySelector('img') ? this.querySelector('img').src : '');
                const title = this.getAttribute('data-title') || '';
                const desc = this.getAttribute('data-desc') || '';

                if (lightboxImg) lightboxImg.src = img;
                if (lightboxTitle) lightboxTitle.textContent = title;
                if (lightboxDesc) lightboxDesc.textContent = desc;

                galleryLightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });

        function closeLightbox() {
            galleryLightbox.classList.remove('active');
            document.body.style.overflow = '';
        }

        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }
        if (lightboxBackdrop) {
            lightboxBackdrop.addEventListener('click', closeLightbox);
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && galleryLightbox.classList.contains('active')) {
                closeLightbox();
            }
        });
    }
});

