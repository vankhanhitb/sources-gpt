(function () {
  const initSlider = () => {
    let collectionSlider;
    const collectionsSliders = document.querySelectorAll('.products-slider__swiper');

    collectionsSliders?.forEach((slider, index) => {

      let itemperView = parseInt(slider.getAttribute('data-item'));
      const swiperConfig = {
        slidesPerView: `${itemperView}.2`,
        spaceBetween: 16,
        loop: false,
        breakpoints: {
          320: {
            slidesPerView: 1.2,
            spaceBetween: 16,
          },
          480: {
            slidesPerView: 2.2,
            spaceBetween: 16,
          },
          768: {
            slidesPerView: `${itemperView - 1}.2`,
            spaceBetween: 16,
          },
          1200: {
            slidesPerView: `${itemperView}.2`,
            spaceBetween: 16,
          }
        },
        on: {
          slideChange: function () {
            this.pagination.render();
            this.pagination.update();
          }
        }
      };

      if (slider.getAttribute('data-arrow') === "true") {
        const nextEl = slider.querySelector('.swiper-button-next');
        const prevEl = slider.querySelector('.swiper-button-prev');
        if (nextEl && prevEl) {
          swiperConfig.navigation = {
            nextEl,
            prevEl
          };
        }
      }

      if (slider.getAttribute('data-autoplay') === "true") {
        swiperConfig.autoplay = {
          disableOnInteraction: false,
          pauseOnMouseEnter: true
        }
      }

      collectionSlider = new Swiper(slider, swiperConfig);
    });
  };

  const destroySlider = () => {
    const collectionsSliders = document.querySelectorAll('.products-slider__swiper');

    collectionsSliders?.forEach((slider, index) => {
      if (slider.swiper !== undefined) slider.swiper.destroy();
    });
  };

  const initSection = () => {
    const sections = document.querySelectorAll('.products-slider__swiper');

    const sectionResizeObserver = new ResizeObserver((entries) => {
      destroySlider();
      initSlider();
    });

    destroySlider();
    initSlider();

    sections.forEach(item => {
      sectionResizeObserver.observe(item);
    });
  };

  initSection();

  document.addEventListener('shopify:section:load', function () {
    initSection();
  });
})();
