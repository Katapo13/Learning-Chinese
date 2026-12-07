const mongoose = require('mongoose');
const User = require('../models/User');

class userController {
  async updateProfile(req, res) {
    try {
      const { userName, email } = req.body;
      const updated = await User.findByIdAndUpdate(req.params.id, { userNname, email }, { new: true });
      res.json(updated);
    } catch (e) {
      console.log(e);
      res.status(400).json({ message: 'Update profile error' });
    }
  }

  async updateProgress(req, res) {
    try {
      const { completedLessons, completedTests } = req.body;
      const { id } = req.params;

      const user = await User.findById(id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      if (completedLessons) {
        user.progress.completedLessons = [
          ...new Set([...user.progress.completedLessons, ...completedLessons]),
        ];
      }

      if (completedTests) {
        user.progress.completedTests = [
          ...new Set([...user.progress.completedTests, ...completedTests]),
        ];
      }

      await user.save();
      res.json(user);
    } catch (e) {
      console.log(e);
      res.status(400).json({ message: 'Update progress error' });
    }
  }

  async getUser(req, res) {
    try {
        const userId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(400).json({ message: 'Некорректный ID пользователя' });
        }
    
        const user = await User.findById(userId);
        if (!user) {
          return res.status(404).json({ message: 'Пользователь не найден' });
        }
    
        res.json(user);
      } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
      }
    };
}

module.exports = new userController();
