//файл для прослушки запросов

const Router = require('express')

const router = new Router ()
const controller = require('./userController')

router.post('/updateProfile/:id', controller.updateProfile)
router.get('/getUser/:id', controller.getUser)
router.put('/updateProgress/:id', controller.updateProgress)

module.exports = router
