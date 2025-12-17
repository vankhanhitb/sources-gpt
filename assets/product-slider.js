(function () {
  const manageAnimationClasses = (wrapper, action = "add") => {
    if (!wrapper) return;

    const elements = [
      ".product-slider__subheading",
      ".product-slider__title",
      ".product-slider__text",
      ".product-slider__product",
    ];

    elements?.forEach((selector) => {
      const element = wrapper?.querySelector(selector);
      if (element) {
        if (action === "add" && !element.classList.contains("animate")) {
          element.classList.add("animate");
        } else if (
          action === "remove" &&
          element.classList.contains("animate")
        ) {
          element.classList.remove("animate");
        }
      }
    });
  };

  const initSlider = () => {
    let productSlider;
    const productSliders = document.querySelectorAll(".swiper-product-slider");

    productSliders?.forEach((slider, index) => {
      productSlider = new Swiper(slider, {
        slidesPerView: 1,
        pagination: {
          el: ".swiper-pagination",
          bulletClass: "swiper-bullet",
          bulletActiveClass: "swiper-bullet-active",
          clickable: true,
          renderBullet: function (index, className) {
            return (
              '<span class="' +
              className +
              ' swiper-bullet--svg-animation"><svg width="30" height="30" viewBox="0 0 28 28"><circle class="svg__circle" style="animation-duration: ' +
              this.el.getAttribute("data-duration") +
              's" cx="14" cy="14" r="12" fill="none" stroke-width="2"></circle></svg></span>'
            );
          },
        },
        loop: true,
        autoplay: {
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        },
        breakpoints: {
          1200: {
            direction: "vertical",
          },
        },
        on: {
          slideChange: function () {
            this.pagination.render();
            this.pagination.update();

            // Remove animation classes from all slides
            const allTextWrappers = slider.querySelectorAll(
              ".product-slider__content"
            );
            allTextWrappers.forEach((wrapper) => {
              manageAnimationClasses(wrapper, "remove");
            });

            // Handle current slide
            const currentSlide = this.slides[this.activeIndex];

            // Add animation classes to current slide with delay
            const currentTextWrapper = currentSlide?.querySelector(
              ".product-slider__content"
            );
            if (currentTextWrapper) {
              // Small delay to ensure smooth transition
              setTimeout(() => {
                manageAnimationClasses(currentTextWrapper, "add");
              }, 50);
            }
          },
          init: function () {
            // Handle first slide
            const firstSlide = this.slides[0];
            // Add animation classes to first slide
            const firstTextWrapper = firstSlide?.querySelector(
              ".product-slider__content"
            );
            manageAnimationClasses(firstTextWrapper, "add");
          },
        },
      });
    });
  };

  const destroySlider = () => {
    const productSliders = document.querySelectorAll(".swiper-product-slider");

    productSliders.forEach((slider, index) => {
      if (slider.swiper !== undefined) slider.swiper.destroy();
    });
  };

  const initSection = () => {
    const sections = document.querySelectorAll(".product-slider-section");

    const sectionResizeObserver = new ResizeObserver((entries) => {
      destroySlider();
      initSlider();
    });

    destroySlider();
    initSlider();

    sections?.forEach((item) => {
      sectionResizeObserver.observe(item);
    });
  };

  initSection();

  document.addEventListener("shopify:section:load", function () {
    initSection();
  });
})();
