const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");

class ttsController {
    async generateAudio(req, res) {
        const { text, rate = "0%" } = req.body; 

        if (!text) {
            return res.status(400).json({ error: "Текст не может быть пустым" });
        }

        try {
            const tts = new MsEdgeTTS();
            
            // Настраиваем голос и формат
            await tts.setMetadata("zh-CN-XiaoxiaoNeural", OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
            
            // Извлекаем audioStream из возвращаемого объекта
            const { audioStream } = tts.toStream(text, { rate: rate });

            res.set({
                "Content-Type": "audio/mpeg",
                "Transfer-Encoding": "chunked"
            });

            // Слушаем события у правильного потока
            audioStream.on("data", (data) => {
                res.write(data);
            });

            audioStream.on("end", () => {
                res.end();
            });

            audioStream.on("error", (err) => {
                console.error("TTS Stream Error:", err);
                res.status(500).end();
            });

        } catch (e) {
            console.error("TTS Error:", e);
            res.status(500).json({ message: "Ошибка генерации аудио" });
        }
    }
}

module.exports = new ttsController();