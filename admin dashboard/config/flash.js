const { format } = require('util');

module.exports = function flash() {
    return (req, res, next) => {
        req.flash = function flashMessage(type, msg) {
            if (!this.session) {
                throw new Error('req.flash() requires sessions');
            }

            const messages = this.session.flash || {};
            this.session.flash = messages;

            if (type && msg) {
                let message = msg;

                if (arguments.length > 2) {
                    message = format.apply(undefined, Array.prototype.slice.call(arguments, 1));
                } else if (Array.isArray(message)) {
                    message.forEach((value) => {
                        messages[type] = messages[type] || [];
                        messages[type].push(value);
                    });
                    return messages[type].length;
                }

                messages[type] = messages[type] || [];
                return messages[type].push(message);
            }

            if (type) {
                const messageGroup = messages[type];
                delete messages[type];
                return messageGroup || [];
            }

            this.session.flash = {};
            return messages;
        };

        next();
    };
};
