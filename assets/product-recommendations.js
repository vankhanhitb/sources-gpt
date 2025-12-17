class ProductRecommendations extends HTMLElement {
  constructor() {
    super();

    const handleIntersection = (entries, observer) => {
      if (!entries[0].isIntersecting) return;
      observer.unobserve(this);

      fetch(this.dataset.url)
        .then((response) => response.text())
        .then((text) => {
          const html = document.createElement('div');
          html.innerHTML = text;
          const recommendations = html.querySelector('product-recommendations');
          if (recommendations && recommendations.innerHTML.trim().length) {
            this.innerHTML = recommendations.innerHTML;
          }

          /* Color swatches */
          const generateSrcset = (image, widths = []) => {
            const imageUrl = new URL(image['src']);
            return widths
              .filter((width) => width <= image['width'])
              .map((width) => {
                imageUrl.searchParams.set('width', width.toString());
                return `${imageUrl.href} ${width}w`;
              })
              .join(', ');
          };

          const createImageElement = (image, classes, sizes, productTitle) => {
            const previewImage = image['preview_image'];
            const newImage = new Image(previewImage['width'], previewImage['height']);
            newImage.className = classes;
            newImage.alt = image['alt'] || productTitle;
            newImage.sizes = sizes;
            newImage.src = previewImage['src'];
            newImage.srcset = generateSrcset(previewImage, [165, 360, 533, 720, 940, 1066]);
            newImage.loading = 'lazy';
            return newImage;
          };

          const checkSwatches = () => {
            document.querySelectorAll('.js-color-swatches-wrapper').forEach(wrapper => {
              wrapper.querySelectorAll('.js-color-swatches input').forEach(input => {
                input.addEventListener('click', (event) => {
                  const primaryImage = wrapper.querySelector(".media--first");
                  const secondaryImage = wrapper.querySelector(".media--second");
                  const handleProduct = wrapper.dataset.product;

                  if (event.currentTarget.checked && primaryImage) {
                    wrapper.querySelector('.js-color-swatches-link').setAttribute('href', event.currentTarget.dataset.variantLink);
                    if (wrapper.querySelector('.card__add-to-cart button[name="add"]')) {
                      wrapper.querySelector('.card__add-to-cart button[name="add"]').setAttribute('aria-disabled', false);
                      wrapper.querySelector('.card__add-to-cart button[name="add"] > span').classList.remove('hidden');
                      wrapper.querySelector('.card__add-to-cart button[name="add"] .sold-out-message').classList.add('hidden');
                      wrapper.querySelector('.card__add-to-cart input[name="id"]').value = event.currentTarget.dataset.variantId;
                    }

                    const currentColor = event.currentTarget.value;

                    jQuery.getJSON(window.Shopify.routes.root + `products/${handleProduct}.js`, function (product) {
                      const variant = product.variants.filter(item => item.featured_media != null && item.options.includes(currentColor))[0];

                      if (variant) {
                        const newPrimaryImage = createImageElement(variant["featured_media"], primaryImage.className, primaryImage.sizes, product.title);

                        if (newPrimaryImage.src !== primaryImage.src) {
                          let flag = false;
                          if (secondaryImage) {
                            const secondaryImagePathname = new URL(secondaryImage.src).pathname;
                            const newPrimaryImagePathname = new URL(newPrimaryImage.src).pathname;

                            if (secondaryImagePathname == newPrimaryImagePathname) {
                              primaryImage.remove();
                              secondaryImage.classList.remove('media--second');
                              secondaryImage.classList.add('media--first');
                              flag = true;
                            }
                          }
                          if (flag == false) {
                            primaryImage.animate({ opacity: [1, 0] }, { duration: 200, easing: "ease-in", fill: "forwards" }).finished;
                            setTimeout(function () {
                              primaryImage.replaceWith(newPrimaryImage);
                              newPrimaryImage.animate({ opacity: [0, 1] }, { duration: 200, easing: "ease-in" });
                              if (secondaryImage) {
                                secondaryImage.remove();
                              }
                            }, 200);
                          }
                        }
                      }
                    });
                  }
                })
              })
            })
          }

          checkSwatches();
          
          // Re-initialize slider after content is loaded
          this.sliderWrap = this.querySelectorAll('.product-recommendations--wrapper');
          if (this.sliderWrap.length > 0) {
            this.iniSlider();
          }
        })
        .catch((e) => {
          console.error(e);
        });
    };

    new IntersectionObserver(handleIntersection.bind(this), {
      rootMargin: '0px 0px 200px 0px',
    }).observe(this);

    this.sliderWrap = this.querySelectorAll('.product-recommendations--wrapper');
    this.iniSlider = this.iniSlider.bind(this);

    // Initialize slider immediately if content is already loaded
    if (this.sliderWrap.length > 0) {
      this.iniSlider();
    }
  }

  iniSlider() {
    
    this.sliderWrap.forEach((slider) => {
      // Destroy existing Swiper instance if it exists
      if (slider.swiper) {
        try {
          slider.swiper.destroy(true, true);
        } catch (e) {
          console.warn('Error destroying existing Swiper:', e);
        }
      }

      // Create new Swiper instance
      let recommendationSlider = new Swiper(slider, {
        slidesPerView: 5.2,
        spaceBetween: 15,
        loop: false,
        allowTouchMove: true,
        simulateTouch: true,
        grabCursor: true,
        threshold: 4,
        mousewheel: { forceToAxis: true },
        breakpoints: {
          320: {
            slidesPerView: 1.2,
            spaceBetween: 12,
          },
          480: {
            slidesPerView: 2.2,
            spaceBetween: 15,
          },
          768: {
            slidesPerView: 3.2,
            spaceBetween: 15,
          },
          1200: {
            slidesPerView: 5.2,
            spaceBetween: 15,
          }
        }
      });
    });
  }
}

customElements.define('product-recommendations', ProductRecommendations);