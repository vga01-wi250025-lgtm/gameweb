const canvas = document.getElementById('bg-canvas');
        const context = canvas?.getContext('2d');
        const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
        const particles = [];
        let animationFrame = 0;
        let canvasScale = 1;

        function resizeCanvas() {
            if (!canvas || !context) return;
            canvasScale = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(window.innerWidth * canvasScale);
            canvas.height = Math.round(window.innerHeight * canvasScale);
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;
            context.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
        }

        function drawParticles(animate) {
            if (!canvas || !context) return;
            context.clearRect(0, 0, window.innerWidth, window.innerHeight);
            context.fillStyle = 'rgba(0, 242, 254, 0.4)';

            particles.forEach((particle) => {
                if (animate) {
                    particle.x = (particle.x + particle.vx + window.innerWidth) % window.innerWidth;
                    particle.y = (particle.y + particle.vy + window.innerHeight) % window.innerHeight;
                }
                context.beginPath();
                context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                context.fill();
            });

            if (animate) animationFrame = window.requestAnimationFrame(() => drawParticles(true));
        }

        function initializeCanvas() {
            if (!canvas || !context) return;
            window.cancelAnimationFrame(animationFrame);
            resizeCanvas();
            if (particles.length === 0) {
                const particleCount = window.innerWidth < 600 ? 22 : 40;
                for (let index = 0; index < particleCount; index += 1) {
                    particles.push({
                        x: Math.random() * window.innerWidth,
                        y: Math.random() * window.innerHeight,
                        radius: Math.random() * 1.5 + 0.5,
                        vx: (Math.random() - 0.5) * 0.5,
                        vy: (Math.random() - 0.5) * 0.5
                    });
                }
            }
            drawParticles(!motionPreference.matches);
        }

        window.addEventListener('resize', initializeCanvas, { passive: true });
        motionPreference.addEventListener?.('change', initializeCanvas);
        initializeCanvas();

        const menuToggle = document.getElementById('menuToggle');
        const navLinks = document.getElementById('navLinks');

        function closeMenu() {
            navLinks.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'メニューを開く');
        }

        menuToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            menuToggle.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
        });

        navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

        const tabs = Array.from(document.querySelectorAll('[data-role-tab]'));
        const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

        function selectRoleTab(tab) {
            tabs.forEach((item) => {
                const selected = item === tab;
                item.classList.toggle('active', selected);
                item.setAttribute('aria-selected', String(selected));
                item.tabIndex = selected ? 0 : -1;
            });
            panels.forEach((panel) => {
                const selected = panel.id === tab.getAttribute('aria-controls');
                panel.classList.toggle('active', selected);
                panel.hidden = !selected;
            });
        }

        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => selectRoleTab(tab));
            tab.addEventListener('keydown', (event) => {
                let nextIndex = index;
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
                else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = tabs.length - 1;
                else return;

                event.preventDefault();
                selectRoleTab(tabs[nextIndex]);
                tabs[nextIndex].focus();
            });
        });

        const modalOverlay = document.getElementById('modalOverlay');
        const modal = modalOverlay.querySelector('.modal');
        const entryForm = document.getElementById('entryForm');
        const formStatus = document.getElementById('formStatus');
        let modalTrigger = null;
        let closeTimer = 0;

        function openModal(event) {
            event.preventDefault();
            window.clearTimeout(closeTimer);
            modalTrigger = event.currentTarget;
            modalOverlay.hidden = false;
            modalOverlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            window.requestAnimationFrame(() => {
                modalOverlay.classList.add('open');
                modal.querySelector('input').focus();
            });
        }

        function closeModal() {
            if (modalOverlay.hidden) return;
            modalOverlay.classList.remove('open');
            modalOverlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            closeTimer = window.setTimeout(() => {
                modalOverlay.hidden = true;
                modalTrigger?.focus();
            }, 300);
        }

        document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
            trigger.addEventListener('click', openModal);
        });
        modalOverlay.querySelector('[data-close-modal]').addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', (event) => {
            if (event.target === modalOverlay) closeModal();
        });

        const photoViewer = document.getElementById('photoViewer');
        const photoViewerImage = document.getElementById('photoViewerImage');
        const photoViewerCaption = document.getElementById('photoViewerCaption');
        let photoViewerTrigger = null;

        document.querySelectorAll('.photo-open-button').forEach((button) => {
            button.addEventListener('click', () => {
                const image = button.querySelector('img');
                const caption = button.closest('figure').querySelector('figcaption');
                photoViewerTrigger = button;
                photoViewerImage.src = image.src;
                photoViewerImage.alt = image.alt;
                photoViewerCaption.textContent = caption.textContent;
                photoViewer.showModal();
            });
        });

        photoViewer.querySelector('.photo-viewer-close').addEventListener('click', () => photoViewer.close());
        photoViewer.addEventListener('click', (event) => {
            if (event.target === photoViewer) photoViewer.close();
        });
        photoViewer.addEventListener('close', () => photoViewerTrigger?.focus());

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeMenu();
                closeModal();
                if (photoViewer.open) photoViewer.close();
            }
            if (event.key !== 'Tab' || modalOverlay.hidden) return;

            const focusable = Array.from(modal.querySelectorAll('button, input, select, textarea'))
                .filter((element) => !element.disabled);
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });

        entryForm.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!entryForm.reportValidity()) return;

            formStatus.textContent = '入力内容を確認しました。これはデモフォームのため、応募情報は送信・保存されていません。';
        });

        const gameCanvas = document.getElementById('gameCanvas');
        const gameContext = gameCanvas?.getContext('2d');
        const gameScore = document.getElementById('gameScore');

        if (gameCanvas && gameContext && gameScore) {
            const gameMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
            const keys = new Set();
            const stars = Array.from({ length: 70 }, () => ({
                x: Math.random(),
                y: Math.random(),
                speed: 18 + Math.random() * 45,
                radius: 0.5 + Math.random() * 1.4
            }));
            const enemies = Array.from({ length: 5 }, () => ({
                x: Math.random(),
                y: Math.random(),
                speed: 35 + Math.random() * 50,
                size: 8 + Math.random() * 5,
                phase: Math.random() * Math.PI * 2
            }));
            const bullets = [];
            const player = { x: 0, y: 0, targetX: 0, targetY: 0 };
            let gameWidth = 0;
            let gameHeight = 0;
            let gameScale = 1;
            let gameFrameId = 0;
            let previousTime = 0;
            let shootingTime = 0;
            let score = 0;
            let gameVisible = true;

            function resizeGame() {
                const bounds = gameCanvas.getBoundingClientRect();
                if (!bounds.width || !bounds.height) return;
                gameWidth = bounds.width;
                gameHeight = bounds.height;
                gameScale = Math.min(window.devicePixelRatio || 1, 2);
                gameCanvas.width = Math.round(gameWidth * gameScale);
                gameCanvas.height = Math.round(gameHeight * gameScale);
                gameContext.setTransform(gameScale, 0, 0, gameScale, 0, 0);
                if (!player.x) {
                    player.x = gameWidth / 2;
                    player.targetX = player.x;
                } else {
                    player.x = Math.min(player.x, gameWidth - 18);
                    player.targetX = Math.min(player.targetX, gameWidth - 18);
                }
                if (!player.y) {
                    player.y = gameHeight * 0.8;
                    player.targetY = player.y;
                } else {
                    player.y = Math.min(player.y, gameHeight - 18);
                    player.targetY = Math.min(player.targetY, gameHeight - 18);
                }
                renderGame();
            }

            function renderGame() {
                if (!gameWidth || !gameHeight) return;
                const background = gameContext.createLinearGradient(0, 0, 0, gameHeight);
                background.addColorStop(0, '#101a38');
                background.addColorStop(1, '#080b17');
                gameContext.fillStyle = background;
                gameContext.fillRect(0, 0, gameWidth, gameHeight);

                gameContext.strokeStyle = 'rgba(0, 242, 254, 0.07)';
                gameContext.lineWidth = 1;
                for (let x = 0; x < gameWidth; x += 48) {
                    gameContext.beginPath();
                    gameContext.moveTo(x, 0);
                    gameContext.lineTo(x, gameHeight);
                    gameContext.stroke();
                }

                stars.forEach((star) => {
                    gameContext.fillStyle = `rgba(190, 235, 255, ${0.35 + star.radius / 3})`;
                    gameContext.beginPath();
                    gameContext.arc(star.x * gameWidth, star.y * gameHeight, star.radius, 0, Math.PI * 2);
                    gameContext.fill();
                });

                enemies.forEach((enemy) => {
                    const x = enemy.x * gameWidth;
                    gameContext.save();
                    gameContext.translate(x, enemy.y * gameHeight);
                    gameContext.rotate(enemy.phase);
                    gameContext.fillStyle = '#9b51e5';
                    gameContext.shadowColor = '#9b51e5';
                    gameContext.shadowBlur = 14;
                    gameContext.beginPath();
                    gameContext.moveTo(0, -enemy.size);
                    gameContext.lineTo(enemy.size, 0);
                    gameContext.lineTo(0, enemy.size);
                    gameContext.lineTo(-enemy.size, 0);
                    gameContext.closePath();
                    gameContext.fill();
                    gameContext.restore();
                });

                gameContext.fillStyle = '#00f2fe';
                gameContext.shadowColor = '#00f2fe';
                gameContext.shadowBlur = 12;
                bullets.forEach((bullet) => {
                    gameContext.fillRect(bullet.x - 2, bullet.y - 9, 4, 12);
                });
                gameContext.shadowBlur = 0;

                gameContext.save();
                gameContext.translate(player.x, player.y);
                gameContext.fillStyle = '#00f2fe';
                gameContext.shadowColor = '#00f2fe';
                gameContext.shadowBlur = 18;
                gameContext.beginPath();
                gameContext.moveTo(0, -17);
                gameContext.lineTo(13, 13);
                gameContext.lineTo(0, 8);
                gameContext.lineTo(-13, 13);
                gameContext.closePath();
                gameContext.fill();
                gameContext.fillStyle = '#ffffff';
                gameContext.fillRect(-2, 4, 4, 5);
                gameContext.restore();
                gameContext.shadowBlur = 0;
            }

            function updateGame(delta) {
                const horizontal = Number(keys.has('ArrowRight') || keys.has('d') || keys.has('D'))
                    - Number(keys.has('ArrowLeft') || keys.has('a') || keys.has('A'));
                const vertical = Number(keys.has('ArrowDown') || keys.has('s') || keys.has('S'))
                    - Number(keys.has('ArrowUp') || keys.has('w') || keys.has('W'));

                if (horizontal || vertical) {
                    player.targetX += horizontal * 340 * delta;
                    player.targetY += vertical * 300 * delta;
                }
                player.targetX = Math.max(16, Math.min(gameWidth - 16, player.targetX));
                player.targetY = Math.max(20, Math.min(gameHeight - 18, player.targetY));
                player.x += (player.targetX - player.x) * Math.min(1, delta * 12);
                player.y += (player.targetY - player.y) * Math.min(1, delta * 12);

                stars.forEach((star) => {
                    star.y += (star.speed * delta) / gameHeight;
                    if (star.y > 1) {
                        star.y = 0;
                        star.x = Math.random();
                    }
                });

                enemies.forEach((enemy) => {
                    enemy.y += (enemy.speed * delta) / gameHeight;
                    enemy.phase += delta * 1.5;
                    if (enemy.y > 1.08) {
                        enemy.y = -0.05;
                        enemy.x = Math.random();
                    }
                });

                shootingTime += delta;
                if (shootingTime >= 0.42) {
                    bullets.push({ x: player.x, y: player.y - 16 });
                    shootingTime = 0;
                }
                bullets.forEach((bullet) => {
                    bullet.y -= 420 * delta;
                    enemies.forEach((enemy) => {
                        const enemyX = enemy.x * gameWidth;
                        const enemyY = enemy.y * gameHeight;
                        if (bullet.y < -10 || Math.hypot(bullet.x - enemyX, bullet.y - enemyY) > enemy.size + 5) return;
                        bullet.y = -20;
                        enemy.y = -0.06;
                        enemy.x = Math.random();
                        score += 100;
                        gameScore.textContent = String(score).padStart(4, '0');
                    });
                });
                while (bullets.length && bullets[0].y < -20) bullets.shift();
            }

            function runGame(timestamp) {
                gameFrameId = 0;
                if (!gameVisible || gameMotionPreference.matches || document.hidden) return;
                const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.04) : 0;
                previousTime = timestamp;
                updateGame(delta);
                renderGame();
                gameFrameId = window.requestAnimationFrame(runGame);
            }

            function startGame() {
                if (!gameFrameId && gameVisible && !gameMotionPreference.matches && !document.hidden) {
                    previousTime = 0;
                    gameFrameId = window.requestAnimationFrame(runGame);
                }
            }

            function stopGame() {
                window.cancelAnimationFrame(gameFrameId);
                gameFrameId = 0;
                previousTime = 0;
            }

            function movePlayerToPointer(event) {
                const bounds = gameCanvas.getBoundingClientRect();
                player.targetX = event.clientX - bounds.left;
                player.targetY = event.clientY - bounds.top;
                if (gameMotionPreference.matches) {
                    player.x = player.targetX;
                    player.y = player.targetY;
                    renderGame();
                }
            }

            gameCanvas.addEventListener('pointerdown', (event) => {
                gameCanvas.focus();
                movePlayerToPointer(event);
            });
            gameCanvas.addEventListener('pointermove', movePlayerToPointer);
            gameCanvas.addEventListener('keydown', (event) => {
                if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(event.key)) return;
                event.preventDefault();
                keys.add(event.key);
                if (gameMotionPreference.matches) {
                    updateGame(0.06);
                    renderGame();
                }
            });
            gameCanvas.addEventListener('keyup', (event) => keys.delete(event.key));
            gameCanvas.addEventListener('blur', () => keys.clear());
            window.addEventListener('resize', resizeGame, { passive: true });
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) stopGame();
                else startGame();
            });
            gameMotionPreference.addEventListener?.('change', () => {
                if (gameMotionPreference.matches) {
                    stopGame();
                    renderGame();
                } else {
                    startGame();
                }
            });

            if ('IntersectionObserver' in window) {
                const gameObserver = new IntersectionObserver(([entry]) => {
                    gameVisible = entry.isIntersecting;
                    if (gameVisible) startGame();
                    else stopGame();
                });
                gameObserver.observe(gameCanvas);
            }
            resizeGame();
            startGame();
        }