/** Class for utility functions */
class Util {
  /**
   * Extend an array just like JQuery's extend.
   * @returns {object} Merged objects.
   */
  static extend() {
    for (let i = 1; i < arguments.length; i++) {
      for (let key in arguments[i]) {
        if (Object.prototype.hasOwnProperty.call(arguments[i], key)) {
          if (key === '__proto__' || key === 'constructor') {
            continue; // Prevent prototype pollution
          }

          if (
            typeof arguments[0][key] === 'object' &&
            typeof arguments[i][key] === 'object'
          ) {
            this.extend(arguments[0][key], arguments[i][key]);
          }
          else {
            arguments[0][key] = arguments[i][key];
          }
        }
      }
    }
    return arguments[0];
  }

  /**
   * Retrieve true string from HTML encoded string.
   * @param {string} input Input string.
   * @returns {string} Output string.
   */
  static htmlDecode(input) {
    var dparser = new DOMParser().parseFromString(input, 'text/html');
    return dparser.documentElement ? dparser.documentElement.textContent : '';
  }

  /**
   * Encode string for safe use as HTML.
   * @param {string} input Input string.
   * @returns {string} HTML encoded string.
   */
  static htmlEncode(input) {
    const div = document.createElement('div');
    div.textContent = input;

    return div.innerHTML;
  }

  /**
   * Format language tag (RFC 5646). Assuming "language-coutry". No validation.
   * Cmp. https://tools.ietf.org/html/rfc5646
   * @param {string} languageCode Language tag.
   * @returns {string} Formatted language tag.
   */
  static formatLanguageCode(languageCode) {
    if (typeof languageCode !== 'string') {
      return languageCode;
    }

    /*
     * RFC 5646 states that language tags are case insensitive, but
     * recommendations may be followed to improve human interpretation
     */
    const segments = languageCode.split('-');
    segments[0] = segments[0].toLowerCase(); // ISO 639 recommendation
    if (segments.length > 1) {
      segments[1] = segments[1].toUpperCase(); // ISO 3166-1 recommendation
    }
    languageCode = segments.join('-');

    return languageCode;
  }

  /**
   * Check whether an H5P instance is a task.
   * @param {H5P.ContentType} instance H5P instance.
   * @param {string} machineName H5P MachineName.
   * @returns {boolean} True, if instance is task.
   */
  static isTask(instance, machineName) {
    // Course Presentations loads subcontent dynamically, can't trust getMaxScore
    if (machineName === 'H5P.CoursePresentation') {
      return instance.isTask;
    }

    return (instance.getMaxScore && instance.getMaxScore() > 0);
  }

  /**
   * Add mixins to a class, useful for splitting files.
   * @param {object} master Master class to add mixins to.
   * @param {object[]} mixins Mixins to be added to master.
   */
  static addMixins(master = {}, mixins = []) {
    if (!master.prototype) {
      return;
    }

    if (!Array.isArray(mixins)) {
      mixins = [mixins];
    }

    const masterPrototype = master.prototype;

    mixins.forEach((mixin) => {
      const mixinPrototype = mixin.prototype;
      Object.getOwnPropertyNames(mixinPrototype).forEach((property) => {
        if (property === 'constructor') {
          return; // Don't need constructor
        }

        if (Object.getOwnPropertyNames(masterPrototype).includes(property)) {
          // eslint-disable-next-line @stylistic/js/max-len
          throw (`Class ${masterPrototype.constructor.name} already contains ${property}. Cannot add ${mixinPrototype.constructor.name}`);
        }

        masterPrototype[property] = mixinPrototype[property];
      });
    });
  }
}

export default Util;
