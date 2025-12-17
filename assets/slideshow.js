(() => {
  // Helper function to manage animation classes
  const manageAnimationClasses = (wrapper, action = "add") => {
    if (!wrapper) return;

    const elements = [
      ".slideshow__subheading",
      ".slideshow__title",
      ".slideshow__description",
      ".slideshow__button",
    ];

    elements.forEach((selector) => {
      const element = wrapper.querySelector(selector);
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

  // Helper function to handle video playback
  const handleVideoPlayback = (video, resetTime = false) => {
    if (!video) return;

    if (resetTime) {
      video.currentTime = 0;
    }

    video.play().catch((e) => {
      // Silently handle autoplay failures (browser restrictions)
    });
  };

  // Helper function to pause all videos
  const pauseAllVideos = (container) => {
    const videos = container.querySelectorAll("video");
    videos.forEach((video) => video.pause());
  };

  const initSliders = () => {
    const slideshows = document.querySelectorAll(".slideshow__swiper");
    slideshows.forEach((slideshow) => {
      const autoplay = slideshow.getAttribute("data-autoplay") === "true";

      const slideshowSwiper = new Swiper(slideshow, {
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev",
        },
        loop: true,
        autoHeight: false,
        allowTouchMove: true,
        on: {
          slideChange: function () {
            // Pause all videos
            pauseAllVideos(slideshow);

            // Remove animation classes from all slides
            const allTextWrappers = slideshow.querySelectorAll(
              ".slideshow__content-wrapper"
            );
            allTextWrappers.forEach((wrapper) => {
              manageAnimationClasses(wrapper, "remove");
            });

            // Handle current slide
            const currentSlide = this.slides[this.activeIndex];

            // Play video in current slide if it exists
            const currentVideo = currentSlide.querySelector("video");
            handleVideoPlayback(currentVideo, true);

            // Add animation classes to current slide with delay
            const currentTextWrapper = currentSlide.querySelector(
              ".slideshow__content-wrapper"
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

            // Play video in first slide if it exists
            const firstVideo = firstSlide.querySelector("video");
            handleVideoPlayback(firstVideo);

            // Add animation classes to first slide
            const firstTextWrapper = firstSlide.querySelector(
              ".slideshow__content-wrapper"
            );
            manageAnimationClasses(firstTextWrapper, "add");
          },
        },
      });

      // Configure autoplay
      if (autoplay) {
        slideshowSwiper.autoplay.run();
        slideshowSwiper.autoplay.running = true;

        slideshow.addEventListener("mouseenter", () => {
          slideshowSwiper.autoplay.pause();
          // Pause videos on hover
          pauseAllVideos(slideshow);
        });

        slideshow.addEventListener("mouseleave", () => {
          slideshowSwiper.autoplay.run();
          // Resume video in current slide
          const currentSlide =
            slideshowSwiper.slides[slideshowSwiper.activeIndex];
          const currentVideo = currentSlide.querySelector("video");
          handleVideoPlayback(currentVideo);
        });
      }

      // Configure touch behavior
      if (slideshowSwiper.addSlide.length < 2) {
        slideshowSwiper.allowTouchMove = false;
      } else {
        slideshowSwiper.allowTouchMove = true;
      }

      // Add multiple slides class
      if (slideshowSwiper.addSlide.length > 1) {
        slideshow.classList.add("slideshow__swiper--multiple-slides");
      }
    });
  };

  initSliders();

  document.addEventListener("shopify:section:load", function () {
    initSliders();
  });
})();
