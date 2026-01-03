import React, { useState } from 'react';
import CanvasBoard from './components/CanvasBoard';
import ChatInterface from './components/ChatInterface';
import MermaidDiagram from './components/MermaidDiagram';
import CodeBlock from './components/CodeBlock';
import MathDisplay from './components/MathDisplay';
import { generateArchitecture } from './services/geminiService';
import { AppState, Message, Sender } from './types';
import { Activity } from 'lucide-react';

const INITIAL_MERMAID = `graph TD
    User((User)) -->|HTTPS| CDN[CDN]
    CDN --> LB{Load Balancer}
    LB --> App1[App Server 1]
    LB --> App2[App Server 2]
    App1 --> DB[(Primary DB)]
    App2 --> DB`;

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    mermaidCode: INITIAL_MERMAID,
    generatedCode: '// Draw something or ask Gemini to generate code.',
    mathFormula: 'T_{total} = T_{cdn} + T_{lb} + T_{app} + T_{db}',
    isProcessing: false,
    messages: [{
        id: '1',
        sender: Sender.AI,
        text: 'Welcome to VibeGraph. Sketch your system or describe it here.',
        timestamp: Date.now()
    }]
  });

  const [canvasImage, setCanvasImage] = useState<string | null>(null);

  const handleSendMessage = async (text: string) => {
    // Add User Message
    const userMsg: Message = {
        id: Date.now().toString(),
        sender: Sender.USER,
        text: text,
        timestamp: Date.now()
    };

    setState(prev => ({
        ...prev,
        messages: [...prev.messages, userMsg],
        isProcessing: true
    }));

    try {
        const result = await generateArchitecture(text, canvasImage, state.mermaidCode);

        const aiMsg: Message = {
            id: (Date.now() + 1).toString(),
            sender: Sender.AI,
            text: result.explanation,
            timestamp: Date.now()
        };

        setState(prev => ({
            ...prev,
            messages: [...prev.messages, aiMsg],
            mermaidCode: result.mermaid,
            generatedCode: result.code,
            mathFormula: result.latex,
            isProcessing: false
        }));

    } catch (error) {
        console.error(error);
        const errorMsg: Message = {
            id: (Date.now() + 1).toString(),
            sender: Sender.AI,
            text: "Sorry, I encountered an error processing your request. Please check your network connection and API configuration (Check console for details).",
            timestamp: Date.now()
        };
        setState(prev => ({
            ...prev,
            messages: [...prev.messages, errorMsg],
            isProcessing: false
        }));
    }
  };

  const handleCanvasUpdate = (dataUrl: string) => {
    // We update the state, but we don't trigger AI immediately unless user asks.
    // Or we could trigger if it's a "stopDrawing" event? 
    // For now, let's just store it. 
    // If the user hasn't typed anything yet, maybe we could offer a "Analyze Sketch" button?
    // The prompt implies the user can "upload an image... Gemini should analyze".
    // Let's assume the user sends a message "Analyze this" or similar to trigger context.
    // But to be helpful, if the chat is empty-ish, we could auto-analyze on button press.
    setCanvasImage(dataUrl);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Header */}
      <header className="h-14 flex items-center px-6 border-b border-slate-800 bg-slate-950 shrink-0 z-10">
        <Activity className="text-blue-500 mr-2" />
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          VibeGraph
        </h1>
        <span className="ml-4 text-xs text-slate-500 border border-slate-800 px-2 py-0.5 rounded-full">Gemini 3 Flash</span>
      </header>

      {/* Main Content Split */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT PANEL: Canvas (Top) + Chat (Bottom) */}
        <div className="w-[40%] flex flex-col border-r border-slate-800 p-4 gap-4">
          <div className="flex-1 min-h-[40%] shadow-lg">
             <CanvasBoard onCanvasUpdate={handleCanvasUpdate} />
          </div>
          <div className="h-[50%] min-h-[300px] shadow-lg">
             <ChatInterface 
                messages={state.messages} 
                onSendMessage={handleSendMessage}
                isProcessing={state.isProcessing}
             />
          </div>
        </div>

        {/* RIGHT PANEL: Mermaid (Top) + Code/Math (Bottom) */}
        <div className="w-[60%] flex flex-col p-4 gap-4 bg-[#020617]">
            <div className="flex-1 min-h-[50%] shadow-lg">
                <MermaidDiagram code={state.mermaidCode} />
            </div>
            
            <div className="h-[40%] flex gap-4 min-h-[250px]">
                <div className="w-2/3 h-full shadow-lg">
                    <CodeBlock code={state.generatedCode} />
                </div>
                <div className="w-1/3 h-full shadow-lg">
                    <MathDisplay formula={state.mathFormula} />
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default App;