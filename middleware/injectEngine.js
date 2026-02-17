/**
 * Inject GameEngine Singleton into Request Object
 * Makes gameEngine accessible via req.gameEngine in all routes
 */
const injectEngine = (gameEngine) => {
    return (req, res, next) => {
        req.gameEngine = gameEngine;
        next();
    };
};

module.exports = injectEngine;
