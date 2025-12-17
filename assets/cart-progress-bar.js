if(!customElements.get('cart-progress-bar')) {
  class CartProgressBar extends HTMLElement {
    constructor(){
      super();

      this.fill = this.querySelector('.cart-progress__fill');
      this.text = this.querySelector('.cart-progress__text');
      this.textBefore = this.dataset.messageBefore;
      this.textAfter = this.dataset.messageAfter;
      this.goal = parseFloat(this.dataset.goal);
    }

    connectedCallback() {
      // Initial render
      const initialTotal = parseFloat(this.dataset.cartTotal);
      this.updateProgress(initialTotal);

      // Listen to cart updates (AJAX)
      document.addEventListener('cart:updated', (e) => {
        const newTotal = e.detail.cart.total_price / 100;
        this.updateProgress(newTotal);
      });

      // Listen to cart change
      document.addEventListener('cart:change', (e) => {
        const newTotal = e.detail.cart.total_price / 100;
        this.updateProgress(newTotal);
      });
    }

    updateProgress(total) {
      const percent = Math.min((total / this.goal) * 100, 100);
      this.fill.style.width = percent + '%';
      if (total >= this.goal) {
        this.text.textContent = this.textAfter ? this.textAfter : 'Goal reached!';
      } else {
        const remaining = (this.goal - total).toFixed(2);
        this.text.textContent = `Spend $${remaining} more to unlock free shipping!`;
      }
    }
  }

  customElements.define('cart-progress-bar', CartProgressBar);
}