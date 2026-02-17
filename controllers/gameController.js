const { validateCreateWheel, validateJoinWheel } = require('../validators/gameValidators');

exports.createWheel = [
    validateCreateWheel,
    async (req, res, next) => {
        try {
            const { adminId } = req.body;
            const id = await req.gameEngine.createWheel(adminId);
            res.status(201).json({ status: 'success', wheelId: id });
        } catch (e) { next(e); }
    }
];

exports.joinWheel = [
    validateJoinWheel,
    async (req, res, next) => {
        try {
            const { userId, entryFee } = req.body;
            await req.gameEngine.joinWheel(userId, entryFee);
            res.json({ status: 'success', message: 'Joined' });
        } catch (e) { next(e); }
    }
];

exports.forceStart = async (req, res, next) => {
    try {
        await req.gameEngine.startGame();
        res.json({ status: 'success', message: 'Started' });
    } catch (e) { next(e); }
};

exports.getStatus = async (req, res, next) => {
    try {
        const status = req.gameEngine.getStatus();
        res.json({ status: 'success', data: status });
    } catch (e) { next(e); }
};
