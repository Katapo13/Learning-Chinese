const Router = require('express');
const router = new Router();
const controller = require('./ttsController');

// POST запрос на генерацию аудио
router.post('/tts', controller.generateAudio);

module.exports = router;