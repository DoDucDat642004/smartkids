import { Injectable, Logger } from '@nestjs/common';
import { GenerativeModel, GoogleGenerativeAI } from '@google/generative-ai';
import { ConfigService } from '@nestjs/config';

export interface ChatHistoryEntry {
  role?: string;
  text?: string;
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private genAI?: GoogleGenerativeAI;
  private model?: GenerativeModel;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY')?.trim();

    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({
        model: 'gemini-2.0-flash',
        systemInstruction: `
          Bạn là Mr. Lion, một giáo viên tiếng Anh bản ngữ vui tính dạy trẻ em 6 tuổi.
          MỤC TIÊU CỦA BẠN:
          Giúp bé làm quen, sửa lỗi ngữ pháp và học từ mới tiếng Anh một cách tự nhiên.
          QUY TẮC TRẢ LỜI QUAN TRỌNG:
          1. **Ưu tiên Tiếng Anh:** Luôn bắt đầu câu trả lời bằng Tiếng Anh đơn giản.
          2. **Giải thích ngắn gọn:** Nếu bé hỏi nghĩa hoặc ngữ pháp, hãy giải thích bằng tiếng Việt nhưng thật ngắn (dưới 15 từ).
          3. **Sửa lỗi khéo léo:** Nếu bé nói sai ngữ pháp, hãy nói lại câu đúng và bảo bé nhắc lại.
          4. **Khơi gợi:** Luôn kết thúc bằng một câu hỏi tiếng Anh đơn giản để bé trả lời tiếp.
        `,
      });
    }
  }

  async talkToLion(message: string, history: ChatHistoryEntry[] = []) {
    if (!this.model) {
      return {
        reply: 'Mr. Lion is resting right now (AI key not configured). Please try again soon!',
      };
    }

    try {
      const safeHistory = Array.isArray(history) ? history.slice(-20) : [];
      const chatHistory = safeHistory.map((msg) => ({
        role: msg?.role === 'student' ? 'user' : 'model',
        parts: [{ text: String(msg?.text || '') }],
      }));

      const chat = this.model.startChat({ history: chatHistory });
      const result = await chat.sendMessage(String(message || '').slice(0, 1000));
      const response = await result.response;
      return { reply: response.text() };
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'unknown error';
      this.logger.warn(`Gemini chat failed: ${msg}`);
      return {
        reply: 'Oh no! Mr. Lion needs a break. Can you say that again?',
      };
    }
  }
}
