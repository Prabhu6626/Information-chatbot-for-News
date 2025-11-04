"use client"

import { useState } from "react"
import { streamText } from "ai"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChatMessage } from "@/components/chat-message"
import { TrendingTopics } from "@/components/trending-topics"
import { Send, Newspaper } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

export default function NewsChat() {
  const [messages, setMessages] = useState<{ id: number; role: string; content: string }[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!input.trim()) return

    const userMessage = { id: Date.now(), role: "user", content: input }
    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    const response = await streamText({ prompt: input })
    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: Date.now() + 1, role: "ai", content: response.text },
    ])
    setInput("")
    setIsLoading(false)
  }

  const handleTrendingTopicClick = (topic: string) => {
    setInput(`Show me the latest news about ${topic}`)
    setTimeout(() => handleSubmit(), 100)
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center gap-3 px-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Newspaper className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">News Chatbot</h1>
            <p className="text-xs text-muted-foreground">Your AI-powered news assistant</p>
          </div>
        </div>
      </header>

      {messages.length === 0 && <TrendingTopics onTopicClick={handleTrendingTopicClick} />}

      <ScrollArea className="flex-1">
        <div className="container max-w-4xl py-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                <Newspaper className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">Welcome to News Chatbot</h2>
              <p className="text-muted-foreground max-w-md text-balance">
                Ask me anything about current events, trending topics, or search for specific news. I can help you
                find news by topic, country, or time period.
              </p>
              <div className="mt-8 grid gap-3 w-full max-w-md">
                <Button
                  variant="outline"
                  className="justify-start text-left h-auto py-3 bg-transparent"
                  onClick={() => handleTrendingTopicClick("world")}
                >
                  <span className="text-sm">What's happening in the world right now?</span>
                </Button>
                <Button
                  variant="outline"
                  className="justify-start text-left h-auto py-3 bg-transparent"
                  onClick={() => handleTrendingTopicClick("AI and technology")}
                >
                  <span className="text-sm">Show me today's AI and technology news</span>
                </Button>
                <Button
                  variant="outline"
                  className="justify-start text-left h-auto py-3 bg-transparent"
                  onClick={() => handleTrendingTopicClick("India")}
                >
                  <span className="text-sm">Latest news in India</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} role={msg.role} content={msg.content} />
              ))}
              {isLoading && (
                <div className="flex gap-3 p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Newspaper className="h-4 w-4 animate-pulse" />
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce"></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t bg-card">
        <div className="container max-w-4xl p-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={handleInputChange}
              placeholder="Ask about news... (e.g., 'Bitcoin news last week' or 'Technology news in US')"
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Powered by NewsAPI.org • Add NEWS_API_KEY in Vars to get started
          </p>
        </div>
      </div>
    </div>
  )
}
