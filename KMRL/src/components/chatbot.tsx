"use client";

import { useState, useRef, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, User, Send, Loader2, Sparkles } from 'lucide-react';
import { useDataContext } from '@/hooks/use-data-context';
import { askChatbot } from '@/lib/actions';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'bot';
  content: string;
};

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const { trainsets, jobCards, fitnessCerts } = useDataContext();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollArea = scrollAreaRef.current.querySelector('div');
        if (scrollArea) {
            scrollArea.scrollTop = scrollArea.scrollHeight;
        }
    }
  }, [messages]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    startTransition(async () => {
        const result = await askChatbot({
            query: input,
            trainsets,
            jobCards,
            fitnessCerts,
        });

        if ('error' in result) {
            const botMessage: Message = { role: 'bot', content: `Sorry, there was an error: ${result.error}` };
            setMessages((prev) => [...prev, botMessage]);
        } else {
            const botMessage: Message = { role: 'bot', content: result.answer };
            setMessages((prev) => [...prev, botMessage]);
        }
    });
  };

  return (
    <>
      <Button
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg"
        onClick={() => setIsOpen(true)}
      >
        <Bot className="h-7 w-7" />
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[425px] flex flex-col h-[70vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Sparkles className="text-primary"/> AI Assistant</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                    <div className="bg-primary rounded-full p-2 text-primary-foreground">
                        <Bot className="h-5 w-5"/>
                    </div>
                    <div className="bg-muted p-3 rounded-lg max-w-[80%]">
                        <p className="text-sm">Hello! How can I help you with the train data today?</p>
                    </div>
                </div>
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={cn('flex items-start gap-3', message.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                    {message.role === 'bot' && (
                        <div className="bg-primary rounded-full p-2 text-primary-foreground">
                            <Bot className="h-5 w-5"/>
                        </div>
                    )}
                    <div
                    className={cn(
                      'p-3 rounded-lg max-w-[80%]',
                      message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                    )}
                  >
                    <p className="text-sm">{message.content}</p>
                  </div>
                   {message.role === 'user' && (
                        <div className="bg-muted rounded-full p-2 text-muted-foreground">
                            <User className="h-5 w-5"/>
                        </div>
                    )}
                </div>
              ))}
               {isPending && (
                <div className="flex items-start gap-3">
                    <div className="bg-primary rounded-full p-2 text-primary-foreground">
                        <Bot className="h-5 w-5"/>
                    </div>
                    <div className="bg-muted p-3 rounded-lg">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                </div>
            )}
            </div>
          </ScrollArea>
          <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-4">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about train status..."
              disabled={isPending}
            />
            <Button type="submit" disabled={isPending}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
