class ProductModal extends ModalDialog {
  constructor() {
    super();
  }

  hide() {
    super.hide();
    window.pauseAllMedia();
  }

  show(opener) {
    super.show(opener);
    this.showActiveMedia();
  }

  showActiveMedia() {
    this.querySelectorAll(
      `[data-media-id]:not([data-media-id="${this.openedBy.getAttribute('data-media-id')}"])`
    ).forEach((element) => {
      element.classList.remove('active');
    });
    const activeMedia = this.querySelector(`[data-media-id="${this.openedBy.getAttribute('data-media-id')}"]`);
    const activeMediaTemplate = activeMedia.querySelector('template');
    const activeMediaContent = activeMediaTemplate ? activeMediaTemplate.content : null;
    activeMedia.classList.add('active');
    activeMedia.scrollIntoView();

    if (
      activeMedia.nodeName == 'DEFERRED-MEDIA' &&
      activeMediaContent &&
      activeMediaContent.querySelector('.js-youtube')
    )
      activeMedia.loadContent();
  }
}

class RelatedProduct extends HTMLElement {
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
          const related = html.querySelector('.related-product');
          if (related && related.innerHTML.trim().length) {
            this.innerHTML = related.innerHTML;
          }

          /* Toggle content */
          $('.product-description-more').click(function (e) {
            e.preventDefault();
            $(this).closest('.product-description-short').next().show();
            $(this).closest('.product-description-short').hide();
          });

          $('.product-description-less').click(function (e) {
            e.preventDefault();
            $(this).closest('.product-description-full').prev().show();
            $(this).closest('.product-description-full').hide();
          });
        })
        .catch((e) => {
          console.error(e);
        });
    };

    new IntersectionObserver(handleIntersection.bind(this), { rootMargin: '0px 0px 200px 0px' }).observe(this);
  }
}

class RelatedSlider extends HTMLElement {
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
          const relatedSlider = html.querySelector(`related-slider[data-id="${this.getAttribute('data-id')}"]`);
          if (relatedSlider && relatedSlider.innerHTML.trim().length) {
            this.innerHTML = relatedSlider.innerHTML;
          }

          /* Related products slider */
          const slider = this.querySelector('.related-slider__list');
          const prevBtn = this.querySelector('.related-slider__button-prev');
          const nextBtn = this.querySelector('.related-slider__button-next');
          const twoColumns = this.querySelector('.swiper-wrapper-2-mobile');
          if (twoColumns && document.querySelector('.related-slider__list')) {
            const productSlider = new Swiper(slider, {
              slidesPerView: 2.1,
              spaceBetween: 12,
              navigation: {
                nextEl: nextBtn,
                prevEl: prevBtn,
              },
              breakpoints: {
                750: {
                  slidesPerView: 2.1,
                },
                1200: {
                  slidesPerView: 3.1,
                },
              },
            });
          } else if (document.querySelector('.related-slider__list')) {
            const productSlider = new Swiper(slider, {
              slidesPerView: 1.1,
              spaceBetween: 12,
              navigation: {
                nextEl: nextBtn,
                prevEl: prevBtn,
              },
              breakpoints: {
                750: {
                  slidesPerView: 2.1,
                },
                1200: {
                  slidesPerView: 3.1,
                },
              },
            });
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
            document.querySelectorAll('.js-color-swatches-wrapper').forEach((wrapper) => {
              wrapper.querySelectorAll('.js-color-swatches input').forEach((input) => {
                input.addEventListener('click', (event) => {
                  const primaryImage = wrapper.querySelector('.media--first');
                  const secondaryImage = wrapper.querySelector('.media--second');
                  const handleProduct = wrapper.dataset.product;

                  if (event.currentTarget.checked && primaryImage) {
                    wrapper
                      .querySelector('.js-color-swatches-link')
                      .setAttribute('href', event.currentTarget.dataset.variantLink);
                    if (wrapper.querySelector('.card__add-to-cart button[name="add"]')) {
                      wrapper
                        .querySelector('.card__add-to-cart button[name="add"]')
                        .setAttribute('aria-disabled', false);
                      wrapper
                        .querySelector('.card__add-to-cart button[name="add"] > span')
                        .classList.remove('hidden');
                      wrapper
                        .querySelector('.card__add-to-cart button[name="add"] .sold-out-message')
                        .classList.add('hidden');
                      wrapper.querySelector('.card__add-to-cart input[name="id"]').value =
                        event.currentTarget.dataset.variantId;
                    }

                    const currentColor = event.currentTarget.value;

                    jQuery.getJSON(window.Shopify.routes.root + `products/${handleProduct}.js`, function (product) {
                      const variant = product.variants.filter(
                        (item) => item.featured_media != null && item.options.includes(currentColor)
                      )[0];

                      if (variant) {
                        const newPrimaryImage = createImageElement(
                          variant['featured_media'],
                          primaryImage.className,
                          primaryImage.sizes,
                          product.title
                        );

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
                            primaryImage.animate(
                              { opacity: [1, 0] },
                              { duration: 200, easing: 'ease-in', fill: 'forwards' }
                            ).finished;
                            setTimeout(function () {
                              primaryImage.replaceWith(newPrimaryImage);
                              newPrimaryImage.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-in' });
                              if (secondaryImage) {
                                secondaryImage.remove();
                              }
                            }, 200);
                          }
                        }
                      }
                    });
                  }
                });
              });
            });
          };

          checkSwatches();
        })
        .catch((e) => {
          console.error(e);
        });
    };

    new IntersectionObserver(handleIntersection.bind(this), {
      rootMargin: '0px 0px 200px 0px',
    }).observe(this);
  }
}

customElements.define('product-modal', ProductModal);
customElements.define('related-product', RelatedProduct);
customElements.define('related-slider', RelatedSlider);

// Hurry Up Block functionality
class HurryUpBlock {
  constructor() {
    let hurryUpBlock = document.querySelectorAll('.hurry-up-block');
    this.showCountDown = false;
    this.showCountView = false;
    this.clearTimeCount = this.clearViewCount = '';

    hurryUpBlock.forEach((block) => {
      this.showCountDown = block.getAttribute('data-countdown') == 'true' ? true : false;
      this.showCountView = block.getAttribute('data-countview') == 'true' ? true : false; 
    });
    this.init();
    this.startTimerCountdown = this.startTimerCountdown.bind(this);
  }

  init() {
    this.updateProgressBars();
    this.showCountView ? this.startViewerCountdown() : false;
    if(this.showCountDown){
      this.clearTimeCount = setInterval(this.startTimerCountdown, 1000);
    }
    this.addLowStockClass();
  }

  updateProgressBars() {
    document.querySelectorAll('.hurry-up-block__progress-fill').forEach(bar => {
      const percentage = bar.dataset.stockPercentage;
      bar.style.width = percentage + '%';

      // Add low stock class if percentage is low
      if (percentage < 30) {
        bar.closest('.hurry-up-block').classList.add('hurry-up-block--low-stock');
      }
    });
  }

  startViewerCountdown() {
    document.querySelectorAll('.hurry-up-block__viewers').forEach(viewer => {
      const viewerText = viewer.querySelector('.hurry-up-block__viewers-text');
      if (viewerText) {
        // Simulate changing viewer count
        this.clearViewCount = setInterval(() => {
          const currentCount = parseInt(viewerText.textContent.match(/\d+/)[0]);
          const newCount = currentCount + Math.floor(Math.random() * 3) - 1;
          const finalCount = Math.max(1, newCount);
          viewerText.textContent = viewerText.textContent.replace(/\d+/, finalCount);
        }, 5000 + Math.random() * 10000); // Random interval between 30-60 seconds
      }else {
        this.clearViewCount != '' ? clearInterval(this.clearViewCount) : '';
      }
    });
  }

  startTimerCountdown() {
    document.querySelectorAll('.hurry-up-block__timer').forEach(timer => {
      const timerText = timer.querySelector('.hurry-up-block__timer-text');
      const userDate = timerText.getAttribute("data-date");
			const userTime = timerText.getAttribute("data-time");
      const daysEl = timerText.querySelector("#d_times");
			const hoursEl = timerText.querySelector("#h_times");
			const minutesEl = timerText.querySelector("#m_times");
			const secondsEl = timerText.querySelector("#s_times");

      // ---- 
      const countdownDate = new Date(`${userDate}T${userTime}`);
			const now = new Date();
			const distance = countdownDate.getTime() - now.getTime();
			const days = Math.floor(distance / (1000 * 60 * 60 * 24));
			const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
			const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
			const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      //----
      if(distance > 0){
        days > 0 ? daysEl.innerHTML = `${days}d` : '';
				hours > 0 ? hoursEl.innerHTML = `${hours}h` : '';
				minutes > 0 ? minutesEl.innerHTML = `${minutes}m` : '';
				seconds > 0 ? secondsEl.innerHTML = `${seconds}s` : '';
      }else{
        timer.remove();
        this.clearTimeCount != '' ? clearInterval(this.clearTimeCount) : '';
      }
    });
  }

  addLowStockClass() {
    document.querySelectorAll('.hurry-up-block').forEach(block => {
      const stockLeft = block.querySelector('.hurry-up-block__stock-left');
      if (stockLeft) {
        const stockNumber = parseInt(stockLeft.textContent.match(/\d+/)[0]);
        if (stockNumber <= 10) {
          block.classList.add('hurry-up-block--low-stock');
        }
      }
    });
  }
}

// Initialize Hurry Up Block when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new HurryUpBlock();
});

document.addEventListener("shopify:section:load", function () {
  new HurryUpBlock();
});
document.addEventListener("shopify:section:reorder", function () {
  new HurryUpBlock();
});