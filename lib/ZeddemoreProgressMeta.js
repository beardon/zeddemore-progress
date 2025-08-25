// Copyright (c) 2025 by Beardon Services, Inc.

const _ = require('lodash');
const { SingleBar } = require('cli-progress');

const defaults = require('./defaults');
const { isStringOrNull } = require('./string');

class ZeddemoreProgressMeta {

    #action = null;
    #category = null;
    #character = null;
    #delimiter = defaults.delimiter;
    #name = null;
    #product = null;
    #word = null;

    constructor(options) {
        options = options || { };
        this.delimiter = options.delimiter;
        this.apply(options);
    }

    get action() {
        return this.#action;
    }

    set action(action) {
        if (isStringOrNull(action)) this.#action = _.isString(action) ? action.trim() : null;
    }

    get asJson() {
        return {
            action: this.action,
            category: this.category,
            character: this.character,
            name: this.name,
            product: this.product,
            word: this.word,
        };
    }

    get asMessage() {
        const messageParts = [ ];
        if (_.isString(this.category)) messageParts.push(this.category);
        if (_.isString(this.product)) messageParts.push(this.product);
        if (_.isString(this.name)) messageParts.push(this.name);
        if (_.isString(this.word) && (this.word !== this.name)) messageParts.push(this.word);
        if (_.isString(this.character)) messageParts.push(this.character);
        if (_.isString(this.action)) messageParts.push(this.action);
        return messageParts.join(this.#delimiter);
    }

    get category() {
        return this.#category;
    }

    set category(category) {
        if (isStringOrNull(category)) this.#category = _.isString(category) ? category.trim() : null;
    }

    get character() {
        return this.#character;
    }

    set character(character) {
        if (isStringOrNull(character)) this.#character = _.isString(character) ? character.trim() : null;
    }

    get delimiter() {
        return this.#delimiter;
    }

    set delimiter(delimiter) {
        if (_.isString(delimiter)) this.#delimiter = delimiter;
    }

    fromSingleBar(singleBar) {
        if (!(singleBar instanceof SingleBar)) return;
        if (!_.isObject(singleBar.meta)) return;
        this.action = singleBar.meta.action || null;
        this.category = singleBar.meta.category || null;
        this.character = singleBar.meta.character || null;
        this.name = singleBar.meta.name || null;
        this.product = singleBar.meta.product || null;
        this.word = singleBar.meta.word || null;
    }

    get name() {
        return this.#name;
    }

    set name(name) {
        if (isStringOrNull(name)) this.#name = _.isString(name) ? name.trim() : null;
    }

    get product() {
        return this.#product;
    }

    set product(product) {
        if (isStringOrNull(product)) this.#product = _.isString(product) ? product.trim() : null;
    }

    get word() {
        return this.#word;
    }

    set word(word) {
        if (isStringOrNull(word)) this.#word = _.isString(word) ? word.trim() : null;
    }

    apply(meta) {
        if (!_.isObject(meta)) return;
        const PROPERTIES = [ 'action', 'category', 'character', 'name', 'product', 'word' ];
        for (const property of PROPERTIES) {
            if (!meta.hasOwnProperty(property)) continue;
            if (_.isNull(meta[ property ])) this[ property ] = null;
            if (_.isString(meta[ property ])) this[ property ] = meta[ property ].trim();
        }
    }

}

module.exports = ZeddemoreProgressMeta;
