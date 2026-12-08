import { useState, useEffect } from 'react';
import { Search, Filter, ArrowDown, ArrowUp, Volume2, Volume1, Plus, Edit, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Book } from 'lucide-react';
import topics from '../contexts/topicContext';
import partsOfSpeech from '../contexts/partOfSpeachContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './css/Dictionary.css';

const Dictionary = () => {
  const { user, getToken } = useAuth();
  
  // Проверка на админа
  const isAdmin = user?.roles?.includes('admin');

  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [playingWordId, setPlayingWordId] = useState(null);
  
  // Фильтры и сортировка
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [selectedPartOfSpeech, setSelectedPartOfSpeech] = useState('all');
  const [selectedHskLevel, setSelectedHskLevel] = useState('all');
  const [sortDirection, setSortDirection] = useState('asc');
  const [filteredWords, setFilteredWords] = useState([]);
  const [showPinyin, setShowPinyin] = useState(true);
  
  // Состояния для формы добавления/редактирования
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    chinese: '', pinyin: '', translation: '', partOfSpeech: '', topic: '', hskLevel: ''
  });

  // Загрузка слов
  const fetchWords = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/dictionary');
      const data = await response.json();
      setWords(data);
      setLoading(false);
    } catch (e) {
      console.error('Ошибка загрузки слов:', e);
      setError('Не удалось загрузить слова');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWords();
  }, []);

  // Фильтрация и сортировка
  useEffect(() => {
    let result = [...words];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(word => 
        word.chinese.toLowerCase().includes(query) || 
        word.pinyin.toLowerCase().includes(query) || 
        word.translation.toLowerCase().includes(query))
    }
    if (selectedTopic !== 'all') result = result.filter(word => word.topic === selectedTopic);
    if (selectedPartOfSpeech !== 'all') result = result.filter(word => word.partOfSpeech === selectedPartOfSpeech);
    if (selectedHskLevel !== 'all') result = result.filter(word => word.hskLevel === selectedHskLevel);
    
    result.sort((a, b) => a.pinyin.localeCompare(b.pinyin));
    if (sortDirection === 'desc') result.reverse();
    
    setFilteredWords(result);
  }, [words, searchQuery, selectedTopic, selectedPartOfSpeech, selectedHskLevel, sortDirection]);

  // Обработчики формы
  const handleOpenAddForm = () => {
    setEditingId(null);
    setFormData({ chinese: '', pinyin: '', translation: '', partOfSpeech: '', topic: '', hskLevel: '' });
    setShowForm(true);
  };

  const handleOpenEditForm = (word) => {
    setEditingId(word._id);
    setFormData({
      chinese: word.chinese,
      pinyin: word.pinyin,
      translation: word.translation,
      partOfSpeech: word.partOfSpeech,
      topic: word.topic,
      hskLevel: word.hskLevel || ''
    });
    setShowForm(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const token = getToken();
    
    const url = editingId 
      ? `http://localhost:5000/api/dictionary/${editingId}` 
      : 'http://localhost:5000/api/dictionary';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Ошибка сохранения');
      
      setShowForm(false);
      fetchWords(); // Перезагружаем список
    } catch (err) {
      console.error(err);
      alert('Не удалось сохранить слово');
    }
  };

  const handleDeleteWord = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить это слово?')) return;
    
    const token = getToken();
    try {
      const response = await fetch(`http://localhost:5000/api/dictionary/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Ошибка удаления');
      fetchWords();
    } catch (err) {
      console.error(err);
      alert('Не удалось удалить слово');
    }
  };

  // Вспомогательные функции
  const getTopicLabel = (value) => topics.find(t => t.value === value)?.label || value;
  const getPartOfSpeechLabel = (value) => partsOfSpeech.find(p => p.value === value)?.label || value;

  const playAudio = async (text, wordId, rate = "0%") => {
    if (playingWordId) return;
    setPlayingWordId(wordId);
    try {
      const response = await fetch('http://localhost:5000/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, rate })
      });
      if (!response.ok) throw new Error('Ошибка сети');
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.onended = () => { setPlayingWordId(null); URL.revokeObjectURL(audioUrl); };
      audio.play();
    } catch (error) {
      console.error('Ошибка воспроизведения:', error);
      setPlayingWordId(null);
    }
  };

  console.log("Данные пользователя:", user);

  return (
    <div>
      <Header/>
      <div className="dictionary-container">
        <div className="dictionary-header">
          <h1 className="dictionary-title">
            <Book size={32} />
            Китайский словарь
          </h1>
          
          {/* Кнопка добавления видна только админу */}
          {isAdmin && (
            <button onClick={handleOpenAddForm} className="add-word-btn">
              <Plus size={20} />
              Добавить слово
            </button>
          )}
        </div>

        {/* ФОРМА ДОБАВЛЕНИЯ РЕДАКТИРОВАНИЯ */}
        {showForm && isAdmin && (
          <div className="card add-form">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 className="add-form-title" style={{ margin: 0 }}>
                {editingId ? 'Редактировать слово' : 'Добавить новое слово'}
              </h2>
              <button onClick={() => setShowForm(false)} className="audio-btn" style={{color: '#6b7280'}}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="label">Иероглиф</label>
                  <input type="text" className="input" value={formData.chinese} onChange={(e) => setFormData({...formData, chinese: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="label">Пиньинь</label>
                  <input type="text" className="input" value={formData.pinyin} onChange={(e) => setFormData({...formData, pinyin: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="label">Перевод</label>
                  <input type="text" className="input" value={formData.translation} onChange={(e) => setFormData({...formData, translation: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="label">Уровень HSK</label>
                  <input type="text" className="input" value={formData.hskLevel} onChange={(e) => setFormData({...formData, hskLevel: e.target.value})} placeholder="Например: I, II, 1" />
                </div>
                <div className="form-group">
                  <label className="label">Часть речи</label>
                  <select className="input" value={formData.partOfSpeech} onChange={(e) => setFormData({...formData, partOfSpeech: e.target.value})} required>
                    <option value="">Выберите часть речи</option>
                    {partsOfSpeech.filter(pos => pos.value !== 'all').map(pos => (
                      <option key={pos.value} value={pos.value}>{pos.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="label">Тема</label>
                  <select className="input" value={formData.topic} onChange={(e) => setFormData({...formData, topic: e.target.value})} required>
                    <option value="">Выберите тему</option>
                    {topics.filter(topic => topic.value !== 'all').map(topic => (
                      <option key={topic.value} value={topic.value}>{topic.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Отмена</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Сохранить' : 'Добавить'}</button>
              </div>
            </form>
          </div>
        )}

        <div className="card">
          {/*Блок фильтров*/}
          <div className="search-filter-container">
            <div className="search-container">
              <Search className="search-icon" />
              <input type="text" placeholder="Поиск слов..." className="input search-input" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <div className="filters-container">
              <div className="filter-group">
                <Filter className="filter-icon" />
                <select className="input filter-select" value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)}>
                  {topics.map(topic => <option key={topic.value} value={topic.value}>{topic.label}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <Filter className="filter-icon" />
                <select className="input filter-select" value={selectedPartOfSpeech} onChange={(e) => setSelectedPartOfSpeech(e.target.value)}>
                  {partsOfSpeech.map(pos => <option key={pos.value} value={pos.value}>{pos.label}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <Filter className="filter-icon" />
                <select className="input filter-select" value={selectedHskLevel} onChange={(e) => setSelectedHskLevel(e.target.value)}>
                  <option value="all">Все уровни HSK</option>
                  {[...new Set(words.map(w => w.hskLevel).filter(Boolean))].map(level => (
                    <option key={level} value={level}>HSK {level}</option>
                  ))}
                </select>
              </div>
              <button onClick={() => setShowPinyin(!showPinyin)} className={`btn ${showPinyin ? 'btn-primary' : 'btn-outline'}`} style={{ display: 'flex', alignItems: 'center' }}>
                {showPinyin ? 'Скрыть пиньинь' : 'Показать пиньинь'}
              </button>
              <button onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')} className="btn btn-outline sort-btn">
                Сортировка
                {sortDirection === 'asc' ? <ArrowDown className="sort-icon" /> : <ArrowUp className="sort-icon" />}
              </button>
            </div>
          </div>

          {/* СЕТКА СЛОВ */}
          {filteredWords.length === 0 ? (
            <div className="empty-state"><p>Слова не найдены</p></div>
          ) : (
            <div className="words-grid">
              {filteredWords.map((word) => (
                <div key={word._id} className="word-card">
                  {word.hskLevel && <div className="hsk-badge">{word.hskLevel}</div>}
                  
                  {/* Кнопки редактирования и удаления для админа */}
                  {isAdmin && (
                    <div className="admin-controls">
                      <button onClick={() => handleOpenEditForm(word)} className="admin-btn edit" title="Редактировать">
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleDeleteWord(word._id)} className="admin-btn delete" title="Удалить">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}

                  <div className="word-chinese-wrapper">
                    
                    <div className="audio-controls-dic">
                      <button className="audio-btn-dic" onClick={() => playAudio(word.chinese, word._id, "0%")} disabled={playingWordId === word._id}>
                        <Volume2 size={20} className={playingWordId === word._id ? "pulse-anim" : ""} />
                      </button>
                      <button className="audio-btn-dic" onClick={() => playAudio(word.chinese, word._id, "-40%")} disabled={playingWordId === word._id}>
                        <Volume1 size={20} className={playingWordId === word._id ? "pulse-anim" : ""} />
                      </button>
                    </div>

                    <div className="word-chinese">{word.chinese}</div>
                  </div>

                  {showPinyin && <div className="word-pinyin">{word.pinyin}</div>}
                  <div className="word-translation">{word.translation}</div>
                  <div className="word-meta">
                    <span>{getPartOfSpeechLabel(word.partOfSpeech)}</span>
                    <span>{getTopicLabel(word.topic)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer/>
    </div>
  );
};

export default Dictionary;