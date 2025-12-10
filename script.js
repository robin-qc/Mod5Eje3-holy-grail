// ==========================================================================
// NEXUS NAVBAR CLASS
// ==========================================================================
class NexusNav {
    constructor() {
        // Elementos principales
        this.navbar = document.querySelector('.navbar');
        this.hamburger = document.getElementById('hamburger');
        this.navMobile = document.getElementById('navMobile');
        this.overlay = document.getElementById('overlay');
        this.mobileClose = document.getElementById('mobileClose');
        this.searchToggle = document.getElementById('searchToggle');
        this.searchModal = document.getElementById('searchModal');
        this.searchClose = document.getElementById('searchClose');
        this.notificationsToggle = document.getElementById('notificationsToggle');
        this.notificationsMenu = document.getElementById('notificationsMenu');
        this.userToggle = document.getElementById('userToggle');
        this.userMenu = document.getElementById('userMenu');
        this.themeToggle = document.getElementById('themeToggle');
        this.themeToggleMobile = document.getElementById('themeToggleMobile');
        this.notificationBar = document.getElementById('notificationBar');
        this.notificationClose = document.getElementById('notificationClose');
        this.preloader = document.getElementById('preloader');
        this.skipLink = document.getElementById('skipLink');
        
        // Estado
        this.isMobileMenuOpen = false;
        this.isSearchOpen = false;
        this.isNotificationsOpen = false;
        this.isUserMenuOpen = false;
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.notifications = [];
        this.searchResults = [];
        
        // Inicialización
        this.init();
    }
    
    // ==========================================================================
    // INICIALIZACIÓN
    // ==========================================================================
    init() {
        // Configurar tema inicial
        this.setTheme(this.currentTheme);
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Configurar efectos de scroll
        this.setupScrollEffects();
        
        // Configurar dropdowns
        this.setupDropdowns();
        
        // Cargar datos
        this.loadNotifications();
        this.loadSearchData();
        
        // Inicializar componentes
        this.setupMobileMenu();
        this.setupSearch();
        this.setupNotifications();
        this.setupUserMenu();
        this.setupThemeToggle();
        
        // Ocultar preloader después de cargar
        this.hidePreloader();
        
        // Configurar skip link
        this.setupSkipLink();
    }
    
    // ==========================================================================
    // CONFIGURACIÓN DE EVENTOS
    // ==========================================================================
    setupEventListeners() {
        // Eventos de scroll
        window.addEventListener('scroll', () => this.handleScroll());
        
        // Eventos de clic en overlay
        this.overlay.addEventListener('click', () => this.closeAllMenus());
        
        // Eventos de teclado
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Eventos de redimensionamiento
        window.addEventListener('resize', () => this.handleResize());
    }
    
    setupScrollEffects() {
        // Efecto de navbar al hacer scroll
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            
            // Efecto de sombra
            if (currentScroll > 10) {
                this.navbar.classList.add('scrolled');
            } else {
                this.navbar.classList.remove('scrolled');
            }
            
            // Ocultar/mostrar navbar al hacer scroll
            if (currentScroll > lastScroll && currentScroll > 100) {
                // Scroll hacia abajo
                this.navbar.style.transform = 'translateY(-100%)';
            } else {
                // Scroll hacia arriba
                this.navbar.style.transform = 'translateY(0)';
            }
            
            lastScroll = currentScroll;
        });
    }
    
    // ==========================================================================
    // MENÚ MÓVIL
    // ==========================================================================
    setupMobileMenu() {
        // Abrir menú móvil
        this.hamburger.addEventListener('click', () => this.toggleMobileMenu());
        
        // Cerrar menú móvil
        this.mobileClose.addEventListener('click', () => this.toggleMobileMenu());
        
        // Cerrar menú al hacer clic en enlaces
        document.querySelectorAll('.mobile-link, .mobile-dropdown-item').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth < 992) {
                    this.toggleMobileMenu();
                }
            });
        });
        
        // Dropdowns móviles
        document.querySelectorAll('.mobile-dropdown-toggle').forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const dropdown = toggle.nextElementSibling;
                const isActive = dropdown.classList.contains('active');
                
                // Cerrar todos los dropdowns
                document.querySelectorAll('.mobile-dropdown-menu').forEach(d => {
                    d.classList.remove('active');
                    d.previousElementSibling.classList.remove('active');
                });
                
                // Abrir/cerrar este dropdown
                if (!isActive) {
                    dropdown.classList.add('active');
                    toggle.classList.add('active');
                }
            });
        });
        
        // Cerrar dropdowns al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.mobile-dropdown')) {
                document.querySelectorAll('.mobile-dropdown-menu').forEach(d => {
                    d.classList.remove('active');
                    d.previousElementSibling.classList.remove('active');
                });
            }
        });
    }
    
    toggleMobileMenu() {
        this.isMobileMenuOpen = !this.isMobileMenuOpen;
        
        this.hamburger.classList.toggle('active');
        this.navMobile.classList.toggle('active');
        this.overlay.classList.toggle('active');
        
        // Actualizar atributos ARIA
        this.hamburger.setAttribute('aria-expanded', this.isMobileMenuOpen);
        
        // Bloquear/desbloquear scroll del body
        document.body.style.overflow = this.isMobileMenuOpen ? 'hidden' : '';
    }
    
    // ==========================================================================
    // BÚSQUEDA
    // ==========================================================================
    setupSearch() {
        // Toggle búsqueda desktop
        this.searchToggle.addEventListener('click', () => this.toggleSearch());
        this.searchClose.addEventListener('click', () => this.toggleSearch());
        
        // Búsqueda móvil
        const mobileSearch = document.getElementById('mobileSearch');
        mobileSearch.addEventListener('input', (e) => {
            this.performSearch(e.target.value, 'mobile');
        });
        
        // Búsqueda global
        const globalSearch = document.getElementById('globalSearch');
        globalSearch.addEventListener('input', (e) => {
            this.performSearch(e.target.value, 'desktop');
        });
        
        // Sugerencias de búsqueda
        document.querySelectorAll('.suggestion-tag').forEach(tag => {
            tag.addEventListener('click', (e) => {
                const searchTerm = e.target.dataset.search;
                globalSearch.value = searchTerm;
                this.performSearch(searchTerm, 'desktop');
            });
        });
        
        // Cerrar búsqueda al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container') && 
                !e.target.closest('.search-modal')) {
                this.closeSearch();
            }
        });
    }
    
    toggleSearch() {
        this.isSearchOpen = !this.isSearchOpen;
        this.searchModal.classList.toggle('active');
        
        // Enfocar input si se abre
        if (this.isSearchOpen) {
            setTimeout(() => {
                document.getElementById('globalSearch').focus();
            }, 100);
        }
        
        // Cerrar otros menús
        this.closeNotifications();
        this.closeUserMenu();
    }
    
    closeSearch() {
        this.isSearchOpen = false;
        this.searchModal.classList.remove('active');
    }
    
    loadSearchData() {
        // Datos de ejemplo para búsqueda
        this.searchResults = [
            { title: 'Diseño Web Responsive', category: 'Servicios', url: '#' },
            { title: 'Desarrollo de Aplicaciones', category: 'Servicios', url: '#' },
            { title: 'Estrategias de Marketing Digital', category: 'Servicios', url: '#' },
            { title: 'Portafolio de Proyectos', category: 'Portafolio', url: '#' },
            { title: 'Casos de Éxito', category: 'Blog', url: '#' },
            { title: 'Contacto y Soporte', category: 'Contacto', url: '#' }
        ];
    }
    
    performSearch(query, type) {
        if (!query.trim()) {
            this.clearSearchResults(type);
            return;
        }
        
        const results = this.searchResults.filter(item =>
            item.title.toLowerCase().includes(query.toLowerCase()) ||
            item.category.toLowerCase().includes(query.toLowerCase())
        );
        
        this.displaySearchResults(results, type);
    }
    
    displaySearchResults(results, type) {
        const container = type === 'mobile' 
            ? document.getElementById('mobileSearchResults')
            : document.getElementById('searchResults');
        
        if (!container) return;
        
        if (results.length === 0) {
            container.innerHTML = `
                <div class="search-no-results">
                    <i class="fas fa-search"></i>
                    <p>No se encontraron resultados</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = results.map(result => `
            <a href="${result.url}" class="search-result-item">
                <div class="search-result-icon">
                    <i class="fas fa-${this.getSearchIcon(result.category)}"></i>
                </div>
                <div class="search-result-content">
                    <span class="search-result-title">${result.title}</span>
                    <span class="search-result-category">${result.category}</span>
                </div>
            </a>
        `).join('');
    }
    
    getSearchIcon(category) {
        const icons = {
            'Servicios': 'cogs',
            'Portafolio': 'briefcase',
            'Blog': 'blog',
            'Contacto': 'envelope'
        };
        return icons[category] || 'file-alt';
    }
    
    clearSearchResults(type) {
        const container = type === 'mobile'
            ? document.getElementById('mobileSearchResults')
            : document.getElementById('searchResults');
        
        if (container) {
            container.innerHTML = '';
        }
    }
    
    // ==========================================================================
    // NOTIFICACIONES
    // ==========================================================================
    setupNotifications() {
        // Toggle notificaciones
        this.notificationsToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleNotifications();
        });
        
        // Marcar todas como leídas
        document.getElementById('markAllRead').addEventListener('click', () => {
            this.markAllNotificationsAsRead();
        });
        
        // Cerrar al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.notifications-dropdown')) {
                this.closeNotifications();
            }
        });
        
        // Actualizar contador
        this.updateNotificationCount();
    }
    
    toggleNotifications() {
        this.isNotificationsOpen = !this.isNotificationsOpen;
        this.notificationsMenu.classList.toggle('active');
        
        // Cerrar otros menús
        this.closeSearch();
        this.closeUserMenu();
    }
    
    closeNotifications() {
        this.isNotificationsOpen = false;
        this.notificationsMenu.classList.remove('active');
    }
    
    loadNotifications() {
        // Notificaciones de ejemplo
        this.notifications = [
            {
                id: 1,
                title: 'Nuevo mensaje',
                message: 'Tienes un nuevo mensaje de Alex Johnson',
                time: 'Hace 5 minutos',
                icon: 'fas fa-envelope',
                read: false,
                type: 'message'
            },
            {
                id: 2,
                title: 'Proyecto actualizado',
                message: 'El diseño del dashboard ha sido aprobado',
                time: 'Hace 1 hora',
                icon: 'fas fa-check-circle',
                read: false,
                type: 'success'
            },
            {
                id: 3,
                title: 'Recordatorio',
                message: 'Reunión de equipo en 30 minutos',
                time: 'Hace 2 horas',
                icon: 'fas fa-calendar-alt',
                read: true,
                type: 'warning'
            },
            {
                id: 4,
                title: 'Nueva actualización',
                message: 'Versión 2.1 disponible para descargar',
                time: 'Ayer',
                icon: 'fas fa-download',
                read: true,
                type: 'info'
            }
        ];
        
        this.renderNotifications();
    }
    
    renderNotifications() {
        const container = document.querySelector('.notifications-list');
        if (!container) return;
        
        container.innerHTML = this.notifications.map(notification => `
            <div class="notification-item ${notification.read ? '' : 'unread'}" 
                 data-id="${notification.id}">
                <div class="notification-icon">
                    <i class="${notification.icon}"></i>
                </div>
                <div class="notification-content">
                    <span class="notification-title">${notification.title}</span>
                    <span class="notification-message">${notification.message}</span>
                    <span class="notification-time">${notification.time}</span>
                </div>
            </div>
        `).join('');
        
        // Agregar event listeners
        container.querySelectorAll('.notification-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const id = parseInt(item.dataset.id);
                this.markNotificationAsRead(id);
                
                // Aquí podrías redirigir a la notificación
                this.showToast('Notificación marcada como leída', 'success');
            });
        });
    }
    
    markNotificationAsRead(id) {
        const notification = this.notifications.find(n => n.id === id);
        if (notification && !notification.read) {
            notification.read = true;
            this.updateNotificationCount();
            this.renderNotifications();
        }
    }
    
    markAllNotificationsAsRead() {
        this.notifications.forEach(notification => {
            notification.read = true;
        });
        this.updateNotificationCount();
        this.renderNotifications();
        this.showToast('Todas las notificaciones marcadas como leídas', 'success');
    }
    
    updateNotificationCount() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        this.notificationsToggle.setAttribute('data-count', unreadCount);
    }
    
    // ==========================================================================
    // MENÚ DE USUARIO
    // ==========================================================================
    setupUserMenu() {
        // Toggle menú de usuario
        this.userToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleUserMenu();
        });
        
        // Cerrar al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-dropdown')) {
                this.closeUserMenu();
            }
        });
    }
    
    toggleUserMenu() {
        this.isUserMenuOpen = !this.isUserMenuOpen;
        this.userMenu.classList.toggle('active');
        this.userToggle.setAttribute('aria-expanded', this.isUserMenuOpen);
        
        // Cerrar otros menús
        this.closeSearch();
        this.closeNotifications();
    }
    
    closeUserMenu() {
        this.isUserMenuOpen = false;
        this.userMenu.classList.remove('active');
        this.userToggle.setAttribute('aria-expanded', 'false');
    }
    
    // ==========================================================================
    // TEMA CLARO/OSCURO
    // ==========================================================================
    setupThemeToggle() {
        // Desktop
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Mobile
        if (this.themeToggleMobile) {
            this.themeToggleMobile.addEventListener('click', () => this.toggleTheme());
        }
    }
    
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
        this.showToast(`Modo ${newTheme === 'dark' ? 'oscuro' : 'claro'} activado`, 'success');
    }
    
    setTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        // Actualizar iconos
        this.updateThemeIcons();
    }
    
    updateThemeIcons() {
        const themeText = this.currentTheme === 'dark' ? 'claro' : 'oscuro';
        
        // Actualizar texto en mobile
        if (this.themeToggleMobile) {
            this.themeToggleMobile.querySelector('span').textContent = `Modo ${themeText}`;
        }
    }
    
    // ==========================================================================
    // DROPDOWNS DESKTOP
    // ==========================================================================
    setupDropdowns() {
        // Dropdowns de navegación
        document.querySelectorAll('.dropdown').forEach(dropdown => {
            const toggle = dropdown.querySelector('.dropdown-toggle');
            const menu = dropdown.querySelector('.dropdown-menu');
            
            // Eventos de hover
            dropdown.addEventListener('mouseenter', () => {
                this.openDropdown(dropdown);
            });
            
            dropdown.addEventListener('mouseleave', (e) => {
                // Solo cerrar si el mouse no está sobre el dropdown
                if (!dropdown.contains(e.relatedTarget)) {
                    this.closeDropdown(dropdown);
                }
            });
            
            // Eventos de teclado
            toggle.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleDropdown(dropdown);
                } else if (e.key === 'Escape') {
                    this.closeDropdown(dropdown);
                }
            });
        });
        
        // Cerrar todos los dropdowns al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown')) {
                document.querySelectorAll('.dropdown').forEach(dropdown => {
                    this.closeDropdown(dropdown);
                });
            }
        });
    }
    
    openDropdown(dropdown) {
        const menu = dropdown.querySelector('.dropdown-menu');
        const toggle = dropdown.querySelector('.dropdown-toggle');
        
        // Cerrar otros dropdowns
        document.querySelectorAll('.dropdown').forEach(d => {
            if (d !== dropdown) {
                this.closeDropdown(d);
            }
        });
        
        // Abrir este dropdown
        menu.style.opacity = '1';
        menu.style.visibility = 'visible';
        menu.style.transform = 'translateX(-50%) translateY(0)';
        toggle.setAttribute('aria-expanded', 'true');
    }
    
    closeDropdown(dropdown) {
        const menu = dropdown.querySelector('.dropdown-menu');
        const toggle = dropdown.querySelector('.dropdown-toggle');
        
        menu.style.opacity = '0';
        menu.style.visibility = 'hidden';
        menu.style.transform = 'translateX(-50%) translateY(10px)';
        toggle.setAttribute('aria-expanded', 'false');
    }
    
    toggleDropdown(dropdown) {
        const menu = dropdown.querySelector('.dropdown-menu');
        const isOpen = menu.style.visibility === 'visible';
        
        if (isOpen) {
            this.closeDropdown(dropdown);
        } else {
            this.openDropdown(dropdown);
        }
    }
    
    // ==========================================================================
    // NOTIFICATION BAR
    // ==========================================================================
    setupNotificationBar() {
        if (!this.notificationBar) return;
        
        this.notificationClose.addEventListener('click', () => {
            this.notificationBar.style.display = 'none';
            localStorage.setItem('notificationClosed', 'true');
        });
        
        // Mostrar solo si no se ha cerrado antes
        const notificationClosed = localStorage.getItem('notificationClosed');
        if (notificationClosed === 'true') {
            this.notificationBar.style.display = 'none';
        }
    }
    
    // ==========================================================================
    // PRELOADER
    // ==========================================================================
    hidePreloader() {
        setTimeout(() => {
            this.preloader.classList.add('loaded');
            
            // Remover del DOM después de la animación
            setTimeout(() => {
                this.preloader.remove();
            }, 500);
        }, 1000);
    }
    
    // ==========================================================================
    // SKIP LINK
    // ==========================================================================
    setupSkipLink() {
        this.skipLink.addEventListener('click', (e) => {
            e.preventDefault();
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                mainContent.tabIndex = -1;
                mainContent.focus();
                setTimeout(() => {
                    mainContent.removeAttribute('tabindex');
                }, 1000);
            }
        });
    }
    
    // ==========================================================================
    // TOAST NOTIFICATIONS
    // ==========================================================================
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-title">${this.getToastTitle(type)}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" aria-label="Cerrar notificación">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(toast);
        
        // Evento para cerrar
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            this.removeToast(toast);
        });
        
        // Auto-remover después de 5 segundos
        setTimeout(() => {
            this.removeToast(toast);
        }, 5000);
    }
    
    getToastIcon(type) {
        const icons = {
            'success': 'check-circle',
            'warning': 'exclamation-triangle',
            'error': 'times-circle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
    
    getToastTitle(type) {
        const titles = {
            'success': 'Éxito',
            'warning': 'Advertencia',
            'error': 'Error',
            'info': 'Información'
        };
        return titles[type] || 'Notificación';
    }
    
    removeToast(toast) {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }
    
    // ==========================================================================
    // MANEJO DE TECLADO
    // ==========================================================================
    handleKeyboard(e) {
        // Cerrar menús con Escape
        if (e.key === 'Escape') {
            this.closeAllMenus();
        }
        
        // Navegación con teclado en dropdowns
        if (e.key === 'Tab' && this.isUserMenuOpen) {
            this.handleDropdownKeyboard(e);
        }
    }
    
    closeAllMenus() {
        this.closeSearch();
        this.closeNotifications();
        this.closeUserMenu();
        
        if (this.isMobileMenuOpen) {
            this.toggleMobileMenu();
        }
    }
    
    handleDropdownKeyboard(e) {
        // Implementar navegación por teclado en dropdowns
        const focusableElements = this.userMenu.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    }
    
    // ==========================================================================
    // MANEJO DE SCROLL
    // ==========================================================================
    handleScroll() {
        // Ya manejado en setupScrollEffects()
    }
    
    // ==========================================================================
    // MANEJO DE RESIZE
    // ==========================================================================
    handleResize() {
        // Cerrar menú móvil al cambiar a desktop
        if (window.innerWidth >= 992 && this.isMobileMenuOpen) {
            this.toggleMobileMenu();
        }
        
        // Ajustar posición de dropdowns si es necesario
        this.adjustDropdownPositions();
    }
    
    adjustDropdownPositions() {
        // Ajustar posición de dropdowns si están cerca del borde
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            const rect = menu.getBoundingClientRect();
            if (rect.right > window.innerWidth) {
                menu.style.left = 'auto';
                menu.style.right = '0';
                menu.style.transform = 'translateX(0) translateY(0)';
            }
        });
    }
    
    // ==========================================================================
    // NAVEGACIÓN ACTIVA
    // ==========================================================================
    setupActiveNavigation() {
        // Actualizar enlace activo basado en scroll
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link[data-page]');
        
        window.addEventListener('scroll', () => {
            let current = '';
            const scrollPosition = window.scrollY + 100;
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    current = section.getAttribute('id');
                }
            });
            
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('data-page') === current) {
                    link.classList.add('active');
                }
            });
        });
    }
}

// ==========================================================================
// INICIALIZACIÓN
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const nexusNav = new NexusNav();
    
    // Inicializar navegación activa
    nexusNav.setupActiveNavigation();
    
    // Configurar tabs de código
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remover activo de todos
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            // Activar este
            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
    
    // Configurar smooth scroll para enlaces internos
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Mostrar toast de bienvenida
    setTimeout(() => {
        nexusNav.showToast('¡Bienvenido a NexusNav! Explora todas las funcionalidades.', 'info');
    }, 1500);
});

// ==========================================================================
// POLYFILLS PARA NAVEGADORES ANTIGUOS
// ==========================================================================
// Polyfill para focus-visible
if (!CSS.supports('selector(:focus-visible)')) {
    document.addEventListener('focus', (e) => {
        if (e.target.matches('button, a, input, select, textarea')) {
            e.target.classList.add('focus-visible-polyfill');
        }
    }, true);
    
    document.addEventListener('blur', (e) => {
        if (e.target.matches('button, a, input, select, textarea')) {
            e.target.classList.remove('focus-visible-polyfill');
        }
    }, true);
}

// Polyfill para backdrop-filter
if (!CSS.supports('backdrop-filter', 'blur(10px)')) {
    document.querySelectorAll('.navbar, .search-modal, .notifications-menu, .user-menu').forEach(el => {
        el.style.backgroundColor = 'var(--light)';
    });
    
    document.documentElement.setAttribute('data-backdrop-filter', 'unsupported');
}