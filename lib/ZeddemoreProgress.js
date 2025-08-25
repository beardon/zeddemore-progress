// Copyright (c) 2025 by Beardon Services, Inc.

const _ = require('lodash');
const { SingleBar, Presets } = require('cli-progress');

const defaults = require('./defaults');
const ZeddemoreProgressMeta = require('./ZeddemoreProgressMeta');

class ZeddemoreProgressBar {

    #alwaysRender = true;
    #caller = null;
    #delimiter = defaults.delimiter;
    #message = null;
    /** @type {ZeddemoreProgressMeta} */
    #meta = null;
    #metaDelimiter = defaults.delimiter;
    /** @type {ZeddemoreProgressMeta} */
    #savedMeta = null;
    #savedTotal = null;
    #savedValue = null;
    #showEta = false;
    /** @type {SingleBar} */
    #singleBar = null;

    constructor(options) {
        options = options || { };
        this.alwaysRender = options.alwaysRender;
        this.#caller = options.caller || options.user || null;
        this.delimiter = options.delimiter;
        this.metaDelimiter = options.metaDelimiter;
        this.#singleBar = this.#createSingleBar(options);
        this.#meta = new ZeddemoreProgressMeta({ ...options, delimiter: this.metaDelimiter });
    }

    get action() {
        return this.#meta.action;
    }

    set action(action) {
        if (_.isString(action)) this.#meta.action = action.trim();
    }

    get alwaysRender() {
        return this.#alwaysRender;
    }

    set alwaysRender(alwaysRender) {
        if (_.isBoolean(alwaysRender)) this.#alwaysRender = alwaysRender;
    }

    get bar() {
        return this.#singleBar;
    }

    get category() {
        return this.#meta.category;
    }

    set category(category) {
        if (_.isString(category)) this.#meta.category = category.trim();
    }

    get character() {
        return this.#meta.character;
    }

    set character(character) {
        if (_.isString(character)) this.#meta.character = character.trim();
    }

    get delimiter() {
        return this.#delimiter;
    }

    set delimiter(delimiter) {
        if (_.isString(delimiter)) this.#delimiter = delimiter;
    }

    get hasBar() {
        return (this.#singleBar instanceof SingleBar);
    }

    get message() {
        return this.#message;
    }

    set message(message) {
        if (_.isString(message)) this.#message = message.trim();
        this.draw();
    }

    get meta() {
        return this.#meta;
    }

    set meta(meta) {
        if (!_.isObject(meta)) return;
        this.#meta.apply(meta);
        if (this.hasBar) this.bar.meta = this.#meta.asJson;
        this.draw();
    }

    get metaDelimiter() {
        return this.#delimiter;
    }

    set metaDelimiter(delimiter) {
        if (_.isString(delimiter)) this.#metaDelimiter = delimiter;
    }

    get name() {
        return this.#meta.name;
    }

    set name(name) {
        if (_.isString(name)) this.#meta.name = name.trim();
    }

    get product() {
        return this.#meta.product;
    }

    set product(product) {
        if (_.isString(product)) this.#meta.product = product.trim();
    }

    get showEta() {
        return this.#showEta;
    }

    set showEta(showEta) {
        if (_.isBoolean(showEta)) this.#showEta = showEta;
    }

    get total() {
        if (!this.hasBar) return 0;
        return this.bar.getTotal();
    }

    set total(total) {
        if (!this.hasBar || !_.isInteger(total) || (total < 0)) return;
        this.bar.setTotal(total);
        this.defaultRender();
    }

    get value() {
        if (!this.hasBar) return 0;
        return this.bar.value;
    }

    set value(value) {
        if (!this.hasBar || !_.isInteger(value) || (value < 0)) return;
        this.bar.update(value);
        this.defaultRender();
    }

    get word() {
        return this.#meta.word;
    }

    set word(word) {
        if (_.isString(word)) this.#meta.word = word.trim();
    }

    #buildFormat() {
        const formatParts = [ ' {bar} {percentage}%' ];
        if (this.showEta) formatParts.push('ETA: {eta}s');
        formatParts.push('{value}/{total}');
        formatParts.push('{message}');
        return formatParts.join(this.delimiter);
    }

    #buildMessage() {
        const metaMessage = this.meta.asMessage;
        return _.isString(this.message) ? `${ metaMessage } | ${ this.message }` : metaMessage;
    }

    clear() {
        if (!this.hasBar) return;
        this.bar.update(0);
        this.bar.setTotal(0);
        this.clearMessage();
    }

    clearMessage() {
        this.#message = null;
        if (!this.hasBar) return;
        this.bar.update({ message: this.#buildMessage() });
        this.defaultRender();
    }

    #createSingleBar(options) {
        options = options || { };
        const hide = _.isBoolean(options.hide) ? options.hide : false;
        const defaults = {
            emptyOnZero: true,
            format: this.#buildFormat(),
            hideCursor: true,
        };
        _.defaults(options, defaults);
        if (!hide) {
            const bar = new SingleBar(options, Presets.shades_grey);
            bar.meta = { };
            return bar;
        }
    }

    draw() {
        if (!this.hasBar) return;
        this.bar.update({ message: this.#buildMessage() });
        this.defaultRender();
    }

    increment(amount = 1) {
        if (!this.hasBar || !_.isInteger(amount) || (amount < 1)) return;
        this.bar.increment(amount);
        this.defaultRender();
    }

    defaultRender() {
        if (!this.hasBar || !this.alwaysRender) return;
        this.bar.render();
    }

    restore() {
        if (!this.hasBar || !(this.#savedMeta instanceof ZeddemoreProgressMeta)) return;
        this.bar.total = this.#savedTotal;
        this.bar.value = this.#savedValue;
        this.meta.apply(this.#savedMeta.asJson);
        this.bar.meta = this.meta.asJson;
        this.draw();
    }

    save() {
        if (!this.hasBar) return;
        this.#savedMeta = new ZeddemoreProgressMeta({ delimiter: this.metaDelimiter });
        this.#savedMeta.apply(this.bar.meta);
        this.#savedTotal = this.bar.getTotal();
        this.#savedValue = this.bar.value;
    }

    setMessage(message) {
        if (!this.hasBar || !_.isString(message)) return;
        this.#message = message.trim();
        this.draw();
    }

    start(total, startValue = 0) {
        if (!this.hasBar) return;
        this.bar.start(total, startValue, { message: '' });
    }

    stop() {
        if (!this.hasBar) return;
        this.bar.stop();
    }

}

module.exports = ZeddemoreProgressBar;
