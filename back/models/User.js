const {Schema, model} = require ('mongoose')

const Progress = new Schema({
    completedLessons: [String],
    completedTests: [String],
});

const User = new Schema({
    email: {type: String, unique: true, required: true},
    userName: {type: String, unique: true, required: true},
    password: {type: String, required: true},
    progress: Progress,
    roles: [{ type: String, ref: 'Role'}]
})

module.exports = model ('User', User)