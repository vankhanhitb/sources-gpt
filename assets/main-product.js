(function () {
  /* Toggle content */
  $(".product-description-more").click(function (e) {
    e.preventDefault();
    $(this).closest(".product-description-short").next().show();
    $(this).closest(".product-description-short").hide();
  });

  $(".product-description-less").click(function (e) {
    e.preventDefault();
    $(this).closest(".product-description-full").prev().show();
    $(this).closest(".product-description-full").hide();
  });

  /* Toggle fields */
  $(".js-show-more").click(function (e) {
    e.preventDefault();
    $(this).siblings("input").removeClass("hidden");
    $(this).siblings("label").removeClass("hidden");
    $(this).remove();
  });
})();

/* Second floated product form */
class FloatedForm extends HTMLElement {
  constructor() {
    super();
    this.idSection = this.getAttribute("id").replace("FloatedForm-", "");
    this.productMain = document.getElementById(`MainProduct-${this.idSection}`);

    this.renderForm();

    this.detectPosition = this.detectPosition.bind(this);
    this.detectPosition();
  }

  renderForm() {
    fetch(this.getAttribute("data-product-url"))
      .then((response) => response.text())
      .then((responseText) => {
        const responseHTML = new DOMParser().parseFromString(
          responseText,
          "text/html"
        );
        this.productElement = responseHTML.querySelector(
          'div[id^="ProductInfo-"]'
        );

        this.preventDuplicatedIDs();
        this.removeDOMElements();
        this.setInnerHTML(this, this.productElement.innerHTML);

        if (window.Shopify && Shopify.PaymentButton) {
          Shopify.PaymentButton.init();
        }

        if (window.ProductModel) window.ProductModel.loadShopifyXR();

        this.showMoreFields();
      });
  }

  setInnerHTML(element, html) {
    element.innerHTML = html;

    // Reinjects the script tags to allow execution. By default, scripts are disabled when using element.innerHTML.
    element.querySelectorAll("script").forEach((oldScriptTag) => {
      const newScriptTag = document.createElement("script");
      Array.from(oldScriptTag.attributes).forEach((attribute) => {
        newScriptTag.setAttribute(attribute.name, attribute.value);
      });
      newScriptTag.appendChild(document.createTextNode(oldScriptTag.innerHTML));
      oldScriptTag.parentNode.replaceChild(newScriptTag, oldScriptTag);
    });
  }

  preventDuplicatedIDs() {
    const sectionId = this.productElement.dataset.section;
    this.productElement.innerHTML = this.productElement.innerHTML.replaceAll(
      sectionId,
      `floated-${sectionId}`
    );

    if (this.productElement.querySelectorAll("variant-selects")) {
      this.productElement
        .querySelectorAll("variant-selects")
        .forEach((radio) => {
          radio.dataset.originalSection = sectionId;
        });
    }

    if (this.productElement.querySelectorAll("variant-radios")) {
      this.productElement
        .querySelectorAll("variant-radios")
        .forEach((radio) => {
          radio.dataset.originalSection = sectionId;
        });
    }
  }

  removeDOMElements() {
    const text = this.productElement.querySelector(".product__text");
    if (text) text.remove();

    const shareButtons = this.productElement.querySelector(".share-buttons");
    if (shareButtons) shareButtons.remove();

    const rating = this.productElement.querySelector(".rating");
    if (rating) rating.remove();

    const tags = this.productElement.querySelector(".product-tags");
    if (tags) tags.remove();

    const description = this.productElement.querySelector(
      ".product__description"
    );
    if (description) description.remove();

    const advantages = this.productElement.querySelectorAll(".advantage");
    advantages.forEach((advantage) => {
      advantage.remove();
    });

    const note = this.productElement.querySelector(".note");
    if (note) note.remove();

    const promoBanner = this.productElement.querySelector(".promo-banner");
    if (promoBanner) promoBanner.remove();

    const pickupAvailability = this.productElement.querySelector(
      "pickup-availability"
    );
    if (pickupAvailability) pickupAvailability.remove();

    const productModal = this.productElement.querySelector("product-modal");
    if (productModal) productModal.remove();

    const productForm = this.productElement.querySelector("floated-form");
    if (productForm) productForm.remove();

    const relatedProduct = this.productElement.querySelector("related-product");
    if (relatedProduct) relatedProduct.remove();

    const gift = this.productElement.querySelector(".customer");
    if (gift) gift.remove();

    const customLiquid = this.productElement.querySelector(".custom-liquid");
    if (customLiquid) customLiquid.remove();

    const hurryUpBlock = this.productElement.querySelector(".hurry-up-block");
    if (hurryUpBlock) hurryUpBlock.remove();

    const ratingBlock = this.productElement.querySelector(".product-block__rating");
    if (ratingBlock) ratingBlock.remove();
  }

  showMoreFields() {
    $(".js-show-more").click(function (e) {
      e.preventDefault();
      $(this).siblings("input").removeClass("hidden");
      $(this).siblings("label").removeClass("hidden");
      $(this).remove();
    });
  }

  detectPosition() {
    if (!this.productMain) return;
    window.addEventListener("scroll", (e) => {
      if (window.scrollY >= (this.productMain.offsetHeight/2)) {
        !this.classList.contains("floated-form--active")
          ? this.classList.add("floated-form--active")
          : null;
      } else {
        this.classList.contains("floated-form--active")
          ? this.classList.remove("floated-form--active")
          : null;
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            !this.classList.contains("floated-form--remove")
              ? this.classList.add("floated-form--remove")
              : null;
          } else {
            this.classList.contains("floated-form--remove")
              ? this.classList.remove("floated-form--remove")
              : null;
          }
        });
      },
      {
        threshold: 0.1,
      }
    );

    observer.observe(document.getElementById("Footer"));
  }
}

customElements.define("floated-form", FloatedForm);
