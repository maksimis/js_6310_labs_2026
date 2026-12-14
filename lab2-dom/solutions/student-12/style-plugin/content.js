'use strict';

(() => {
    const STORAGE_KEY = 'kai-green-theme-enabled';
    const STYLE_ID = 'kai-green-theme-style';
    const BUTTON_ID = 'kai-green-theme-toggle';
    const THEME_CLASS = 'kai-green-theme';

    const themeCss = `
        body.${THEME_CLASS} {
            --kai-green-forest: #2e7d32;
            --kai-green-leaf: #a5d6a7;
            --kai-green-mist: #e8f5e9;
            --kai-green-paper: #f7fbf6;
            --kai-green-ink: #183923;
            background: var(--kai-green-mist) !important;
            color: var(--kai-green-ink) !important;
        }

        body.${THEME_CLASS} #page_wrapper,
        body.${THEME_CLASS} main,
        body.${THEME_CLASS} .page_holder {
            background-color: var(--kai-green-mist) !important;
            color: var(--kai-green-ink) !important;
        }

        body.${THEME_CLASS} header,
        body.${THEME_CLASS} #navigation,
        body.${THEME_CLASS} .main_menu {
            background: linear-gradient(110deg, #1b5e20, var(--kai-green-forest)) !important;
            border-color: #1b5e20 !important;
            color: #fff !important;
        }

        body.${THEME_CLASS} header a,
        body.${THEME_CLASS} #navigation a,
        body.${THEME_CLASS} .main_menu a {
            color: #f1fff2 !important;
        }

        body.${THEME_CLASS} h1,
        body.${THEME_CLASS} h2,
        body.${THEME_CLASS} h3,
        body.${THEME_CLASS} .section h1 {
            color: #1b5e20 !important;
            border-bottom: 2px solid var(--kai-green-leaf) !important;
            padding-bottom: 0.35em !important;
        }

        body.${THEME_CLASS} a:not(header a):not(#navigation a):not(.main_menu a) {
            color: #2e7d32 !important;
            text-decoration-color: #81c784 !important;
        }

        body.${THEME_CLASS} .news_box,
        body.${THEME_CLASS} .main_slider_holder,
        body.${THEME_CLASS} .portlet-boundary,
        body.${THEME_CLASS} .kai-green-surface {
            background-color: var(--kai-green-paper) !important;
            border: 1px solid #c8e6c9 !important;
            border-radius: 12px !important;
            box-shadow: 0 5px 18px rgba(46, 125, 50, 0.10) !important;
        }

        body.${THEME_CLASS} .news_box .box_items .item,
        body.${THEME_CLASS} .main_slider_holder .desc {
            background-color: #f1f8f1 !important;
            border-left: 4px solid #66bb6a !important;
        }

        body.${THEME_CLASS} .news_box .section,
        body.${THEME_CLASS} .main_slider_holder .text_holder {
            color: var(--kai-green-ink) !important;
            padding: 12px !important;
        }

        body.${THEME_CLASS} button,
        body.${THEME_CLASS} .kai-btn,
        body.${THEME_CLASS} .kai-btn-block {
            background-color: var(--kai-green-forest) !important;
            border: 1px solid #1b5e20 !important;
            border-radius: 6px !important;
            color: #fff !important;
        }

        body.${THEME_CLASS} footer,
        body.${THEME_CLASS} .footer {
            background-color: #1b5e20 !important;
            border-top: 4px solid #81c784 !important;
            color: #f1fff2 !important;
        }

        body.${THEME_CLASS} img {
            border-radius: 8px;
        }

        #${BUTTON_ID} {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            min-height: 36px;
            margin: 4px 0 4px 10px;
            padding: 7px 12px;
            border: 1px solid #1b5e20;
            border-radius: 7px;
            background: #2e7d32;
            color: #fff;
            font: 600 13px/1.2 Arial, sans-serif;
            cursor: pointer;
            box-shadow: 0 2px 6px rgba(27, 94, 32, 0.2);
            transition: background-color 150ms ease, transform 150ms ease;
        }

        #${BUTTON_ID}:hover {
            background: #1b5e20;
            transform: translateY(-1px);
        }

        #${BUTTON_ID}:focus-visible {
            outline: 3px solid #a5d6a7;
            outline-offset: 2px;
        }
    `;

    function installThemeStyles() {
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = themeCss;
        (document.head || document.documentElement).appendChild(style);
    }

    function isThemeEnabled() {
        return localStorage.getItem(STORAGE_KEY) === 'true';
    }

    function markThemeSurfaces() {
        document.querySelectorAll(
            '.news_box .section, .main_slider_holder .desc, .portlet-boundary'
        ).forEach((element) => element.classList.add('kai-green-surface'));
    }

    function updatePageTheme() {
        const enabled = isThemeEnabled();
        document.body.classList.toggle(THEME_CLASS, enabled);
        markThemeSurfaces();
        updateButtonLabel();
    }

    function updateButtonLabel() {
        const button = document.getElementById(BUTTON_ID);
        if (!button) return;

        const enabled = isThemeEnabled();
        button.textContent = enabled ? '🌿 Green it: включена' : '🌿 Green it: выключена';
        button.setAttribute('aria-pressed', String(enabled));
        button.title = enabled ? 'Выключить зелёную тему' : 'Включить зелёную тему';
    }

    function findButtonContainer() {
        const pageWrapper = document.getElementById('page_wrapper');
        const header = document.querySelector('#page_wrapper > header, header');
        if (!header) return pageWrapper || document.body;

        const headerAreas = header.querySelectorAll(
            '.box_links, .login_links, .header-right, .header_right'
        );
        const populatedArea = Array.from(headerAreas).find((area) => area.children.length > 0);
        if (populatedArea && populatedArea.parentElement) {
            return populatedArea;
        }

        return header;
    }

    function createToggleButton() {
        if (document.getElementById(BUTTON_ID)) return;

        const container = findButtonContainer();
        if (!container) return;

        const button = document.createElement('button');
        button.id = BUTTON_ID;
        button.type = 'button';
        button.addEventListener('click', () => {
            localStorage.setItem(STORAGE_KEY, String(!isThemeEnabled()));
            updatePageTheme();
        });

        container.appendChild(button);
        updateButtonLabel();
    }

    function initialize() {
        if (!document.body) return;

        installThemeStyles();
        updatePageTheme();
        createToggleButton();
    }

    function start() {
        initialize();

        const observer = new MutationObserver(() => {
            if (!document.getElementById(BUTTON_ID)) createToggleButton();
            if (document.body && isThemeEnabled() && !document.body.classList.contains(THEME_CLASS)) {
                updatePageTheme();
            } else if (document.body && document.body.classList.contains(THEME_CLASS)) {
                markThemeSurfaces();
            }
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });

        window.addEventListener('pageshow', initialize);
        window.addEventListener('popstate', initialize);
        window.addEventListener('hashchange', initialize);
        window.addEventListener('storage', (event) => {
            if (event.key === STORAGE_KEY) updatePageTheme();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
