import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './GymBroChat.css';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

function GymBroChat({ initialPrompt, onClearInitialPrompt }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'gymbro',
      text: '¡Qué pasa, crack! 💪 Soy GymBro, tu compañero de entrenamiento. Pregúntame de técnica, máquinas, fuerza, hipertrofia o nutrición deportiva. ¡A darle con cabeza y con todo!',
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const sendingRef = useRef(false);
  const inputValue = input || initialPrompt || '';
  const suggestions = [
    'Series para fuerza vs. hipertrofia',
    'Cómo ajustar bien las máquinas del gym',
    'Nutrición según mi tipo de cuerpo',
  ];

  useEffect(() => {
    if (initialPrompt) {
      if (onClearInitialPrompt) onClearInitialPrompt();
      inputRef.current?.focus();
    }
  }, [initialPrompt, onClearInitialPrompt]);

  // Auto-scroll al último mensaje cada vez que cambia el historial o el estado de "escribiendo"
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    const trimmed = inputValue.trim();
    if (!trimmed || sendingRef.current) return;

    sendingRef.current = true;
    const userMessage = { role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    if (initialPrompt && onClearInitialPrompt) onClearInitialPrompt();
    setIsTyping(true);

    try {
      const { data } = await axios.post(`${API_URL}/api/gymbro`, {
        message: trimmed,
        history: messages
          .filter((message) => message.role === 'user' || message.role === 'gymbro')
          .slice(-6)
          .map((message) => ({
            role: message.role === 'gymbro' ? 'assistant' : 'user',
            content: message.text,
          })),
      });

      const reply = data?.reply || data?.response;
      if (typeof reply !== 'string' || !reply.trim()) {
        throw new Error('El servidor no devolvió una respuesta válida.');
      }

      const broMessage = { role: 'gymbro', text: reply };
      setMessages((prev) => [...prev, broMessage]);
    } catch (error) {
      const status = error.response?.status;
      const errorText = status === 429
        ? 'Has alcanzado el límite temporal de consultas. Espera unos minutos e inténtalo nuevamente.'
        : status === 400
          ? error.response?.data?.message || 'Revisa tu mensaje e inténtalo nuevamente.'
          : 'GymBro no está disponible en este momento. Inténtalo nuevamente en unos minutos.';
      const errorMessage = {
        role: 'gymbro',
        text: `⚠️ ${errorText}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      sendingRef.current = false;
      setIsTyping(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderMessageText = (text) =>
    text.replace(/^#+\s*/gm, '').split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });

  return (
    <div className="gymbro-chat">
      {/* Header */}
      <div className="gymbro-header">
        <div className="gymbro-avatar">🏋️</div>
        <div className="gymbro-header-info">
          <h2>GymBro</h2>
          <span className="gymbro-status">
            {isTyping ? 'escribiendo...' : 'en línea'}
          </span>
        </div>
      </div>

      {/* Área de mensajes */}
      <div className="gymbro-messages">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`gymbro-bubble ${
              msg.role === 'user' ? 'gymbro-bubble--user' : 'gymbro-bubble--bot'
            }`}
          >
            {msg.role === 'gymbro' && (
              <span className="gymbro-bubble-avatar">🏋️</span>
            )}
            <div className="gymbro-bubble-content">
              <p>{renderMessageText(msg.text)}</p>
            </div>
          </div>
        ))}

        {/* Indicador de "escribiendo..." */}
        {isTyping && (
          <div className="gymbro-bubble gymbro-bubble--bot">
            <span className="gymbro-bubble-avatar">🏋️</span>
            <div className="gymbro-bubble-content gymbro-typing">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
          </div>
        )}

        {/* Referencia para auto-scroll */}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-suggestions" aria-label="Consultas sugeridas">
        {suggestions.map((suggestion) => (
          <button type="button" key={suggestion} onClick={() => setInput(suggestion)} disabled={isTyping}>{suggestion}</button>
        ))}
      </div>

      {/* Barra de input */}
      <div className="gymbro-input-bar">
        <input
          ref={inputRef}
          type="text"
          placeholder="Escribe tu pregunta, crack..."
          maxLength={800}
          value={inputValue}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isTyping}
        />
        <button onClick={handleSend} disabled={isTyping || !inputValue.trim()}>
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
      <p className="chat-ethics-notice">
        GymBro entrega orientación general basada en IA y no reemplaza la evaluación de un médico, kinesiólogo o entrenador certificado.
      </p>
    </div>
  );
}

export default GymBroChat;

