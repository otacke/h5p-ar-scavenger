// Import required classes
import './h5p-ar-scavenger-screen-start.scss';
import Util from '@scripts/h5p-ar-scavenger-util.js';

/** Class representing the start screen */
export default class ARScavengerScreenStart {
  /**
   * @class
   * @param {object} params Parameters.
   * @param {string} params.title Title.
   * @param {string} [params.introduction] Introduction, HTML.
   * @param {object} [params.image] H5P.Image parameters.
   * @param {object} params.l10n Localization.
   * @param {string} params.l10n.buttonText Text for start button.
   * @param {object} [callbacks] Callbacks.
   * @param {function} [callbacks.onClose] Called when the screen is closed.
   * @param {function} [callbacks.onResize] Called when the size changed.
   * @param {number} contentId Content id.
   */
  constructor(params = {}, callbacks = {}, contentId) {
    this.callbacks = Util.extend({
      onClose: () => {},
      onResize: () => {},
    }, callbacks);

    const hasImage = !!params.image?.params?.file;

    this.screen = H5P.Components.CoverPage({
      title: Util.htmlDecode(params.title),
      ...(params.introduction && { description: params.introduction }),
      useMediaContainer: hasImage,
      icon: 'ar-scavenger',
      buttonLabel: params.l10n.buttonText,
      buttonOnClick: () => {
        this.callbacks.onClose();
      },
    });
    this.screen.classList.add('h5p-ar-scavenger-screen-start');

    if (hasImage) {
      const image = H5P.newRunnable(
        params.image,
        contentId,
        H5P.jQuery(this.screen.querySelector('.h5p-theme-cover-img')),
        false,
      );

      // Height is unknown until image was loaded
      image?.on('loaded', () => {
        this.callbacks.onResize();
      });
    }

    this.hide();
  }

  /**
   * Return the DOM for this class.
   * @returns {HTMLElement} DOM for this class.
   */
  getDOM() {
    return this.screen;
  }

  /**
   * Show start screen.
   * @param {object} [params] Parameters.
   * @param {boolean} [params.focusStartButton] If true, start button will get focus.
   */
  show(params = {}) {
    this.screen.classList.remove('h5p-ar-scavenger-display-none');

    if (params.focusStartButton) {
      this.screen.querySelector('.h5p-theme-button').focus();
    }
  }

  /**
   * Hide start screen.
   */
  hide() {
    this.screen.classList.add('h5p-ar-scavenger-display-none');
  }
}
