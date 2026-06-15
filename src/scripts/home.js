  const gallery = document.querySelector('[data-gallery]');

  if (gallery) {
    const viewport = gallery.querySelector('[data-gallery-viewport]');
    const slides = [...gallery.querySelectorAll('[data-gallery-slide]')];
    const thumbs = [...gallery.querySelectorAll('[data-gallery-thumb]')];
    const counter = gallery.querySelector('[data-gallery-counter]');
    const prev = gallery.querySelector('[data-gallery-prev]');
    const next = gallery.querySelector('[data-gallery-next]');
    let activeIndex = 0;
    let isProgrammaticScroll = false;
    let programmaticScrollTimer;

    const setActive = (index, shouldScroll = true) => {
      activeIndex = Math.max(0, Math.min(index, slides.length - 1));

      thumbs.forEach((thumb, thumbIndex) => {
        thumb.classList.toggle('is-active', thumbIndex === activeIndex);
      });

      if (counter) {
        counter.textContent = `${activeIndex + 1} / ${slides.length}`;
      }

      if (shouldScroll) {
        isProgrammaticScroll = true;
        window.clearTimeout(programmaticScrollTimer);
        programmaticScrollTimer = window.setTimeout(() => {
          isProgrammaticScroll = false;
        }, 650);

        slides[activeIndex]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    };

    prev?.addEventListener('click', () => setActive(activeIndex - 1));
    next?.addEventListener('click', () => setActive(activeIndex + 1));

    thumbs.forEach((thumb, index) => {
      thumb.addEventListener('click', () => setActive(index));
    });

    viewport?.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setActive(activeIndex - 1);
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setActive(activeIndex + 1);
      }
    });

    if (viewport && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (isProgrammaticScroll) {
            return;
          }

          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          const index = visible ? slides.indexOf(visible.target) : -1;

          if (index >= 0) {
            setActive(index, false);
          }
        },
        { root: viewport, threshold: [0.55, 0.75] },
      );

      slides.forEach((slide) => observer.observe(slide));
    }
  }

  const vkWorks = document.querySelector('[data-vk-works]');
  const vkDialog = document.querySelector('[data-vk-work-dialog]');
  const vkPlayer = vkDialog?.querySelector('[data-vk-work-player]');
  const vkDialogTitle = vkDialog?.querySelector('[data-vk-work-dialog-title]');
  const vkClose = vkDialog?.querySelector('[data-vk-work-close]');

  if (vkWorks && vkDialog && vkPlayer) {
    const openButtons = [...vkWorks.querySelectorAll('[data-vk-work-open]')];
    let loaderStartedAt = 0;
    let loaderTimer;

    const hideVkLoader = () => {
      const elapsed = Date.now() - loaderStartedAt;
      const delay = Math.max(0, 1200 - elapsed);

      window.clearTimeout(loaderTimer);
      loaderTimer = window.setTimeout(() => {
        vkDialog.classList.remove('is-loading');
      }, delay);
    };

    const closeVkDialog = () => {
      window.clearTimeout(loaderTimer);
      vkDialog.classList.remove('is-loading');
      vkPlayer.removeAttribute('src');
      vkPlayer.removeAttribute('title');
    };

    openButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const src = button.dataset.vkWorkSrc;
        const title = button.dataset.vkWorkTitle ?? 'Видео VK работы MOTOZONA82';

        if (!src) {
          return;
        }

        vkDialog.classList.add('is-loading');
        loaderStartedAt = Date.now();
        vkPlayer.setAttribute('src', `${src}&autoplay=1`);
        vkPlayer.setAttribute('title', title);

        if (vkDialogTitle) {
          vkDialogTitle.textContent = title;
        }

        vkDialog.showModal();
      });
    });

    vkPlayer.addEventListener('load', () => {
      hideVkLoader();
    });

    vkClose?.addEventListener('click', () => vkDialog.close());
    vkDialog.addEventListener('close', closeVkDialog);
    vkDialog.addEventListener('click', (event) => {
      if (event.target === vkDialog) {
        vkDialog.close();
      }
    });
  }