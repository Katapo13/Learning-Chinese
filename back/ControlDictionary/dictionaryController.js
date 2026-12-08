const Word = require('../models/Word');
//круд операции get, post, put, delete
class dictionaryController{

    async getWords(req, res){
        try{
            const words = await Word.find();
            res.json(words);
        }catch(e){
            console.log(e);
            res.status(500).json({ message: 'Server error' });
        }
    }

    async createWord(req, res) {
        try {
            const { chinese, pinyin, translation, partOfSpeech, topic, hskLevel } = req.body;
            const newWord = new Word({ chinese, pinyin, translation, partOfSpeech, topic, hskLevel });
            await newWord.save();
            res.status(201).json(newWord);
        } catch (e) {
            console.log(e);
            res.status(500).json({ message: 'Ошибка при создании слова' });
        }

    }

    async updateWord(req, res) {
        try {
            const updatedWord = await Word.findByIdAndUpdate(req.params.id, req.body, { new: true });
            if (!updatedWord) return res.status(404).json({ message: 'Слово не найдено' });
            res.json(updatedWord);
        } catch (e) {
            console.log(e);
            res.status(500).json({ message: 'Ошибка при обновлении' });
        }
    }

    async deleteWord(req, res) {
        try {
            const deletedWord = await Word.findByIdAndDelete(req.params.id);
            if (!deletedWord) return res.status(404).json({ message: 'Слово не найдено' });
            res.json({ message: 'Слово удалено' });
        } catch (e) {
            console.log(e);
            res.status(500).json({ message: 'Ошибка при удалении' });
        }
    }

}

module.exports = new dictionaryController();