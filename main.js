window.onTurnstileLoad = function () {
    const siteKey = "0x4AAAAAACt5N_cug2gEwz0b";
    
    // Render the menu widget
    if (document.getElementById('turnstile-menu')) {
        turnstile.render('#turnstile-menu', {
            sitekey: siteKey,
            size: 'invisible'
        });
    }
    
    // Render the footer widget
    if (document.getElementById('turnstile-footer')) {
        turnstile.render('#turnstile-footer', {
            sitekey: siteKey,
            size: 'invisible'
        });
    }
};

// Force scroll to top on page load
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

document.addEventListener('DOMContentLoaded', () => {

    /* 0. Preloader with "ENTER" interaction */
    const preloader = document.getElementById('preloader');
    const loaderLogo = document.querySelector('.loader-logo');
    const enterBtn = document.getElementById('enter-btn');
    const loaderCanvas = document.getElementById('loader-particles');

    if (preloader && enterBtn) {
        let isExploding = false;
        let speedMultiplier = 1;
        let particles = [];
        let ctx = null;

        if (loaderCanvas) {
            ctx = loaderCanvas.getContext('2d');
            const particleCount = 200;

            function resize() {
                const dpr = window.devicePixelRatio || 1;
                loaderCanvas.width = window.innerWidth * dpr;
                loaderCanvas.height = window.innerHeight * dpr;
                loaderCanvas.style.width = window.innerWidth + 'px';
                loaderCanvas.style.height = window.innerHeight + 'px';
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.scale(dpr, dpr);
                particles = [];
                for (let i = 0; i < particleCount; i++) particles.push(new Particle());
            }

            class Particle {
                constructor() { this.init(true); }
                init(isFirst = false) {
                    const side = Math.floor(Math.random() * 4);
                    const depth = 200;
                    const w = window.innerWidth;
                    const h = window.innerHeight;

                    if (side === 0) { this.x = Math.random() * w; this.y = -Math.random() * depth; }
                    else if (side === 1) { this.x = w + Math.random() * depth; this.y = Math.random() * h; }
                    else if (side === 2) { this.x = Math.random() * w; this.y = h + Math.random() * depth; }
                    else { this.x = -Math.random() * depth; this.y = Math.random() * h; }

                    this.isStar = Math.random() > 0.96;
                    this.originalSize = this.isStar ? (Math.random() * 2.5 + 1.8) : (Math.random() * 1.8 + 0.5);

                    this.size = this.originalSize;
                    this.speedX = 0;
                    this.speedY = 0;
                    this.baseOpacity = this.isStar ? 1.0 : (Math.random() * 0.7 + 0.4);

                    this.opacity = isFirst ? -Math.random() * 10 : 0;
                    this.life = Math.random() * 600 + 400;
                    this.pulseTime = Math.random() * 100;
                }
                update() {
                    const centerX = window.innerWidth / 2;
                    const centerY = window.innerHeight / 2;
                    const maxDist = Math.max(centerX, centerY);
                    const dx = centerX - this.x;
                    const dy = centerY - this.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (this.opacity < this.baseOpacity && !isExploding) this.opacity += 0.02;

                    if (this.opacity > 0) {
                        // Incrementar gravedad al acercarse al hoyo negro
                        const pullFactor = Math.max(0, 1 - (dist / maxDist));
                        const gravityPull = (0.00003 + pullFactor * 0.0002) * speedMultiplier;
                        this.speedX += dx * gravityPull;
                        this.speedY += dy * gravityPull;

                        const maxSpeed = (1.6 + pullFactor * 3) * speedMultiplier;
                        const curSpeed = Math.sqrt(this.speedX ** 2 + this.speedY ** 2);
                        if (curSpeed > maxSpeed) {
                            this.speedX *= (maxSpeed / curSpeed);
                            this.speedY *= (maxSpeed / curSpeed);
                        }

                        this.x += this.speedX;
                        this.y += this.speedY;

                        // Efectos visuales de hoyo negro: Estirar (spaghettification) y encoger (tamaño)
                        // Transición progresiva desde 500px, pero con límite máximo para no enloquecer
                        const eventHorizon = 500;
                        const stretchRatio = Math.max(0, 1 - (dist / eventHorizon));

                        this.curSpeed = curSpeed;
                        this.stretchRatio = stretchRatio;

                        // Se adelgazan progresivamente
                        this.currentSize = this.size * Math.max(0.1, 1 - stretchRatio);

                        // Se desvanecen muy agresivamente cerca del núcleo
                        if (dist < 120) {
                            this.opacity *= 0.6;
                        }

                        if (isExploding) this.opacity *= 0.95;
                    }

                    // Reiniciar si se acaba su vida, si completan el fade cerca del centro, o si llegan muy cerca
                    if (!isExploding && (this.life <= 0 || dist < 40 || (dist < 150 && this.opacity <= 0.02))) {
                        this.init();
                    }
                }
                draw() {
                    if (this.opacity <= 0.01) return;
                    let drawOpacity = this.opacity;
                    if (this.isStar && !isExploding) {
                        drawOpacity *= (Math.sin(Date.now() * 0.005 + this.pulseTime) * 0.2 + 0.8);
                    }

                    const thickness = this.currentSize || this.size;

                    // Calculamos la longitud de la cola y la limitamos a máximo 120px 
                    const maxTailLength = 120;
                    const tailLength = Math.min(maxTailLength, (this.curSpeed || 0) * 8 * Math.pow((this.stretchRatio || 0), 1.5));

                    if (tailLength > 2 && this.curSpeed > 0) {
                        // Spaghettification controlada (hoyo negro)
                        ctx.strokeStyle = `rgba(255, 255, 255, ${drawOpacity})`;
                        ctx.lineWidth = thickness;
                        ctx.lineCap = "round";
                        ctx.beginPath();
                        ctx.moveTo(this.x, this.y);

                        // Obtenemos la dirección limpia sin que la velocidad vuelva a multiplicar cuadráticamente
                        const dirX = this.speedX / this.curSpeed;
                        const dirY = this.speedY / this.curSpeed;

                        ctx.lineTo(this.x - (dirX * tailLength), this.y - (dirY * tailLength));
                        ctx.stroke();
                    } else {
                        // Partículas normales lejos del centro
                        ctx.fillStyle = `rgba(255, 255, 255, ${drawOpacity})`;
                        ctx.beginPath();
                        ctx.arc(this.x, this.y, thickness, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }

            window.addEventListener('resize', resize);
            window.addEventListener('mousemove', (e) => {
                if (isExploding) return;
                const centerX = window.innerWidth / 2;
                const centerY = window.innerHeight / 2;
                const d = Math.sqrt((e.clientX - centerX) ** 2 + (e.clientY - centerY) ** 2);

                // Efecto muy sutil al pasar cerca del logo (antes era 3)
                if (d < 300) speedMultiplier = gsap.utils.interpolate(speedMultiplier, 1.5, 0.05);
                else speedMultiplier = gsap.utils.interpolate(speedMultiplier, 1, 0.05);
            });

            enterBtn.addEventListener('mouseenter', () => {
                if (isExploding) return;
                // Velocidad elegante y suave en lugar de dispararse (antes era 8)
                gsap.to({ v: speedMultiplier }, { v: 2.5, duration: 1.2, onUpdate: function () { speedMultiplier = this.targets()[0].v; } });
            });
            enterBtn.addEventListener('mouseleave', () => {
                if (isExploding) return;
                gsap.to({ v: speedMultiplier }, { v: 1, duration: 1.5, onUpdate: function () { speedMultiplier = this.targets()[0].v; } });
            });

            resize();
            function animate() {
                if (preloader.classList.contains('hidden')) return;
                ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
                particles.forEach(p => { p.update(); p.draw(); });
                requestAnimationFrame(animate);
            }
            animate();
        }

        // 1. Faster Staggered Entrance
        const tl = gsap.timeline({ delay: 0.3 });
        tl.fromTo(".loader-corner-info",
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power2.out" }
        )
            .fromTo(loaderLogo,
                { opacity: 0, scale: 0.8, y: 15 },
                { opacity: 1, scale: 1, y: 0, duration: 1, ease: "power2.out" },
                "-=0.5"
            )
            .fromTo(enterBtn,
                { opacity: 0, y: 15 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    ease: "power2.out",
                    onComplete: () => { enterBtn.style.pointerEvents = 'auto'; }
                },
                "-=0.3"
            );

        enterBtn.addEventListener('click', () => {
            if (isExploding) return;
            isExploding = true;
            // Fade out the particle canvas gracefully instead of exploding
            if (loaderCanvas) gsap.to(loaderCanvas, { opacity: 0, duration: 0.3 });

            // Fade Out .loader-bg-noise de inmediato para que no ensucie la vista (su gradiente era negro)
            gsap.to('.loader-bg-noise', { opacity: 0, duration: 0.1 });

            // Prepare main site for landing 
            // (Ya no aplicamos filtros a <main> porque esto rompe el 'position: fixed' del ScrollTrigger más abajo, dejándolo todo negro)
            const headerContent = document.querySelector('#main-header');

            // Dejar la animación del header a cargo del CSS puro (evitar doble animación)

            // 1. Logo Glitch & Disappear
            loaderLogo.style.animation = 'none';
            gsap.timeline()
                .to(loaderLogo, { skewX: 10, scale: 0.9, duration: 0.1, ease: "power2.out" })
                .to(loaderLogo, { skewX: -15, scale: 1.1, duration: 0.1 })
                .to(loaderLogo, { opacity: 0, scale: 0, skewX: 0, duration: 0.3, ease: "expo.in" });

            // 2. UI Elements Rip Outwards
            gsap.to(enterBtn, { opacity: 0, scale: 0.8, y: 50, duration: 0.5, ease: "expo.in", pointerEvents: "none" });
            gsap.to(".loader-corner-info.tl", { x: -100, y: -100, opacity: 0, duration: 0.6, ease: "expo.in" });
            gsap.to(".loader-corner-info.tr", { x: 100, y: -100, opacity: 0, duration: 0.6, ease: "expo.in" });
            gsap.to(".loader-corner-info.bl", { x: -100, y: 100, opacity: 0, duration: 0.6, ease: "expo.in" });
            gsap.to(".loader-corner-info.br", { x: 100, y: 100, opacity: 0, duration: 0.6, ease: "expo.in" });

            // 3. Staggered Column Wipe (Kode style)
            const panels = document.querySelectorAll('.preloader-panel');

            gsap.to(panels, {
                yPercent: (i) => i % 2 === 0 ? -100 : 100, // alternating up/down
                duration: 0.7, // 1.2 -> 0.7
                ease: "expo.inOut",
                stagger: 0.03, // 0.05 -> 0.03
                delay: 0.1,
                onComplete: () => {
                    preloader.classList.add('hidden');
                    document.body.classList.remove('preloading');
                    document.body.classList.add('loaded');

                    // Reset position and unlock smooth scrolling
                    window.scrollTo(0, 0);
                    if (typeof lenis !== 'undefined') lenis.start();

                    // Iniciar la rotación del H1 exactamente al revelar la página
                    if (window.startHeadlineRotation) window.startHeadlineRotation();
                }
            });

            // 4. Header Animation Wait
            // (La animación del header y los textos se manejan por completo a través de CSS mediante 'body.loaded')
        });
    }

    /* 1. Smooth Scroll (Lenis) */
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
    });

    // Stop scrolling immediately if the preloader is on screen
    if (document.body.classList.contains('preloading')) {
        window.scrollTo(0, 0);
        lenis.stop();
    }

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync ALL ScrollTrigger updates with Lenis (Essential for pinned or fixed elements)
    lenis.on('scroll', () => {
        ScrollTrigger.update();
        lastScrollY = window.scrollY;
        if (!ticking) {
            requestAnimationFrame(processScroll);
            ticking = true;
        }
    });

    // Handle frame updates
    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    /* 2. Custom Cursor with Inertia */
    const cursor = document.getElementById('custom-cursor');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { capture: true });

    function animateCursor() {
        const easing = 0.45;
        cursorX += (mouseX - cursorX) * easing;
        cursorY += (mouseY - cursorY) * easing;
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    /* 3. Interactive Cursor Feedback */
    const interactiveElements = document.querySelectorAll('.dependency-scene, a, .logo, .hamburger-menu, .play-btn, .close-modal');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('active');
            cursor.style.backgroundColor = 'white';
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('active');
            cursor.style.backgroundColor = 'white';
        });
    });

    /* Text Input Feedback (I-Beam Cursor) */
    const textInputElements = document.querySelectorAll('input[type="email"], input[type="text"], textarea');
    textInputElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.remove('active');
            cursor.classList.add('text-input-active');
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('text-input-active');
        });
    });

    /* 4. Immersive Scroll (GSAP + ScrollTrigger) */
    gsap.registerPlugin(ScrollTrigger);

    const wrap = document.querySelector('#dependency-immersive-wrap');
    const scenes = gsap.utils.toArray('.dependency-scene');
    const ui = document.querySelector('.dependency-ui');
    const dots = document.querySelectorAll('.dot');
    const sceneNum = document.getElementById('current-scene');

    // Master Timeline for all dependency transitions
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: wrap,
            start: "top top",
            end: () => "+=" + (window.innerHeight * 6.0),
            pin: true,
            scrub: 1.2,
            snap: {
                snapTo: 1 / (scenes.length - 1),
                duration: { min: 0.1, max: 0.3 },
                delay: 0,
                ease: "power2.inOut"
            },
            onEnter: () => ui.classList.add('visible'),
            onLeaveBack: () => ui.classList.remove('visible'),
            onUpdate: (self) => {
                const index = Math.round(self.progress * (scenes.length - 1));
                if (sceneNum) sceneNum.innerText = index + 1;
                dots.forEach((dot, i) => {
                    dot.classList.toggle('active', i === index);
                });
            }
        }
    });

    // Set initial state for scenes
    scenes.forEach((scene, i) => {
        const elements = scene.querySelectorAll('h2, p, .scene-tag');
        if (i !== 0) {
            gsap.set(scene, { opacity: 0 });
            gsap.set(elements, { opacity: 0, y: 30 });
        } else {
            scene.classList.add('active');
            gsap.set(elements, { opacity: 1, y: 0 });
        }
    });

    // Linear transitions
    scenes.forEach((scene, i) => {
        if (i === 0) {
            const elements = scene.querySelectorAll('h2, p, .scene-tag');
            gsap.set('.dependency-ui', { '--accent': scene.getAttribute('data-color') });
            tl.to(elements, { opacity: 0, y: -20, duration: 0.3, ease: "power2.in" }, 0.7);
            tl.to(scene, { opacity: 0, duration: 0.3 }, 0.85);
            return;
        }

        const elements = scene.querySelectorAll('h2, p, .scene-tag');
        const pos = i;

        tl.to(scene, {
            opacity: 1,
            duration: 0.4,
            onStart: () => scene.classList.add('active'),
            onReverseComplete: () => scene.classList.remove('active')
        }, pos - 0.2);

        tl.to('.dependency-ui', {
            '--accent': scene.getAttribute('data-color'),
            duration: 0.2
        }, pos - 0.1);

        tl.to(elements, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: "power2.out"
        }, pos);

        if (i < scenes.length - 1) {
            tl.to(elements, {
                opacity: 0,
                y: -20,
                duration: 0.3,
                stagger: 0.05,
                ease: "power2.in"
            }, pos + 0.7);

            tl.to(scene, {
                opacity: 0,
                duration: 0.3,
                onComplete: () => scene.classList.remove('active'),
                onReverseComplete: () => scene.classList.add('active')
            }, pos + 0.85);
        }
    });

    // Toggle body class for footer UI suppression & Hide background
    ScrollTrigger.create({
        trigger: "#main-footer",
        start: "top bottom",
        onEnter: () => document.body.classList.add('footer-active'),
        onLeaveBack: () => document.body.classList.remove('footer-active'),
        onRefresh: (self) => {
            if (self.isActive) document.body.classList.add('footer-active');
        }
    });

    // Dedicated trigger for WhatsApp button appearance (later than general footer)
    ScrollTrigger.create({
        trigger: ".footer-logo-wrap",
        start: "top bottom",
        onEnter: () => document.body.classList.add('whatsapp-visible'),
        onLeaveBack: () => document.body.classList.remove('whatsapp-visible'),
        onRefresh: (self) => {
            if (self.isActive) document.body.classList.add('whatsapp-visible');
        }
    });


    /* 5. Main Scroll Handler – Parallax, Hero Fade, Header Logic */
    const hero = document.querySelector('.red-hero');
    const heroElements = document.querySelectorAll('.hero-content, .hero-play, #hero-waves, .social-sidebar');
    const header = document.getElementById('main-header');
    const headerEl = header; // Reference for menu-open class check
    const headerCenter = header ? header.querySelector('.header-center') : null;
    const headerRight = header ? header.querySelector('.header-right') : null;

    let lastScrollY = 0;
    let ticking = false;

    function onScroll() {
        lastScrollY = window.scrollY;
        if (!ticking) {
            requestAnimationFrame(processScroll);
            ticking = true;
        }
    }

    function processScroll() {
        const scrollY = lastScrollY;
        const vh = window.innerHeight;
        const totalHeight = document.documentElement.scrollHeight;
        const fadeEnd = vh * 0.8;

        // --- Liquid Glass Header State ---
        if (header) {
            header.classList.toggle('scrolled', scrollY > 50);
        }

        // --- Hero Background Fade ---
        const progress = Math.min(1, scrollY / fadeEnd);
        const bgOpacity = Math.max(0, 1 - progress);
        if (hero) {
            hero.style.backgroundColor = `rgba(204, 31, 26, ${bgOpacity})`;
        }
        heroElements.forEach(el => {
            const contentOpacity = Math.max(0, 1 - (scrollY / (fadeEnd * 1.2)));
            el.style.setProperty('opacity', contentOpacity, 'important');
            el.style.transform = `translateY(-${scrollY * 0.35}px)`;
        });

        // --- Header Logic: Minimalist Scroll + Footer Resurface ---
        if (header) {
            const hideThreshold = 80;
            const fullyHiddenAt = 180;
            const footerRevealHeight = 350;
            const footerRevealStart = totalHeight - vh - footerRevealHeight;

            // Check if menu is open - if so, ensure it's ALWAYS visible
            const menuOpen = headerEl.classList.contains('menu-open');

            if (menuOpen) {
                if (headerCenter) {
                    headerCenter.style.opacity = '1';
                    headerCenter.style.transform = 'translateX(-50%) translateY(0)';
                    headerCenter.style.pointerEvents = 'auto';
                }
                if (headerRight) {
                    headerRight.style.opacity = '1';
                    headerRight.style.transform = 'translateY(0)';
                    headerRight.style.pointerEvents = 'auto';
                }
                // No need to return here, let it run or just wrap the rest in else
            } else if (scrollY > footerRevealStart) {
                // Unified Gradual Reveal (Liquid Glass + Content)
                const revealProgress = Math.max(0, Math.min(1, (scrollY - footerRevealStart) / (footerRevealHeight - 100)));

                if (headerCenter) {
                    headerCenter.style.opacity = revealProgress.toString();
                    headerCenter.style.transform = `translateX(-50%) translateY(${(1 - revealProgress) * 20}px)`;
                    headerCenter.style.pointerEvents = revealProgress > 0.5 ? 'auto' : 'none';
                }
                if (headerRight) {
                    headerRight.style.opacity = revealProgress.toString();
                    headerRight.style.transform = `translateY(${(1 - revealProgress) * 20}px)`;
                    headerRight.style.pointerEvents = revealProgress > 0.5 ? 'auto' : 'none';
                }

                // Apply liquid glass ONLY when in footer AND menu is NOT open
                if (!menuOpen) {
                    header.style.background = `rgba(10, 10, 10, ${revealProgress * 0.25})`;
                    header.style.backdropFilter = `blur(${revealProgress * 12}px) saturate(${100 + revealProgress * 120}%) brightness(${1 + revealProgress * 0.1})`;
                    header.style.webkitBackdropFilter = `blur(${revealProgress * 12}px) saturate(${100 + revealProgress * 120}%) brightness(${1 + revealProgress * 0.1})`;
                }
            } else if (scrollY > hideThreshold) {
                // Hide completely logic
                const slideProgress = Math.min(1, (scrollY - hideThreshold) / (fullyHiddenAt - hideThreshold));
                if (headerCenter) {
                    headerCenter.style.opacity = (1 - slideProgress).toString();
                    headerCenter.style.transform = `translateX(-50%) translateY(-${slideProgress * 40}px)`;
                    headerCenter.style.pointerEvents = slideProgress >= 1 ? 'none' : 'auto';
                }
                if (headerRight) {
                    headerRight.style.opacity = (1 - slideProgress).toString();
                    headerRight.style.transform = `translateY(-${slideProgress * 40}px)`;
                    headerRight.style.pointerEvents = slideProgress >= 1 ? 'none' : 'auto';
                }
                header.style.background = 'transparent';
                header.style.backdropFilter = 'none';
                header.style.webkitBackdropFilter = 'none';
            } else {
                // Initial state
                if (headerCenter) {
                    headerCenter.style.opacity = '1';
                    headerCenter.style.transform = 'translateX(-50%) translateY(0)';
                    headerCenter.style.pointerEvents = 'auto';
                }
                if (headerRight) {
                    headerRight.style.opacity = '1';
                    headerRight.style.transform = 'translateY(0)';
                    headerRight.style.pointerEvents = 'auto';
                }
                header.style.background = 'transparent';
                header.style.backdropFilter = 'none';
                header.style.webkitBackdropFilter = 'none';
            }

            // Force remove liquid glass when menu is open (override any state)
            if (menuOpen) {
                header.style.background = 'transparent';
                header.style.backdropFilter = 'none';
                header.style.webkitBackdropFilter = 'none';
            }
        }

        ticking = false;
    }

    // Native listener removed because Lenis intercepts it. Handled above in lenis.on('scroll').

    /* 7. Hamburger Menu Logic */
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const fullscreenMenu = document.getElementById('fullscreen-menu');
    const menuLinks = document.querySelectorAll('.menu-link');
    // headerEl ya está declarado arriba en la sección 5

    if (hamburgerBtn && fullscreenMenu) {
        hamburgerBtn.addEventListener('click', () => {
            hamburgerBtn.classList.toggle('active');
            fullscreenMenu.classList.toggle('active');
            headerEl.classList.toggle('menu-open');
            document.body.classList.toggle('menu-open');

            // Pausar/Reanudar scroll
            if (document.body.classList.contains('menu-open')) {
                lenis.stop();
                header.style.background = 'transparent';
                header.style.backdropFilter = 'none';
                header.style.webkitBackdropFilter = 'none';
            } else {
                lenis.start();
            }

            // Force a scroll logic update to prevent "stuck" states
            if (typeof processScroll === 'function') processScroll();
        });

        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburgerBtn.classList.remove('active');
                fullscreenMenu.classList.remove('active');
                headerEl.classList.remove('menu-open');
                document.body.classList.remove('menu-open');
                lenis.start();
                if (typeof processScroll === 'function') processScroll();
            });
        });
    }

    /* 8. Video Modal Logic */
    const playBtn = document.getElementById('play-video-btn');
    const videoModal = document.getElementById('video-modal');
    const closeModal = document.querySelector('.close-modal');
    const youtubePlayer = document.getElementById('youtube-player');
    const videoUrl = "https://www.youtube.com/embed/9M9LwYI5Do8?autoplay=1";

    if (playBtn && videoModal) {
        playBtn.addEventListener('click', () => {
            document.body.classList.add('modal-open');
            videoModal.classList.add('show');
            youtubePlayer.src = videoUrl;
        });
        closeModal.addEventListener('click', closeVideoModal);
        videoModal.addEventListener('click', (e) => {
            if (e.target === videoModal) closeVideoModal();
        });

        // Detection for Cursor entering/leaving the Video Frame
        const videoWrap = document.querySelector('.video-wrapper');
        if (videoWrap) {
            videoWrap.addEventListener('mouseenter', () => {
                const cursor = document.getElementById('custom-cursor');
                if (cursor) cursor.style.opacity = '0';
            });
            videoWrap.addEventListener('mouseleave', () => {
                const cursor = document.getElementById('custom-cursor');
                if (cursor) cursor.style.opacity = '';
            });
        }
    }

    function closeVideoModal() {
        videoModal.classList.remove('show');
        document.body.classList.remove('modal-open');

        // Reset custom cursor if it got stuck in active/text state
        const cursor = document.getElementById('custom-cursor');
        if (cursor) {
            cursor.classList.remove('active');
            cursor.classList.remove('text-input-active');
            cursor.style.opacity = '';
        }

        setTimeout(() => { youtubePlayer.src = ""; }, 500);
    }

    /* 9. Animated Background Waves */
    const canvas = document.getElementById('hero-waves');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let time = 0;

        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        function drawWaves() {
            ctx.clearRect(0, 0, width, height);
            ctx.lineWidth = 1;
            const lines = 16;
            for (let i = 0; i < lines; i++) {
                ctx.beginPath();
                const alpha = Math.max(0.05, 0.7 - (i * 0.03));
                ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                for (let x = 0; x <= width; x += 15) {
                    const freq1 = 0.0015 + (i * 0.00002);
                    const freq2 = 0.0025 - (i * 0.00001);
                    const amp1 = 80 + (i * 12);
                    const amp2 = 60 + (i * 8);
                    const y1 = Math.sin(x * freq1 + time + i * 0.1) * amp1;
                    const y2 = Math.sin(x * freq2 - time * 0.7 + i * 0.05) * amp2;
                    const baseY = (height / 2) + (i - lines / 2) * 25;
                    const finalY = baseY + y1 + y2;
                    if (x === 0) ctx.moveTo(x, finalY);
                    else ctx.lineTo(x, finalY);
                }
                ctx.stroke();
            }
            time += 0.004;
            requestAnimationFrame(drawWaves);
        }
        drawWaves();
    }

    /* 9. Dynamic Headline Rotation (Premium Elegant Slide) */
    const dynamicWords = document.querySelectorAll('.dynamic-word.slide');
    if (dynamicWords.length > 0) {
        let currentWordIndex = 0;
        gsap.set(dynamicWords[0], { y: 0, opacity: 1 }); // Show first word immediately

        function rotateDynamicWords() {
            const currentWord = dynamicWords[currentWordIndex];
            currentWordIndex = (currentWordIndex + 1) % dynamicWords.length;
            const nextWord = dynamicWords[currentWordIndex];

            // 1. Current Word slides UP and fades out
            gsap.to(currentWord, {
                y: -30,
                opacity: 0,
                duration: 0.8,
                ease: "power2.inOut"
            });

            // 2. Next word slides UP from below and fades in
            gsap.fromTo(nextWord,
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, ease: "power2.inOut" }
            );
        }

        // Envolvemos el inicio en una función para llamarla cuando termine el preloader
        window.startHeadlineRotation = () => {
            // Empezar a girar después de 3 segundos exactos desde la carga visual
            setTimeout(() => {
                rotateDynamicWords();
                setInterval(rotateDynamicWords, 3000);
            }, 3000);
        };
    }

    /* 10. Newsletter Form Submission (Simplified Bridge) */
    const newsletterForms = document.querySelectorAll('.newsletter-form');

    if (newsletterForms.length > 0) {
        newsletterForms.forEach(form => {
            const newsletterEmail = form.querySelector('.newsletter-email');
            const honeypot = form.querySelector('.username_validation');
            const newsletterBtn = form.querySelector('.newsletter-btn');
            const newsletterMsg = form.parentNode.querySelector('.newsletter-msg');

            form.addEventListener('submit', async (e) => {
                e.preventDefault();

                const email = newsletterEmail.value.trim().toLowerCase();
                const userNameVal = honeypot ? honeypot.value : '';
                const originalBtnText = newsletterBtn.textContent;

                // Basic frontend validation
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    showMessage('Email inválido.', 'error');
                    return;
                }

                // UX State: "Enviando..."
                newsletterBtn.textContent = 'Enviando...';
                newsletterBtn.disabled = true;
                newsletterBtn.style.pointerEvents = 'none';
                if (newsletterMsg) newsletterMsg.style.display = 'none';

                try {
                    const turnstileResponse = form.querySelector('[name="cf-turnstile-response"]')?.value;

                    const response = await fetch('/api/subscribe', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            email: email,
                            username_validation: userNameVal,
                            turnstileToken: turnstileResponse
                        })
                    });

                    if (response.ok) {
                        // In-page success feedback
                        newsletterEmail.value = '';
                        newsletterEmail.disabled = true;
                        newsletterEmail.placeholder = 'REVISA TU BANDEJA DE ENTRADA';

                        // Descriptive Success Message
                        showMessage('¡YA CASI ESTÁS! REVISA TU CORREO PARA CONFIRMAR.', 'success');

                        newsletterBtn.innerHTML = '<span class="status-success">¡ENVIADO!</span>';
                        newsletterBtn.style.borderColor = 'currentColor';

                        return;
                    } else {
                        const result = await response.json();
                        throw new Error(result.error || 'ERROR DE CONEXIÓN.');
                    }

                } catch (err) {
                    console.error('Submission Error:', err);
                    showMessage(err.message || 'OCURRIÓ UN ERROR. INTÉNTALO DE NUEVO.', 'error');
                } finally {
                    if (window.location.pathname !== '/gracias.html') {
                        newsletterBtn.textContent = originalBtnText;
                        newsletterBtn.disabled = false;
                        newsletterBtn.style.pointerEvents = 'auto';
                        newsletterBtn.style.borderColor = 'currentColor';
                    }
                }
            });

            function showMessage(msg, type) {
                if (newsletterMsg) {
                    newsletterMsg.textContent = msg;
                    newsletterMsg.className = `newsletter-msg ${type}`;
                    newsletterMsg.style.display = 'block';
                    newsletterMsg.style.opacity = '1';
                }
            }
        });
    }

    // 9. WhatsApp Secure Trigger (Hide from Bots & Status Bar)
    const waTrigger = document.querySelector('.whatsapp-float');
    if (waTrigger) {
        waTrigger.addEventListener('click', () => {
            // Ultra Bot-Safety: Number is fragmented to avoid regex scraping
            const c = "57";
            const n = ["300", "000", "0000"].join('');
            const msg = encodeURIComponent("Hola, vengo de Vanguard Company. Me gustaría más información.");
            window.open(`https://wa.me/${c}${n}?text=${msg}`, '_blank', 'noopener,noreferrer');
        });
    }

    // 10. YouTube Video ESC Logic
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && videoModal && videoModal.classList.contains('show')) {
            // Re-using the local function already defined in DOMContentLoaded
            if (typeof closeVideoModal === 'function') {
                closeVideoModal();
            } else {
                // Failsafe closure
                videoModal.classList.remove('show');
                document.body.classList.remove('modal-open');
                const cursor = document.getElementById('custom-cursor');
                if (cursor) cursor.classList.remove('active');
                const player = document.getElementById('youtube-player');
                if (player) setTimeout(() => { player.src = ""; }, 500);
            }
        }
    });
});
