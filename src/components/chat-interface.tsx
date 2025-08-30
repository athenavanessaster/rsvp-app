"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bot, Send, User, CheckCircle, Crown, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPeppermintButlerResponse } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

export type Message = {
  id: number;
  sender: 'bot' | 'user';
  text: string;
};

export default function ChatInterface({ eventName }: { eventName: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const startChat = () => {
    setHasAgreed(true);
    setIsLoading(true);
    setTimeout(() => {
        setMessages([
            { id: 1, sender: 'bot', text: "Greetings. Peppermint Butler at your service." },
            { id: 2, sender: 'bot', text: "To confirm your identity for the soirée's security protocol, kindly state your full name." }
        ]);
        setIsLoading(false);
    }, 500);
  };

  const addMessage = (sender: 'bot' | 'user', text: string) => {
    setMessages(prev => [...prev, { id: prev.length + 1, sender, text }]);
  };
  
  const handleUserSubmit = async (text: string) => {
    const userMessage: Message = { id: messages.length + 1, sender: 'user', text };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const { message: botResponse, conversationId: newConversationId } = await getPeppermintButlerResponse(text, newMessages, conversationId);
      addMessage('bot', botResponse);
      setConversationId(newConversationId);
      if (botResponse.toLowerCase().includes("your attendance has been recorded")) {
        setIsDone(true);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Oh, fiddlesticks!",
        description: "Something went wrong sending your message. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || isDone) return;
    handleUserSubmit(inputValue);
    setInputValue('');
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  if (!hasAgreed) {
    return (
      <div className="w-full max-w-lg">
        <Alert className="bg-pink-100/80 border-pink-200/80 text-pink-900 backdrop-blur-sm shadow-lg animate-in fade-in zoom-in-95 duration-500">
          <Crown className="h-5 w-5 text-pink-600" />
          <AlertTitle className="font-bold text-pink-800">A Royal Decree from Princess Bubblegum</AlertTitle>
          <AlertDescription className="text-sm leading-relaxed mt-2 space-y-3">
            <p>By royal decree, before you proceed to chat with my loyal servant, Peppermint Butler, you must acknowledge the Candy Kingdom's Information Gathering Act.</p>
            <p>By clicking "I Understand and Agree", you consent to us recording your name and RSVP status for the upcoming soirée. This data is used strictly for party-planning (e.g., making sure we have enough juice boxes and party hats) and will not be shared with any goblins, wizards, or unauthorized entities.</p>
            <p>Peppermint Butler is under strict orders not to inquire about any of your personal valuables. Please do not share any sensitive information.</p>
          </AlertDescription>
          <Button onClick={startChat} className="w-full mt-4 bg-pink-500 hover:bg-pink-600 text-white">
            <ShieldCheck className="mr-2 h-4 w-4" /> I Understand and Agree
          </Button>
        </Alert>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg">
      <Card className="w-full h-[90vh] max-h-[700px] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-500 bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex flex-col items-center text-center space-y-4">
          <Image src="/logo.png" alt="Event Logo" width={250} height={125} className="object-contain" />
          <div className="flex flex-row items-center justify-center w-full">
            <CardTitle className="font-headline text-center flex-1">RSVP for {eventName}</CardTitle>
            <Avatar className="ml-4">
              <AvatarImage src="/peppermint.jpg" alt="Peppermint Butler" />
              <AvatarFallback><Bot /></AvatarFallback>
            </Avatar>
          </div>
        </CardHeader>
        <CardContent ref={scrollAreaRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <div
              key={message.id}
              style={{ animationDelay: `${index * 50}ms` }}
              className={cn(
                "flex items-start gap-3 max-w-[80%] animate-message-in opacity-0",
                message.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
              )}
            >
              <Avatar>
                 {message.sender === 'bot' ? (
                  <AvatarImage src="/peppermint.jpg" alt="Peppermint Butler" />
                 ) : null}
                <AvatarFallback>
                  {message.sender === 'bot' ? <Bot /> : <User />}
                </AvatarFallback>
              </Avatar>
              <div className={cn(
                "p-3 rounded-2xl",
                message.sender === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none'
              )}>
                <p className="text-sm">{message.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3 mr-auto">
              <Avatar>
                <AvatarImage src="/peppermint.jpg" alt="Peppermint Butler" />
                <AvatarFallback><Bot /></AvatarFallback>
              </Avatar>
              <div className="p-3 bg-muted rounded-2xl rounded-bl-none">
                <div className="flex items-center space-x-1">
                    <span className="h-2 w-2 bg-foreground/50 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                    <span className="h-2 w-2 bg-foreground/50 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                    <span className="h-2 w-2 bg-foreground/50 rounded-full animate-pulse"></span>
                </div>
              </div>
            </div>
          )}
          {isDone && (
              <div className="flex justify-center items-center gap-2 text-accent-foreground animate-message-in p-4 bg-accent/20 rounded-lg">
                  <CheckCircle className="h-5 w-5"/>
                  <p className="text-sm font-medium">RSVP Confirmed!</p>
              </div>
          )}
        </CardContent>
        <CardFooter>
          <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isDone ? "It is done." : "Type your message..."}
              disabled={isLoading || isDone}
              autoFocus
            />
            <Button type="submit" size="icon" disabled={isLoading || isDone}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
