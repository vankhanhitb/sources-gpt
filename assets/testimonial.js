(() => {

  const initSliders = () => {
    const sections = document.querySelectorAll('[data-testimonials-section]');
    sections?.forEach((section) => {
      const sectionId = section.getAttribute('data-section-id');
      if (!sectionId) return;

      const slider = section.querySelector(`.testimonials-slider-${sectionId}`);
      const btnNext = section.querySelector(`.testimonials-btn-next-${sectionId}`);
      const btnPrev = section.querySelector(`.testimonials-btn-prev-${sectionId}`);
      const pagination = section.querySelector(`.testimonials-pagination-${sectionId}`);

      if (!slider) return;

      // Remove preview state if present
      slider.classList.remove('preview');

      // Read layout options from data attributes (with sensible fallbacks)
      const gapMobile = Number(section.querySelector('.testimonials-slider-wrapper').getAttribute('data-slider-gap-mobile')) || 15;
      const gapDesktop = Number(section.querySelector('.testimonials-slider-wrapper').getAttribute('data-slider-gap')) || 15;
      const viewMobile = Number(section.querySelector('.testimonials-slider-wrapper').getAttribute('data-slider-view-mobile')) || 1.2;
      const viewDesktop = Number(section.querySelector('.testimonials-slider-wrapper').getAttribute('data-slider-view')) || 3.2;
      const viewTablet = Math.round(viewDesktop * 0.5) || 2.2;

      // Initialize Swiper on the slider element, passing element refs for controls
      new Swiper(slider, {
        speed: 300,
        loop: false,
        watchSlidesProgress: true,
        direction: 'horizontal',
        autoplay: {
          delay: 3000,
          disableOnInteraction: false,
        },
        breakpoints: {
          320: {
            spaceBetween: gapMobile,
            slidesPerView: viewMobile,
            pagination: {
              el: pagination || undefined,
              type: 'bullets',
              clickable: true
            },
          },
          768: {
            spaceBetween: gapMobile,
            slidesPerView: viewTablet
          },
          1024: {
            spaceBetween: gapDesktop,
            slidesPerView: viewDesktop,
            navigation: {
              nextEl: btnNext || undefined,
              prevEl: btnPrev || undefined
            },
          }
        }
      });
    });
  };

  document.addEventListener('DOMContentLoaded', function() {
    initSliders();
  });

  document.addEventListener('shopify:section:unload', function() {
    initSliders();
  });

  document.addEventListener('shopify:section:load', function () {
    initSliders();
  });

})();