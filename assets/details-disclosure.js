class DetailsDisclosure extends HTMLElement {
	constructor() {
		super();
		this.mainDetailsToggle = this.querySelector('details');

		this.iconSearch = this.querySelector('.header__search-button') ? this.querySelector('.header__search-button') : '';
		this.overlay = document.querySelector(".header__overlay");

		if (this.iconSearch) {
			this.showSearchForm.bind(this);
			this.showSearchForm();
		}

		this.addEventListener('keyup', this.onKeyUp);
		document.addEventListener('click', this.onFocusOut.bind(this));
	}

	onKeyUp(event) {
		if (event.code.toUpperCase() !== 'ESCAPE') return;

		const openDetailsElement = event.target.closest('details[open]');
		if (!openDetailsElement) return;

		const summaryElement = openDetailsElement.querySelector('summary');
		openDetailsElement.removeAttribute('open');
		summaryElement.focus();
	}

	onFocusOut(e) {
		const withBoundaries = e.composedPath().includes(this.mainDetailsToggle);

		if (!withBoundaries) {
			this.mainDetailsToggle.removeAttribute('open');
		}
	}

	showSearchForm() {

		this.iconSearch.addEventListener('click', (e) => {
			document.querySelectorAll('.header__search').forEach((elm) => {
				!elm.classList.contains('open') ? elm.classList.add('open') : '';
			});

			//Add class to body tag
			!document.querySelector('body').classList.contains('search-open') ? document.querySelector('body').classList.add('search-open') : '';
			!this.overlay.classList.contains("visible") ? this.overlay.classList.add("visible") : '';
		});

		document.querySelector('.btn-close--search').addEventListener('click', (e) => {
			document.querySelectorAll('.header__search').forEach((elm) => {
				elm.classList.contains('open') ? elm.classList.remove('open') : '';
				this.overlay.classList.contains("visible") ? this.overlay.classList.remove("visible") : '';
			});

			//Remove class on body tag
			document.querySelector('body').classList.contains('search-open') ? document.querySelector('body').classList.remove('search-open') : '';
		});

		this.overlay.addEventListener('click', (e) => {
			document.querySelectorAll('.header__search').forEach((elm) => {
				elm.classList.contains('open') ? elm.classList.remove('open') : '';
			});

			this.overlay.classList.contains("visible") ? this.overlay.classList.remove("visible") : '';
			document.querySelector('body').classList.contains('search-open') ? document.querySelector('body').classList.remove('search-open') : '';
		})
	}

	close() {
		this.mainDetailsToggle.removeAttribute('open')
	}
}

customElements.define('details-disclosure', DetailsDisclosure);
