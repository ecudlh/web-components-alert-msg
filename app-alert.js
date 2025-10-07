class AppAlert extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._onClose = this._onClose.bind(this);
    }

    connectedCallback() {
        this.render();
    }

    static get observedAttributes() {
        return ['type', 'message', 'open'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) this.render();
    }

    render() {
        const { shadowRoot } = this;
        shadowRoot.innerHTML = '';
        shadowRoot.appendChild(this.htmlToElement().content);

        const alertDiv = shadowRoot.querySelector('.alert');
        if (alertDiv && this.hasAttribute('open')) {
            alertDiv.classList.remove('hidden');
        }

        // Evento cierre
        const btn = shadowRoot.querySelector('.close');
        if (btn) {
            btn.removeEventListener('click', this._onClose);
            btn.addEventListener('click', this._onClose);
        }
    }

    disconnectedCallback() {
        const btn = this.shadowRoot.querySelector('.close');
        if (btn) btn.removeEventListener('click', this._onClose);
    }

    htmlToElement() {
        const message = this.getAttribute('message') || 'Alerta sin mensaje';
        const type = this.getAttribute('type') || 'info';
        const isOpen = this.hasAttribute('open');

        const html = `
            <style>
                .alert {
                    display: ${isOpen ? 'flex' : 'none'};
                    align-items: center;
                    justify-content: space-between;
                    padding: 10px;
                    border-radius: 4px;
                    margin-bottom: 16px;
                    gap: 8px;
                    transition: opacity .2s ease, transform .2s ease;
                }

                .alert.hidden { opacity:0; transform: translateY(-6px); pointer-events:none; }
                .success { background: #e6f7ed; border:1px solid #b7eb8f; color:#135200; }
                .info { background: #e6f4ff; border:1px solid #91d5ff; color:#003a8c; }
                .warning { background: #fffbe6; border:1px solid #ffe58f; color:#614700; }
                .error { background: #fff2f0; border:1px solid #ffccc7; color:#a8071a; }


                .icon { width:20px; height:20px; flex:0 0 20px; }
                .message { 
                    flex:1; 
                    font-family: Arial;
                }
                .close {
                    border:none;
                    background:transparent;
                    font-size:16px;
                    cursor:pointer;
                }
            </style>
            <div class="alert ${type}" role="alert" aria-live="polite">
                <span class="icon">${this._svgForType(type)}</span>
                <span class="message">${message}</span>
                <button class="close" aria-label="Cerrar">&times;</button>
            </div>
        `;

        const template = document.createElement('template');
        template.innerHTML = html;
        return template;
    }

    _onClose() {
        const alertDiv = this.shadowRoot.querySelector('.alert');
        if (alertDiv) alertDiv.classList.add('hidden');

        setTimeout(() => this.removeAttribute('open'), 200);
        
        // lanzar evento de cierre
        this.dispatchEvent(new CustomEvent('alert-close', { bubbles: true, composed: true }));
    }

    _svgForType(type) {
        switch(type){
            case 'success':
            return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9.3 16.3 5.7 12.7 4.3 14.1l5 5 11-11L18.3 6z" /></svg>`;
            
            case 'warning':
            return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>`;
            
            case 'error':
            return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/></svg>`;
            
            case 'info':
            return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M11 7h2v2h-2V7zm0 4h2v6h-2v-6zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>`;
        }
    }
}
window.customElements.define('app-alert', AppAlert);