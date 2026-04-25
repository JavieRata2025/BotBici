/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useState, useEffect, useRef} from 'react';
import {Send, Bot, User, Loader2} from 'lucide-react';

type Message = {role: 'user' | 'assistant', content: string};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {role: 'assistant', content: "¡Hola, Súper Ingeniero/a! 🤖 Soy Ruedas, tu robot ciclista favorito. ¡Estoy listo para nuestra Misión Torrelavega! 🚲 ¿Qué necesitas que programemos hoy? ⚡"}
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage: Message = {role: 'user', content: input};
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({messages: [...messages, userMessage]})
      });
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        throw new Error(`Respuesta no válida: ${text.substring(0, 50)}...`);
      }
      if (!response.ok) throw new Error(data.error);
      setMessages(prev => [...prev, {role: 'assistant', content: data.content}]);
    } catch (e: any) {
        setMessages(prev => [...prev, {role: 'assistant', content: e.message || "Interferencias en la red, Súper Ingeniero. ¡Intentémoslo de nuevo! ⚡"}]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-[#FFFBEB] border-4 border-black">
      <header className="bg-[#F59E0B] border-b-4 border-black p-4 text-center">
        <h1 className="text-2xl font-black text-black uppercase tracking-tighter">Misión Torrelavega 🚲</h1>
        <p className="font-bold opacity-80">¡Ayuda a Ruedas a completar su misión!</p>
      </header>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'assistant' && <div className="p-2 bg-black rounded-full border-2 border-white"><Bot className="w-5 h-5 text-white"/></div>}
            <div className={`p-4 border-4 border-black shadow-[4px_4px_0_#000] max-w-[80%] ${m.role === 'user' ? 'bg-[#93C5FD] text-black font-bold' : 'bg-[#FEF3C7] text-black font-bold'}`}>
              {m.content}
            </div>
            {m.role === 'user' && <div className="p-2 bg-black rounded-full border-2 border-white"><User className="w-5 h-5 text-white"/></div>}
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="p-2 bg-black rounded-full border-2 border-white"><Bot className="w-5 h-5 text-white animate-pulse"/></div>
            <div className="p-4 border-4 border-black shadow-[4px_4px_0_#000] bg-[#FEF3C7] text-black font-bold flex items-center">
              <Loader2 className="w-4 h-4 mr-2 animate-spin"/> Ruedas está recalculando su ruta...
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border-t-4 border-black p-4 flex gap-2">
        <input 
          value={input} 
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Escribe tu instrucción para Ruedas..."
          className="flex-1 p-3 border-4 border-black shadow-[inset_2px_2px_0_rgba(0,0,0,0.1)] font-bold text-lg"
        />
        <button onClick={sendMessage} disabled={isLoading} className="bg-[#F59E0B] border-4 border-black shadow-[4px_4px_0_#000] text-black font-black p-3 disabled:opacity-50">
          <Send className="w-6 h-6"/>
        </button>
      </div>
    </div>
  );
}

