//файл для прослушки запросов

const Router = require('express')

const router = new Router ()
const controller = require('./dictionaryController')
const authMiddleware = require('../ControlUsers/middleware/authMiddleware')

//путь по которому будет слушаться гет запрос
router.get('/dictionary', controller.getWords) 

// Защищенные пути только для админа
// authMiddleware - проверяет токен, authMiddleware.requireAdmin - проверяет роль
router.post('/dictionary', authMiddleware, authMiddleware.requireAdmin, controller.createWord);
router.put('/dictionary/:id', authMiddleware, authMiddleware.requireAdmin, controller.updateWord);
router.delete('/dictionary/:id', authMiddleware, authMiddleware.requireAdmin, controller.deleteWord);
module.exports = router;
