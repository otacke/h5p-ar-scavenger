// Import required classes
import './h5p-ar-scavenger-screen-end.scss';
import Util from '@scripts/h5p-ar-scavenger-util.js';

/** Class representing the end screen */
export default class ARScavengerScreenEnd {
  /**
   * @class
   * @param {object} params Parameters.
   * @param {string} [params.outro] Closing text, HTML.
   * @param {object} [params.image] H5P.Image parameters.
   * @param {object} params.l10n Localization.
   * @param {string} params.l10n.buttonText Text for retry button.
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

    this.screen = document.createElement('div');
    this.screen.classList.add('h5p-ar-scavenger-screen-end');

    if (params.outro) {
      const outro = document.createElement('div');
      outro.classList.add('h5p-ar-scavenger-screen-end-text');
      outro.innerHTML = params.outro;
      this.screen.append(outro);
    }

    if (params.image?.params?.file) {
      const imageWrapper = document.createElement('div');
      imageWrapper.classList.add('h5p-ar-scavenger-screen-end-image');
      this.screen.append(imageWrapper);

      const image = H5P.newRunnable(params.image, contentId, H5P.jQuery(imageWrapper), false);

      // H5P.Image sets inline dimensions that would distort the image when its height is limited
      const imageDOM = imageWrapper.querySelector('img');
      if (imageDOM) {
        imageDOM.style.height = 'auto';
        imageDOM.style.width = 'auto';
      }

      // Height is unknown until image was loaded
      image?.on('loaded', () => {
        this.callbacks.onResize();
      });
    }

    this.feedback = document.createElement('div');
    this.feedback.classList.add('h5p-ar-scavenger-screen-end-feedback');
    this.screen.append(this.feedback);

    this.scoreBarWrapper = document.createElement('div');
    this.scoreBarWrapper.classList.add('h5p-ar-scavenger-screen-end-score-bar');
    this.screen.append(this.scoreBarWrapper);

    this.screen.append(H5P.Components.Button({
      label: params.l10n.buttonText,
      icon: 'retry',
      onClick: () => {
        this.callbacks.onClose();
      },
    }));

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
   * Set results. Will replace previous results.
   * @param {object} results Results.
   * @param {string} results.header Header, HTML encoded.
   * @param {string} [results.feedback] Overall feedback, HTML encoded.
   * @param {number} results.score Total score.
   * @param {number} results.maxScore Total maximum score.
   * @param {object[]} results.exercises Exercises with title (HTML encoded), score and maxScore.
   */
  setResults({ header, feedback = '', score, maxScore, exercises }) {
    this.resultScreen?.remove();

    this.resultScreen = H5P.Components.ResultScreen({
      header: Util.htmlDecode(header),
      scoreHeader: `<span>${score}</span>/<span>${maxScore}</span>`,
      questionGroups: [{
        questions: exercises.map((exercise) => ({
          // Component will set title as HTML
          title: Util.htmlEncode(Util.htmlDecode(exercise.title)),
          points: `${exercise.score}/${exercise.maxScore}`,
        })),
      }],
    });

    this.screen.prepend(this.resultScreen);

    // ResultScreen does not offer overall feedback and score bar
    this.feedback.textContent = Util.htmlDecode(feedback);

    this.scoreBarWrapper.replaceChildren();
    const scoreBar = H5P.JoubelUI.createScoreBar(maxScore);
    scoreBar.appendTo(H5P.jQuery(this.scoreBarWrapper));
    scoreBar.setScore(score);
  }

  /**
   * Show end screen.
   */
  show() {
    this.screen.classList.remove('h5p-ar-scavenger-display-none');
  }

  /**
   * Hide end screen.
   */
  hide() {
    this.screen.classList.add('h5p-ar-scavenger-display-none');
  }
}
