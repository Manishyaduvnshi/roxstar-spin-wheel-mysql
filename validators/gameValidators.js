/**
 * Input Validators for Game API
 * Validates request bodies before processing
 */

const validateCreateWheel = (req, res, next) => {
    const { adminId } = req.body;
    if (!adminId || typeof adminId !== 'number') {
        return res.status(400).json({
            status: 'error',
            message: 'Valid adminId (number) is required'
        });
    }
    next();
};

const validateJoinWheel = (req, res, next) => {
    const { userId, entryFee } = req.body;

    if (!userId || typeof userId !== 'number') {
        return res.status(400).json({
            status: 'error',
            message: 'Valid userId (number) is required'
        });
    }

    if (!entryFee || typeof entryFee !== 'number' || entryFee <= 0) {
        return res.status(400).json({
            status: 'error',
            message: 'entryFee must be a positive number'
        });
    }

    next();
};

module.exports = {
    validateCreateWheel,
    validateJoinWheel
};
